  /* ---------- Recreate in CGS (4.17.0): helpers and the dialog are in part 13e ---------- */

  /** Right-clicking a picture on a wiki page or source card offers Recreate in CGS. Shift+right-click leaves Obsidian's own menu. */
  registerImageRecreate() {
    this.imageStates = new Map();
    this.registerDomEvent(document, "contextmenu", (e) => this.onImageMenu(e), { capture: true });
    this.register(() => this.imageStates.forEach((st) => { if (st.job) st.job.cancel(); }));
  }

  /** The picture file and the page under the pointer, or null when Recreate doesn't apply there. */
  imageAt(target) {
    if (!target || target.tagName !== "IMG") return null;
    const embed = target.closest(".internal-embed[src]");
    if (!embed) return null;
    const leaf = this.app.workspace.getLeavesOfType("markdown").find((l) => l.view && l.view.containerEl.contains(target));
    const page = leaf && leaf.view.file;
    if (!page || !imgPageEligible(page.path)) return null;
    const image = this.app.metadataCache.getFirstLinkpathDest(embed.getAttribute("src").split(/[#|]/)[0], page.path);
    return image && imgEligible(image.path) ? { image, page } : null;
  }

  onImageMenu(e) {
    if (Platform.isMobile || e.shiftKey) return;
    const hit = this.imageAt(e.target);
    if (!hit) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const menu = new Menu();
    menu.addItem((i) => i.setTitle("Recreate in CGS").setIcon("wand-2").onClick(() => this.openRecreate(hit.image, hit.page)));
    menu.addSeparator();
    this.app.workspace.trigger("file-menu", menu, hit.image, "link-context-menu"); // the file's usual actions
    menu.showAtMouseEvent(e);
  }

  /** Whether an embed's target on `page` is the file `image`. */
  embedMatcher(image, page) {
    return (target) => {
      const dest = this.app.metadataCache.getFirstLinkpathDest(target, page.path);
      return !!dest && dest.path === image.path;
    };
  }

  async openRecreate(image, page) {
    // checked before anything is spent: a picture that couldn't be put back on the page isn't sent
    const check = planImageSwap(await this.app.vault.cachedRead(page), this.embedMatcher(image, page), "check (CGS).svg");
    if (!check.ok) { new Notice(check.why, 9000); return; }
    const key = `${page.path}\n${image.path}`;
    let st = this.imageStates.get(key);
    if (!st) {
      st = { key, image, page, phase: "form", note: "", svg: "", error: "", step: "", job: null, model: "", draw: null, close: null };
      this.imageStates.set(key, st);
    }
    new RecreateModal(this.app, this, st).open();
  }

  async runRecreate(st) {
    if (st.job) return;
    const model = this.settings.imgModel || "sonnet", effort = model === "haiku" ? "" : (this.settings.imgEffort || "medium");
    const redraw = () => { if (st.draw) st.draw(); };
    Object.assign(st, { phase: "run", step: "Starting Claude Code…", error: "" });
    let job;
    try {
      job = this.claudeJob(imgClaudeArgs({ model, effort, sessionId: newUuid() }), buildImagePrompt({ path: st.image.path, note: st.note }), (ev) => {
        if (ev.type === "tool") st.step = "Looking at the picture…";
        else if (ev.type === "writing") st.step = "Drawing…";
        else return;
        redraw();
      });
      st.job = job;
      redraw();
      const res = await job.done;
      const r = parseImageReply(res.text);
      let why = r.ok ? "" : r.why;
      if (r.ok && typeof DOMParser !== "undefined" && new DOMParser().parseFromString(r.svg, "image/svg+xml").querySelector("parsererror")) why = "the SVG is malformed";
      if (why) Object.assign(st, { phase: "error", error: `No drawing: ${why}.` });
      else Object.assign(st, { phase: "result", svg: r.svg, model: res.model || model });
    } catch (e) {
      Object.assign(st, e && e.cancelled ? { phase: "form" } : { phase: "error", error: String((e && e.message) || e) });
    }
    st.job = null;
    if (st.draw) st.draw();
    else if (st.phase === "result") new Notice(`The drawing of ${st.image.name} is ready: right-click the picture to compare it.`, 10000);
    else if (st.phase === "error") new Notice(`Recreate in CGS failed. ${st.error}`, 10000);
  }

  stopRecreate(st) {
    if (st.job) st.job.cancel();
  }

  /** I accepted the drawing: save it, put it on the page above the folded original, note the change and log it. */
  async useRecreation(st) {
    const { image, page } = st;
    const isOld = this.embedMatcher(image, page);
    let file = null;
    try {
      const first = planImageSwap(await this.app.vault.cachedRead(page), isOld, "check (CGS).svg");
      if (!first.ok) { new Notice(first.why, 9000); return false; }
      for (const dir of ["_attachments", IMG_DIR]) if (!this.app.vault.getAbstractFileByPath(dir)) await this.app.vault.createFolder(dir);
      let path = `${IMG_DIR}/${image.basename} (CGS).svg`;
      for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = `${IMG_DIR}/${image.basename} (CGS ${n}).svg`;
      file = await this.app.vault.create(path, st.svg);
      let done = null;
      await this.app.vault.process(page, (text) => {
        done = planImageSwap(text, isOld, file.name);
        return done.ok ? done.text : text;
      });
      if (!done.ok) throw new Error(done.why);
      // SCHEMA - Review rule 8: a verified page (or one already back for re-review) gets a change note and returns to draft
      const fm = this.fm(page);
      if (fm.status === "verified" || (fm.status === "draft" && fm.verified_on)) {
        await this.app.fileManager.processFrontMatter(page, (f) => {
          f.status = "draft";
          f.changes_since_verified = [...changeLines(f.changes_since_verified), imageChangeNote(today(), image.name, done.heading)];
        });
      }
    } catch (e) {
      console.error("Nicrosil: Recreate in CGS", e);
      if (file) await this.app.fileManager.trashFile(file); // the page didn't take it, so don't leave a stray file
      new Notice(`Nothing was changed: ${e.message}`, 10000);
      return false;
    }
    this.imageStates.delete(st.key);
    st.phase = "form";
    if (st.close) st.close();
    try { await this.appendLog(imageLogEntry({ date: today(), page: page.basename, image: image.name, model: st.model })); }
    catch (e) { new Notice(`The drawing is on the page, but Nicrosil couldn't add the log entry: ${e.message}`, 10000); }
    new Notice("The drawing is on the page; the original is folded under it.");
    this.scheduleRefresh();
    return true;
  }

