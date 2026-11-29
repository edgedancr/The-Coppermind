  /* ---------- export (4.13.0) ---------- */

  /** Alt+X exports this page, Alt+Shift+X starts a report; the file list, a folder and the page's "more options" menu get an Export item too. */
  registerExport() {
    this.addCommand({ id: "export-page", name: "Export this page (PDF or web page)", hotkeys: [{ modifiers: ["Alt"], key: "x" }], checkCallback: (checking) => {
      const f = this.currentFile();
      if (!f || !exportable(f.path)) return false;
      if (!checking) this.openExport([f], { from: f });
      return true;
    } });
    this.addCommand({ id: "export-report", name: "Export several pages as one report", hotkeys: [{ modifiers: ["Alt", "Shift"], key: "x" }], callback: () => {
      const f = this.currentFile();
      this.openExport(f && exportable(f.path) ? [f] : [], { from: f && exportable(f.path) ? f : null });
    } });
    this.registerEvent(this.app.workspace.on("file-menu", (menu, file) => {
      if (file instanceof TFile && exportable(file.path)) {
        menu.addItem((i) => i.setTitle("Export…").setIcon("file-output").onClick(() => this.openExport([file], { from: file })));
      } else if (file instanceof TFolder) {
        const pages = exportFolderPages(this.app, file);
        if (pages.length) menu.addItem((i) => i.setTitle(`Export this folder as a report (${pages.length} page${pages.length === 1 ? "" : "s"})…`).setIcon("file-output").onClick(() => this.openExport(pages, { title: file.name })));
      }
    }));
    this.registerEvent(this.app.workspace.on("files-menu", (menu, files) => {
      const pages = [];
      (files || []).forEach((f) => {
        if (f instanceof TFile && exportable(f.path)) pages.push(f);
        else if (f instanceof TFolder) exportFolderPages(this.app, f).forEach((p) => pages.push(p));
      });
      const uniq = [...new Map(pages.map((p) => [p.path, p])).values()];
      if (uniq.length > 1) menu.addItem((i) => i.setTitle(`Export ${uniq.length} pages as a report…`).setIcon("file-output").onClick(() => this.openExport(uniq, {})));
    }));
  }

  openExport(files, opts) {
    if (Platform.isMobile) { new Notice("Export needs Obsidian on a computer."); return; }
    new ExportModal(this.app, this, files, opts || {}).open();
  }

  /** Obsidian's bridge to Electron (the save dialog, the printer, opening a file), or null when this copy of Obsidian doesn't give one. */
  electronRemote() {
    try { const e = require("electron"); if (e && e.remote) return e.remote; } catch (err) { /* try the next way */ }
    try { return require("@electron/remote"); } catch (err) { return null; }
  }

  /** A line in the console and in _exports/export-log.txt, so a stalled export can be traced without opening the console. */
  exportLog(msg) {
    console.log("Nicrosil export:", msg);
    (async () => {
      try {
        const a = this.app.vault.adapter;
        if (!(await a.exists(EXPORT_DIR))) await a.mkdir(EXPORT_DIR);
        const file = `${EXPORT_DIR}/export-log.txt`;
        const line = `${new Date().toISOString()}  ${msg}\n`;
        if (await a.exists(file)) await a.append(file, line); else await a.write(file, line);
      } catch (e) { /* the log is a convenience */ }
    })();
  }

  /** Asks where to save. Returns { abs } (a file on the computer), { vault } (a file in _exports/, when there is no save dialog), or null when cancelled. */
  async chooseExportPath(name, ext) {
    const remote = this.electronRemote();
    if (remote && remote.dialog) {
      try {
        const path = require("path");
        const start = this.settings.exportDir || remote.app.getPath("downloads");
        const r = await remote.dialog.showSaveDialog({ title: "Export", defaultPath: path.join(start, name), filters: [ext === "pdf" ? { name: "PDF", extensions: ["pdf"] } : { name: "Web page", extensions: ["html"] }] });
        if (r.canceled || !r.filePath) return null;
        this.settings.exportDir = path.dirname(r.filePath);
        this.persist();
        return { abs: r.filePath };
      } catch (e) { console.warn("Nicrosil: no save dialog", e); }
    }
    return { vault: normalizePath(`${EXPORT_DIR}/${name.replace(/\.pdf$/i, ".html")}`) };
  }

  /** Writes the result where chooseExportPath said, as a web page when the PDF couldn't be made. Returns where it went, in words. */
  async saveExport(dest, content, asHtml) {
    if (dest.abs) {
      const target = asHtml ? dest.abs.replace(/\.pdf$/i, ".html") : dest.abs;
      require("fs").writeFileSync(target, typeof content === "string" ? content : Buffer.from(content));
      return { where: target, abs: target };
    }
    if (!this.app.vault.getAbstractFileByPath(EXPORT_DIR)) await this.app.vault.adapter.mkdir(EXPORT_DIR);
    await this.app.vault.adapter.write(dest.vault, content);
    return { where: dest.vault, abs: null };
  }

  /** Renders one page into a hidden block, the way Reading view does, and waits until its embeds, diagrams and pictures are in. */
  async renderExportPage(file, say) {
    say = say || (() => {});
    const md = stripForExport(await this.app.vault.cachedRead(file));
    const host = document.body.createDiv({ cls: "cm-export-host" });
    const comp = new Component();
    comp.load();
    // diagrams draw in the colors of the theme that is on when they render, and the paper is white: swap to the light theme just for pages that have one
    const swap = /^\s*(`{3,}|~{3,})\s*mermaid/m.test(md) && document.body.classList.contains("theme-dark");
    try {
      if (swap) document.body.classList.replace("theme-dark", "theme-light");
      say("rendering the page");
      this.exportLog(`rendering ${file.path}`);
      const job = typeof MarkdownRenderer.render === "function" ? MarkdownRenderer.render(this.app, md, host, file.path, comp) : MarkdownRenderer.renderMarkdown(md, host, file.path, comp);
      const r = await exportWait(job, 20000, "Obsidian rendering " + file.path);
      if (r.timedOut) throw new Error(`Obsidian didn't finish rendering “${file.basename}” in 20 seconds`);
      if (typeof finishRenderMath === "function") { say("waiting for math"); try { await exportWait(finishRenderMath(), 3000, "finishRenderMath"); } catch (e) { /* math is best effort */ } }
      say("waiting for diagrams and embeds");
      await this.waitForExportRender(host);
      this.exportLog(`rendered ${file.path} (${host.innerHTML.length} characters)`);
    } catch (e) {
      try { comp.unload(); } catch (err) { /* ignore */ }
      host.remove();
      throw e;
    } finally {
      if (swap) document.body.classList.replace("theme-light", "theme-dark");
    }
    return { host, comp };
  }

  async waitForExportRender(host) {
    const t0 = Date.now();
    const busy = () => !!host.querySelector(".internal-embed:not(.is-loaded)") || Array.from(host.querySelectorAll("div.mermaid")).some((d) => !d.querySelector("svg")) || Array.from(host.querySelectorAll("img")).some((i) => !i.complete);
    await new Promise((r) => window.setTimeout(r, 120));
    while (busy() && Date.now() - t0 < 6000) await new Promise((r) => window.setTimeout(r, 120));
  }

  /** A picture in the vault as a data address, or null when it can't be found or isn't a picture. */
  async readExportImage(linktext, from) {
    const f = this.app.metadataCache.getFirstLinkpathDest(String(linktext).split("|")[0].split("#")[0].trim(), from);
    if (!(f instanceof TFile)) return null;
    const mime = EXPORT_IMAGE_MIME[String(f.extension).toLowerCase()];
    if (!mime) return null;
    return `data:${mime};base64,${Buffer.from(await this.app.vault.readBinary(f)).toString("base64")}`;
  }

  async fetchDataUri(src) {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(blob); });
  }

  /** The page's source card rating, for the Sources list: { rating: "B-2" }, or null for anything but a source card. */
  exportSourceInfo(path) {
    if (!path.startsWith("Sources/Source Cards/")) return null;
    const f = this.app.vault.getAbstractFileByPath(path);
    return f instanceof TFile ? { rating: exportRating(this.fm(f)) } : null;
  }

  /** Prints a web page to PDF in a hidden window and returns the bytes. */
  async printPdf(html, m) {
    const remote = this.electronRemote();
    if (!remote || !remote.BrowserWindow) throw new Error("this copy of Obsidian doesn't let a plugin print to PDF");
    const fs = require("fs");
    const tmp = require("path").join(require("os").tmpdir(), `nicrosil-export-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.html`);
    fs.writeFileSync(tmp, html, "utf8");
    const win = new remote.BrowserWindow({ show: false, width: 960, height: 1280, webPreferences: { backgroundThrottling: false } });
    try {
      this.exportLog("loading the print window");
      if ((await exportWait(win.loadFile(tmp), 30000, "loading the print window")).timedOut) throw new Error("the print window didn't load in 30 seconds");
      await exportWait(win.webContents.executeJavaScript("Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]).then(() => true)"), 10000, "fonts");
      this.exportLog("printing");
      const hf = exportHeaderFooter(m);
      const base = { pageSize: m.size === "a4" ? "A4" : "Letter", printBackground: true, displayHeaderFooter: true, headerTemplate: hf.header, footerTemplate: hf.footer, margins: { top: 0.9, bottom: 0.9, left: 0.9, right: 0.9 } };
      const print = async (o) => { const r = await exportWait(win.webContents.printToPDF(o), 90000, "printToPDF"); if (r.timedOut) throw new Error("printing didn't finish in 90 seconds"); return r.value; };
      try { return await print(Object.assign({ generateTaggedPDF: true, generateDocumentOutline: true }, base)); } // bookmarks and tags, where this Obsidian's Electron knows them
      catch (e) { if (/90 seconds/.test(String(e.message))) throw e; return await print(base); }
    } finally {
      try { win.destroy(); } catch (e) { /* already closed */ }
      try { fs.unlinkSync(tmp); } catch (e) { /* already gone */ }
    }
  }

  /** The PDF page each page of the report starts on, read back from the invisible markers in the first print: { "1": 2, "2": 4, ..., "9999": 12 }, or null when they can't be read. */
  async exportPageNumbers(data, want) {
    if (typeof loadPdfJs !== "function") return null;
    try {
      const pdfjs = await loadPdfJs();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(data) }).promise;
      const found = {};
      for (let i = 1; i <= pdf.numPages; i++) {
        const tc = await (await pdf.getPage(i)).getTextContent();
        const text = tc.items.map((it) => it.str).join("");
        for (const m of text.matchAll(/CMXP(\d+)CMXE/g)) if (!(m[1] in found)) found[m[1]] = i;
      }
      return want.every((k) => String(k) in found) ? found : null;
    } catch (e) {
      console.warn("Nicrosil: could not read page numbers back from the PDF", e);
      return null;
    }
  }

  /** Builds the export: renders each page, rebuilds it for a reader, joins them with a contents list and one Sources list, and saves a PDF or a web page. */
  async runExport({ files, title, subtitle, o }) {
    const report = files.length > 1;
    const kind = files.every((f) => exportIsTin(f.path)) ? "tin" : "cm";
    const ext = o.format === "html" ? "html" : "pdf";
    const dest = await this.chooseExportPath(exportFileName(title, ext), ext);
    if (!dest) return;
    const note = new Notice("Exporting…", 0);
    const hosts = [];
    exportWait.log = (m) => this.exportLog(m);
    this.exportLog(`start: ${files.length} page(s), ${ext}, Nicrosil ${(this.manifest && this.manifest.version) || "?"}`);
    try {
      const items = files.map((f) => ({ file: f, path: f.path, props: this.fm(f) }));
      const groups = groupForExport(items, report ? o.group : "none");
      const grouped = groups.some((g) => g.title);
      const ordered = groups.flatMap((g) => g.items);
      const ids = new Map();
      ordered.forEach((it, i) => ids.set(it.path, `p${i + 1}-${slugify(it.file.basename)}`));
      const cites = new ExportCites();
      const allIds = new Set();
      const resolve = (lt, from) => { const f = this.app.metadataCache.getFirstLinkpathDest(lt, from); return f ? f.path : null; };
      const info = (p) => this.exportSourceInfo(p);
      for (let i = 0; i < ordered.length; i++) {
        const it = ordered[i];
        note.setMessage(`Exporting… ${i + 1} of ${ordered.length}: ${it.file.basename}`);
        const r = await this.renderExportPage(it.file, (s) => note.setMessage(`Exporting… ${i + 1} of ${ordered.length}: ${it.file.basename} (${s})`));
        hosts.push(r);
        it.host = r.host;
        transformExportPage(r.host, { pageId: ids.get(it.path), title: it.file.basename, sourcePath: it.path, tin: exportIsTin(it.path), shift: report && grouped ? 2 : 1, opts: o, pageIds: ids, allIds, resolve, info, cites });
      }
      this.exportLog("pages rebuilt; finishing links");
      for (const it of ordered) finishExportLinks(it.host, allIds);
      note.setMessage("Exporting… adding pictures");
      this.exportLog("adding pictures");
      for (const it of ordered) await inlineExportImages(it.host, it.path, (lt, from) => this.readExportImage(lt, from), (src) => this.fetchDataUri(src));

      const model = {
        kind, title, subtitle, report, o, size: o.size, date: exportDate(today()), forPdf: ext === "pdf", cites, tocPages: null,
        groups: groups.map((g) => ({ title: g.title, pages: g.items.map((it) => ({ id: ids.get(it.path), title: it.file.basename, html: it.host.innerHTML, details: exportDetails(it.props, it.path, o) })) })),
      };

      let saved;
      if (ext === "html") {
        saved = await this.saveExport(dest, exportDocument(model), true);
      } else {
        note.setMessage("Exporting… making the PDF");
        this.exportLog("making the PDF");
        let data = null;
        try {
          data = await this.printPdf(exportDocument(model), model);
          if (report && o.toc) {
            const keys = ordered.map((_, i) => i + 1).concat(cites.list.length && o.sources ? [EXPORT_MARKER_SOURCES] : []);
            const found = await this.exportPageNumbers(data, keys);
            if (found) {
              model.tocPages = {};
              ordered.forEach((it, i) => { model.tocPages[ids.get(it.path)] = found[i + 1]; });
              if (found[EXPORT_MARKER_SOURCES]) model.tocPages.sources = found[EXPORT_MARKER_SOURCES];
              data = await this.printPdf(exportDocument(model), model); // the second print has the page numbers in the contents list
            }
          }
        } catch (e) {
          console.error("Nicrosil: PDF export failed", e);
          model.forPdf = false;
          saved = await this.saveExport(dest, exportDocument(model), true);
          new Notice(`Couldn't make the PDF here (${e.message || e}). Saved a web page instead; open it and print to PDF.`, 12000);
        }
        if (data && !saved) saved = await this.saveExport(dest, data, false);
      }
      this.exportLog(`saved to ${saved.where}`);
      new Notice(`Exported ${ordered.length} page${ordered.length === 1 ? "" : "s"} to ${saved.where}.`, 8000);
      if (o.open && saved.abs) {
        const remote = this.electronRemote();
        try { if (remote && remote.shell) await remote.shell.openPath(saved.abs); } catch (e) { /* the file is saved; opening it is a convenience */ }
      }
    } catch (e) {
      console.error("Nicrosil: export failed", e);
      this.exportLog(`FAILED: ${e && e.stack ? e.stack : e}`);
      new Notice(`Export failed: ${e.message || e}`, 10000);
    } finally {
      note.hide();
      hosts.forEach((r) => { try { r.comp.unload(); } catch (e) { /* ignore */ } r.host.remove(); });
    }
  }

