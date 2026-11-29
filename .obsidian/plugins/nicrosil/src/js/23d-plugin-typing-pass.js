  /* ---------- The typing pass (4.12.0) ---------- */

  /** Opens the Typing pass tab, or brings it forward. */
  async activateTyping() {
    const open = this.app.workspace.getLeavesOfType(TYPING_VIEW_TYPE)[0];
    if (open) { this.app.workspace.revealLeaf(open); return; }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: TYPING_VIEW_TYPE, active: true });
    this.app.workspace.revealLeaf(leaf);
  }

  /** Runs `coppermind_check.py --untyped --json` into a temporary file and reads it back: { ok, rows } or { ok: false, error }. */
  async typingCandidates() {
    if (Platform.isMobile) return { ok: false, error: "the typing pass needs Obsidian on a computer (it runs Python and Claude Code)." };
    const fs = require("fs"), os = require("os"), path = require("path");
    const tmp = path.join(os.tmpdir(), `nicrosil-typing-${Date.now()}.json`);
    const r = await this.runPython([TYPING_SCRIPT, ".", "--untyped", "--json", tmp]);
    if (r.missing) return { ok: false, error: "Nicrosil couldn't find Python. Set its path in Settings → Nicrosil." };
    if (!r.ok) return { ok: false, error: (r.err || r.out || `the script stopped (exit code ${r.code})`).trim().slice(-600) };
    try {
      const rows = JSON.parse(await fs.promises.readFile(tmp, "utf8"));
      return { ok: true, rows };
    } catch (e) {
      return { ok: false, error: "couldn't read the script's JSON: " + e.message };
    } finally {
      fs.promises.unlink(tmp).catch(() => {});
    }
  }

  /** A Wiki page by name, or null. */
  typingFile(name, from) {
    const f = this.app.metadataCache.getFirstLinkpathDest(name, from || "");
    return f && f.path.startsWith("Wiki/") ? f : null;
  }

  /**
   * Changes one page's typed-link properties for the typing pass, and nothing else on it. change(f) edits the frontmatter and returns false
   * when there was nothing to change. A page that has been verified (verified now, or a re-review) gets the batch's one note line; a verified
   * page goes back to draft. With keep (a link I approved, which counts as my verification of it) the page stays as it is: no draft, no note.
   * Returns { changed, reset, kept }; kept is true when a verified page changed and stayed verified. ctx.before / ctx.after keep typedSnap() of the page before the batch first changed it, and now.
   */
  async typingEdit(file, ctx, change, seg, undo, keep) {
    let changed = false, reset = false, kept = false;
    await this.app.fileManager.processFrontMatter(file, (f) => {
      if (!ctx.before.has(file.path)) ctx.before.set(file.path, typedSnap(f));
      if (!change(f)) return;
      changed = true;
      if (undo) {
        if (f.changes_since_verified !== undefined) {
          const left = dropTypingNote(f.changes_since_verified, ctx.tag, seg);
          if (left.length) f.changes_since_verified = left; else delete f.changes_since_verified;
        }
      } else if (keep) {
        kept = f.status === "verified";
      } else if (f.status === "verified" || f.verified_on) {
        if (f.status === "verified") { f.status = "draft"; reset = true; }
        f.changes_since_verified = addTypingNote(f.changes_since_verified, ctx.date, ctx.tag, seg);
      }
      ctx.after.set(file.path, typedSnap(f));
    });
    return { changed, reset, kept };
  }

  /** The [[links]] under one typed-link property, and a test for "this one points at target". */
  typingList(f, type) { return f[type] === undefined || f[type] === null || f[type] === "" ? [] : [].concat(f[type]).flat(3); }
  typingSame(file, target) {
    const mc = this.app.metadataCache;
    return (v) => {
      const m = /\[\[([^\]|#]+)/.exec(String(v));
      const dest = m && mc.getFirstLinkpathDest(m[1].trim(), file.path);
      return !!dest && dest.path === target.path;
    };
  }

  /** Writes a typing-pass decision: takes out the old link when it is a retype, then adds the new one. approved: I clicked Approve, so a verified page stays verified. Returns { outcome, reset, kept, note }. */
  async writeTypingLink(p, ctx, approved) {
    const d = p.d;
    const file = this.typingFile(d.from), target = this.typingFile(d.to, file ? file.path : "");
    if (!file || !target) return { outcome: "failed", note: `Couldn't find ${!file ? d.from : d.to} in Wiki/.` };
    const seg = typingSegment(p);
    let reset = false, stayed = false;
    if (p.old) {
      const ofile = this.typingFile(p.old.from), oto = ofile && this.typingFile(p.old.to, ofile.path);
      if (ofile && oto) {
        const same = this.typingSame(ofile, oto);
        const oseg = ofile.path === file.path ? seg : `moved ${p.old.type} → ${p.old.to} to ${d.from}`;
        const r = await this.typingEdit(ofile, ctx, (f) => {
          const list = this.typingList(f, p.old.type), kept = list.filter((v) => !same(v));
          if (kept.length === list.length) return false;
          if (kept.length) f[p.old.type] = kept; else delete f[p.old.type];
          return true;
        }, oseg, false, approved);
        reset = reset || r.reset;
        stayed = stayed || r.kept;
      }
    }
    const link = `[[${this.app.metadataCache.fileToLinktext(target, file.path)}]]`;
    const same = this.typingSame(file, target);
    let dup = false;
    const r = await this.typingEdit(file, ctx, (f) => {
      const list = this.typingList(f, d.type);
      if (list.some(same)) { dup = true; return false; }
      f[d.type] = [...list, link];
      return true;
    }, seg, false, approved);
    return { outcome: "written", reset: reset || r.reset, kept: stayed || r.kept, note: dup ? "It was already there, so nothing was added." : "" };
  }

  /** Undoes a written decision (Remove): takes the new link out and, for a retype, puts the old one back. The page stays draft. Returns "removed" or "missing". */
  async undoTypingLink(p, ctx) {
    const d = p.d;
    const file = this.typingFile(d.from), target = file && this.typingFile(d.to, file.path);
    if (!file || !target) return "missing";
    const seg = typingSegment(p);
    const same = this.typingSame(file, target);
    const r = await this.typingEdit(file, ctx, (f) => {
      const list = this.typingList(f, d.type), kept = list.filter((v) => !same(v));
      if (kept.length === list.length) return false;
      if (kept.length) f[d.type] = kept; else delete f[d.type];
      return true;
    }, seg, true);
    if (!r.changed) return "missing";
    if (p.old) {
      const ofile = this.typingFile(p.old.from), oto = ofile && this.typingFile(p.old.to, ofile.path);
      if (ofile && oto) {
        const osame = this.typingSame(ofile, oto);
        const link = `[[${this.app.metadataCache.fileToLinktext(oto, ofile.path)}]]`;
        await this.typingEdit(ofile, ctx, (f) => {
          const list = this.typingList(f, p.old.type);
          if (list.some(osame)) return false;
          f[p.old.type] = [...list, link];
          return true;
        }, ofile.path === file.path ? seg : `moved ${p.old.type} → ${p.old.to} to ${d.from}`, true);
      }
    }
    return "removed";
  }

