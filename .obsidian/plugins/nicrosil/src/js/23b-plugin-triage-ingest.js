  /* ---------- Triage dashboard and ingest runs (4.4.0) ---------- */

  /**
   * While the Triage tab is the page in front, the right sidebar is closed so the list and queue have the room (4.4.1), the same way the atlas
   * closes its sidebars (syncAtlasSidebars). It opens again when another page comes to the front or the tab closes. Whether it was open is kept in
   * `settings.triageSidebar`, so it survives a restart with Triage still open; a sidebar I open myself meanwhile is left as I set it.
   */
  syncTriageSidebar() {
    const ws = this.app.workspace;
    const front = ws.getMostRecentLeaf ? ws.getMostRecentLeaf(ws.rootSplit) : null;
    const onTriage = !!(front && front.view instanceof TriageView);
    const saved = this.settings.triageSidebar;
    if (onTriage && !saved) {
      const open = !!ws.rightSplit && !ws.rightSplit.collapsed;
      this.settings.triageSidebar = { right: open };
      this.persist();
      if (open) ws.rightSplit.collapse();
    } else if (!onTriage && saved) this.restoreTriageSidebar();
  }

  restoreTriageSidebar() {
    const ws = this.app.workspace, saved = this.settings && this.settings.triageSidebar;
    if (!saved) return;
    delete this.settings.triageSidebar;
    this.persist();
    if (saved.right && !this.settings.tinmindMode && ws.rightSplit && ws.rightSplit.collapsed) ws.rightSplit.expand(); // the Tinmind's mode keeps the right sidebar closed
  }

  /** Opens the Triage tab, or brings it forward if it is open. */
  async activateTriage() {
    const open = this.app.workspace.getLeavesOfType(TRIAGE_VIEW_TYPE)[0];
    if (open) { this.app.workspace.revealLeaf(open); return; }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: TRIAGE_VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }

  /** Every source in Ingestion/Raw, from the file records only (names, types, sizes, dates); no file is opened. */
  rawEntries(now) {
    const files = this.app.vault.getFiles()
      .filter((f) => f.path.startsWith(RAW_DIR) || f.path.startsWith("Sources/"))
      .map((f) => ({ path: f.path, name: f.name, basename: f.basename, extension: f.extension, size: f.stat.size, ctime: f.stat.ctime }));
    return triageEntries(files, now || Date.now());
  }

  refreshTriage() {
    this.loadSplits().then(() => this.app.workspace.getLeavesOfType(TRIAGE_VIEW_TYPE).forEach((l) => { if (l.view instanceof TriageView) l.view.render(); }));
  }

  /* ---------- Split sources (4.16.0) ---------- */

  /** Reads the Split sources section of Ingestion/Triage.md into `this.splits`. */
  async loadSplits() {
    const f = this.app.vault.getAbstractFileByPath(TRIAGE_PAGE);
    try { this.splits = f instanceof TFile ? parseSplitSection(await this.app.vault.cachedRead(f)).sources : []; }
    catch (e) { console.warn("Nicrosil: couldn't read", TRIAGE_PAGE, e); this.splits = this.splits || []; }
    return this.splits;
  }

  /** Changes the Split sources section: `fn` gets the sources and returns the new list. Creates Triage.md if it is missing. */
  async updateSplits(fn) {
    let f = this.app.vault.getAbstractFileByPath(TRIAGE_PAGE);
    if (!(f instanceof TFile)) f = await this.app.vault.create(TRIAGE_PAGE, "");
    await this.app.vault.process(f, (text) => writeSplitSection(text, fn(parseSplitSection(text).sources.map((s) => ({ ...s, parts: s.parts.map((p) => ({ ...p })) })))));
    await this.loadSplits();
    this.refreshTriage();
  }

  /** The split source whose file is this path, or null. */
  splitFor(path) { return (this.splits || []).find((s) => s.file === path) || null; }

  /** One Triage row per waiting batch, with what an ingest needs (`part`). */
  splitEntries(raw) {
    const byPath = new Map((raw || []).map((e) => [e.path, e]));
    const out = [];
    (this.splits || []).forEach((s) => {
      const there = !!this.app.vault.getAbstractFileByPath(s.file);
      const inRaw = s.file.startsWith(RAW_DIR);
      const r = byPath.get(s.file);
      const name = s.file.split("/").pop();
      const ext = (/\.([^.]+)$/.exec(name) || ["", ""])[1].toLowerCase();
      const hasCopy = !!this.app.vault.getAbstractFileByPath(s.file.replace(/\.[^.]+$/, "") + TEXT_COPY_SUFFIX);
      const status = r ? r.status : ext === "md" || ext === "txt" ? "text" : hasCopy ? "ready" : "convert";
      s.parts.forEach((p) => out.push({
        key: `part|${s.title}|${p.n}`, path: s.file, name: `${s.title} · batch ${p.n}`, ext, size: r ? r.size : 0, status, there, inRaw, inSources: false,
        part: { source: s.title, n: p.n, title: p.title, scope: p.scope, mark: p.mark, file: s.file, others: s.parts.filter((o) => o.n !== p.n).map((o) => `${o.n} (${o.scope})`) },
      }));
    });
    return out;
  }

  /** A batch's drafts are written: take its line off Triage.md, and point the source's file line at Sources/ if this batch moved it. */
  async finishSplitPart(part, movedTo) {
    try {
      await this.updateSplits((sources) => sources.map((s) => {
        if (s.title !== part.source) return s;
        return { ...s, file: movedTo || s.file, parts: s.parts.filter((p) => p.n !== part.n) };
      }));
    } catch (e) {
      console.error("Nicrosil: couldn't update the split batches", e);
      new Notice(`Couldn't take batch ${part.n} off ${TRIAGE_PAGE}: ${e.message}. Delete its line yourself.`, 10000);
    }
  }

  /**
   * Splits one Raw source into batches: makes its text copy if it has none (kept in Raw as "<name> (text).md" until its first batch
   * moves it), stages that copy in Ingestion/.selected for Claude, asks Claude for batches, and opens them for me to edit. Approved
   * batches go to Triage.md. One split at a time; `this.splitJob` is what Triage shows while it runs.
   */
  async startSplit(entry, opts) {
    if (Platform.isMobile) { new Notice("Splitting needs Obsidian on a computer: it runs Claude Code."); return; }
    if (this.splitJob) { new Notice("A split is already running."); return; }
    const ad = this.app.vault.adapter;
    const job = this.splitJob = { path: entry.path, name: entry.name, stage: "Starting", cancel: null, cancelled: false };
    const stage = (t, cancel) => { job.stage = t; job.cancel = cancel || null; this.refreshTriage(); };
    const temp = [];
    try {
      if (!(await ad.exists(INGEST_STAGE_DIR))) await ad.mkdir(INGEST_STAGE_DIR);
      const stem = entry.name.replace(/\.[^.]+$/, "");
      const isText = entry.status === "text";
      const rawCopy = RAW_DIR + stem + TEXT_COPY_SUFFIX;
      let read = isText ? entry.path : rawCopy;
      if (!isText && !(await ad.exists(rawCopy))) {
        stage("Making the text copy. A scanned book is read with OCR, which can take ten minutes or more.");
        const staged = await this.stageForIngest(entry.path);
        temp.push(staged);
        const r = await this.runPython(["Tools/source-to-text/source_to_text.py", staged]);
        const made = staged.replace(/\.[^./]+$/, "") + TEXT_COPY_SUFFIX;
        if (r.missing) throw new Error("Nicrosil couldn't find Python to make the text copy. Install it (python.org), or set its path under Settings → Nicrosil.");
        if (!(await ad.exists(made))) throw new Error("The text tool didn't make a copy: " + ((r.err || r.out || "").trim().split(/\r?\n/).slice(-2).join(" ") || `exit code ${r.code}`));
        await ad.rename(made, rawCopy);
      }
      if (job.cancelled) throw Object.assign(new Error("cancelled"), { cancelled: true });
      let copy = `${INGEST_STAGE_DIR}/${stem}${isText ? entry.name.slice(stem.length) : TEXT_COPY_SUFFIX}`;
      for (let i = 2; await ad.exists(copy); i++) copy = `${INGEST_STAGE_DIR}/${stem} (${i})${isText ? entry.name.slice(stem.length) : TEXT_COPY_SUFFIX}`;
      await ad.copy(read, copy);
      temp.push(copy);
      const run = this.claudeJob(claudeArgs({ model: opts.model, effort: opts.effort }), buildSplitPrompt(entry.name, copy, entry.ext === "pdf"), (ev) => {
        if (ev.type === "tool" && ev.text) stage(`Claude: ${ev.text}`, () => { job.cancelled = true; run.cancel(); });
      });
      stage("Claude is reading the contents and the chapter openings.", () => { job.cancelled = true; run.cancel(); });
      const res = await run.done;
      const plan = parseSplitReply(res.text);
      if (!plan) { console.error("Nicrosil: the split reply had no readable batches. Claude's reply was:", res.text); throw new Error("Claude's reply had no batches Nicrosil could read. Try again, or another model. Claude's reply is in the developer console."); }
      this.splitJob = null;
      this.refreshTriage();
      if (plan.single) {
        new Notice(`No split needed: ${plan.notes || "it is short enough to ingest whole."} Ingest it from Triage as one batch.`, 15000);
        return;
      }
      new SplitPlanModal(this.app, { name: entry.name, plan }, async (out) => {
        if (!out) { new Notice("Nothing was added to Triage. The text copy stays in Ingestion/Raw for next time."); return; }
        await this.updateSplits((sources) => {
          const taken = new Set(sources.filter((s) => s.file !== entry.path).map((s) => s.title));
          let title = out.title;
          for (let i = 2; taken.has(title); i++) title = `${out.title} (${i})`;
          return [...sources.filter((s) => s.file !== entry.path), { title, file: entry.path, parts: out.parts }];
        });
        new Notice(`Added ${out.parts.length} batch${out.parts.length === 1 ? "" : "es"} to ${TRIAGE_PAGE}.`);
      }).open();
    } catch (e) {
      if (!e.cancelled) { console.error("Nicrosil: split failed", e); new Notice("Couldn't split it: " + (e.message || e), 12000); }
      else new Notice("Split cancelled.");
    } finally {
      for (const p of temp) { try { if (await ad.exists(p)) await ad.remove(p); } catch (e) { /* cleared at startup */ } }
      if (this.splitJob === job) this.splitJob = null;
      this.refreshTriage();
    }
  }

  /** Starts a run over the chosen sources: one ingest tab each, in list order. auto: the next starts when the last one's first turn ends. */
  startIngest(entries, opts) {
    if (Platform.isMobile) { new Notice("Ingesting needs Obsidian on a computer: it runs Claude Code."); return; }
    if (!entries.length) return;
    this.ingestRun = { items: entries.slice(), next: 0, opts, lastView: null };
    this.ingestStartNext(null);
  }

  /** Opens the next source's tab. from: the tab asking, which must be the latest one (so an old tab's button can't skip ahead). */
  async ingestStartNext(from) {
    const run = this.ingestRun;
    if (!run || run.next >= run.items.length) return;
    if (from && from !== run.lastView) return;
    const entry = run.items[run.next];
    run.next++;
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: INGEST_VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
    if (!(leaf.view instanceof IngestView)) return;
    run.lastView = leaf.view;
    const o = run.opts;
    leaf.view.begin({ entry, model: o.model, effort: o.effort, mode: o.mode, focus: o.focus, batch: run.items.length > 1 ? { n: run.next, of: run.items.length } : null });
  }

  /** An ingest tab's first turn ended (answered, failed or cancelled): in a batch, start the next source. */
  ingestTurnDone(view) {
    const run = this.ingestRun;
    if (run && run.opts.auto && view === run.lastView) this.ingestStartNext(view);
  }

  /** The source a one-at-a-time run would start next from this tab, or null. */
  ingestNextFor(view) {
    const run = this.ingestRun;
    if (!run || run.opts.auto || view !== run.lastView || run.next >= run.items.length) return null;
    return run.items[run.next];
  }

  /** Copies one Raw file, unchanged, into Ingestion/.selected/ for Claude to read, and returns the copy's path. */
  async stageForIngest(path) {
    const ad = this.app.vault.adapter;
    if (!(await ad.exists(INGEST_STAGE_DIR))) await ad.mkdir(INGEST_STAGE_DIR);
    const name = path.split("/").pop();
    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const ext = dot > 0 ? name.slice(dot) : "";
    let dest = `${INGEST_STAGE_DIR}/${name}`;
    for (let i = 2; await ad.exists(dest); i++) dest = `${INGEST_STAGE_DIR}/${stem} (${i})${ext}`;
    await ad.copy(path, dest);
    return dest;
  }

  /**
   * A text copy kept in Raw beside the original (from Split into batches) is copied beside the staged copy, named to match, so Claude
   * can read it (4.16.0). Returns its staged path, or "".
   */
  async stagedTextCopy(staged, raw) {
    if (!staged || !raw) return "";
    const ad = this.app.vault.adapter;
    const rawCopy = raw.replace(/\.[^./]+$/, "") + TEXT_COPY_SUFFIX;
    const dest = staged.replace(/\.[^./]+$/, "") + TEXT_COPY_SUFFIX;
    if (dest === staged || !(await ad.exists(rawCopy)) || (await ad.exists(dest))) return "";
    await ad.copy(rawCopy, dest);
    return dest;
  }

  /**
   * Moves an ingested original from Ingestion/Raw into Sources/ under the name Claude chose (4.7.0), and its text copy, if the run made one
   * beside the staged copy, with it. Only Nicrosil does this, and only once the drafts are written, so a cancelled run leaves Raw alone.
   * Nothing is overwritten. Returns { ok, to, textCopy } or { ok: false, note }.
   */
  async moveIngestSource(rawPath, stagedPath, to) {
    const ad = this.app.vault.adapter;
    const dest = sourceDestination(to, rawPath);
    if (!dest) return { ok: false, note: "Claude didn't name a place in Sources/ for it (a subfolder and a file name), so nothing was moved." };
    const file = this.app.vault.getAbstractFileByPath(rawPath);
    if (!(file instanceof TFile)) return { ok: false, note: "It is no longer in Ingestion/Raw, so nothing was moved." };
    try {
      if (await ad.exists(dest.path)) return { ok: false, note: `${dest.path} already exists, so nothing was moved. Rename one of them and move the original yourself.` };
      const dot = dest.name.lastIndexOf(".");
      const newText = `Sources/${dest.folder}/${dot > 0 ? dest.name.slice(0, dot) : dest.name} (text).md`;
      const sdot = stagedPath ? stagedPath.lastIndexOf(".") : -1;
      const oldText = stagedPath ? `${sdot > stagedPath.lastIndexOf("/") ? stagedPath.slice(0, sdot) : stagedPath} (text).md` : "";
      const rawText = rawPath.replace(/\.[^./]+$/, "") + TEXT_COPY_SUFFIX; // 4.16.0: a text copy kept in Raw by Split into batches
      const rawHasText = rawText !== rawPath && (await ad.exists(rawText)) && !(await ad.exists(newText));
      const hasText = !rawHasText && !!oldText && oldText !== stagedPath && (await ad.exists(oldText)) && !(await ad.exists(newText));
      if (!(await ad.exists(`Sources/${dest.folder}`))) await this.app.vault.createFolder(`Sources/${dest.folder}`);
      await this.app.fileManager.renameFile(file, dest.path); // a real move and rename: links to it follow
      if (rawHasText) { const t = this.app.vault.getAbstractFileByPath(rawText); if (t instanceof TFile) await this.app.fileManager.renameFile(t, newText); else await ad.rename(rawText, newText); }
      if (hasText) await ad.rename(oldText, newText);
      return { ok: true, to: dest.path, textCopy: hasText || rawHasText };
    } catch (e) {
      console.warn("Nicrosil: couldn't move the ingested source", e);
      return { ok: false, note: `The move failed (${e && e.message ? e.message : e}), so check where the file is.` };
    }
  }

  /** Removes a staged copy, and the folder once it is empty. */
  async unstageIngest(p, textCopy) {
    const ad = this.app.vault.adapter;
    try { if (await ad.exists(p)) await ad.remove(p); } catch (e) { console.warn("Nicrosil: couldn't remove the staged copy", p, e); }
    try { if (textCopy && (await ad.exists(textCopy))) await ad.remove(textCopy); } catch (e) { /* cleared at startup */ } // 4.16.0: only a copy of Raw's, never one Claude made
    try {
      if (await ad.exists(INGEST_STAGE_DIR)) {
        const l = await ad.list(INGEST_STAGE_DIR);
        if (!l.files.length && !l.folders.length) await ad.rmdir(INGEST_STAGE_DIR, false);
      }
    } catch (e) { /* leave it for next start */ }
  }

  /** At startup no ingest tab is running (they don't survive a restart), so any staged copies left behind are removed. */
  async clearIngestStage() {
    const ad = this.app.vault.adapter;
    try { if (await ad.exists(INGEST_STAGE_DIR)) await ad.rmdir(INGEST_STAGE_DIR, true); } catch (e) { console.warn("Nicrosil: couldn't clear", INGEST_STAGE_DIR, e); }
  }

