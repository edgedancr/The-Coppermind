/* ---------- Connections: a folding section on each page showing its links (4.9.0) ---------- */

/** The heading a page's footnotes sit under. Connections goes just above it, or at the end of a page without one. */
const FOOTNOTES_HEADING = /^#{1,6}\s+Footnotes\s*$/i;

/**
 * The Connections map (4.11): a summary card in the page opens this window. The open page is a tile in the middle, the pages
 * linking in are tiles on the left and the pages it links to are tiles on the right, each group of one link type under its
 * own heading, with a line from every tile into or out of the page's tile, in the color of the type. Plain links start as
 * one bundle tile per side and open into small tiles with the Plain links button.
 */
function linkGroups(lens, list, dir, key) {
  const groups = [];
  for (const t of Object.keys(LINK_TYPES)) {
    const items = lens.neighbors(list.filter((e) => e.type === t), key);
    if (items.length) groups.push({ t, label: LINK_TYPES[t][dir], color: LINK_TYPES[t].color, plain: t === "see", items });
  }
  return groups;
}

/** A page title split into at most `max` lines of about `chars` letters, ending in an ellipsis when it doesn't all fit. */
function wrapTitle(name, chars, max) {
  const lines = []; let cur = "", used = 0;
  const words = name.split(/\s+/);
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (cur && (cur + " " + w).length > chars) {
      if (lines.length === max - 1) { cur = clip(words.slice(i - (cur.split(" ").length)).join(" "), chars); used = words.length; break; }
      lines.push(cur); cur = w;
    } else cur = cur ? cur + " " + w : w;
    used = i + 1;
  }
  if (cur) lines.push(clip(cur, chars));
  return lines.slice(0, max);
}

class LinkMapModal extends Modal {
  constructor(app, lens, file, groups) { super(app); this.lens = lens; this.file = file; this.groups = groups; }
  onOpen() {
    const { lens, groups, file } = this;
    this.modalEl.addClass("cm-mmodal");
    const el = this.contentEl; el.empty();
    el.createEl("h2", { text: file.basename });
    const bar = el.createDiv({ cls: "cm-mm-bar" });
    bar.createSpan({ cls: "cm-sub", text: "Click a page to open it; Ctrl+click opens it in a new tab." });
    const hasPlain = [...groups.inn, ...groups.out].some((g) => g.plain);
    const key = "map:plain";
    let all = lens.plugin.pageLensLists.has(key);
    const tg = hasPlain ? bar.createEl("button", { cls: "cm-mm-toggle" }) : null;
    const host = el.createDiv({ cls: "cm-mm-host" });
    const render = () => {
      host.empty();
      if (tg) tg.setText(`Plain links: ${all ? "all" : "bundled"}`);
      const W = Math.max(640, host.clientWidth - 6);
      const CW = 150, TW = Math.max(180, Math.min(300, Math.floor((W - CW - 240 - 40) / 2)));
      const cx0 = Math.round((W - CW) / 2), cx1 = cx0 + CW, chars = Math.floor((TW - 30) / 6.4);
      const sides = {};
      for (const d of ["inn", "out"]) {
        let y = 20; const rows = [];
        for (const g of groups[d]) {
          if (g.plain && !all) { rows.push({ g, bundle: true, y, h: 38 }); y += 50; continue; }
          rows.push({ g, head: true, y }); y += 18;
          const th = g.plain ? 22 : 30, gp = g.plain ? 4 : 6;
          for (const it of g.items) { rows.push({ g, it, y, h: th }); y += th + gp; }
          y += 12;
        }
        sides[d] = { rows, h: y };
      }
      const H = Math.max(sides.inn.h, sides.out.h, 160) + 10, cy = H / 2;
      const svg = svgEl(host, "svg", { class: "cm-mm-svg", width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `Links of ${file.basename}` });
      const defs = svgEl(svg, "defs");
      const og = svgEl(defs, "linearGradient", { id: "cm-mm-og", x1: 0, y1: 0, x2: 1, y2: 1 });
      svgEl(og, "stop", { offset: "0%", style: "stop-color: #e89a5a" });
      svgEl(og, "stop", { offset: "100%", style: "stop-color: #86d2c1" });
      const lineLayer = svgEl(svg, "g");
      const lines = [];
      const tiles = [];
      for (const d of ["inn", "out"]) {
        const S = sides[d], left = d === "inn", off = (H - 10 - S.h) / 2;
        const tx = left ? 20 : W - 20 - TW;
        const items = S.rows.filter((r) => !r.head);
        items.forEach((r, k) => {
          r.y += off;
          const my = r.y + r.h / 2, x0 = left ? tx + TW : tx, x1 = left ? cx0 : cx1, mx = (x0 + x1) / 2;
          const ay = cy - 30 + (k + 0.5) * (60 / items.length);
          const w = r.bundle ? Math.min(16, 4 + r.g.items.length * 0.3) : r.g.plain ? 1 : 1.9;
          const o = r.bundle ? 0.32 : r.g.plain ? 0.28 : 0.85;
          const p = svgEl(lineLayer, "path", { class: "cm-mm-line", d: `M${x0},${my} C${mx},${my} ${mx},${ay} ${x1},${ay}`, "stroke-width": w, "stroke-opacity": o });
          p.style.stroke = r.g.color;
          lines.push({ r, p, w, o });
        });
        S.rows.filter((r) => r.head).forEach((r) => {
          r.y += off;
          const t = svgEl(svg, "text", { class: "cm-mm-head", x: left ? tx + TW : tx, y: r.y + 12, "text-anchor": left ? "end" : "start" }, `${r.g.label} · ${r.g.items.length}`);
          t.style.fill = r.g.plain ? "#a99a85" : r.g.color;
        });
        items.forEach((r) => {
          const gEl = svgEl(svg, "g", { class: "cm-mm-tile" + (r.bundle ? " is-bundle" : ""), tabindex: "0", role: "button" });
          const rect = svgEl(gEl, "rect", { x: tx, y: r.y, width: TW, height: r.h, rx: r.bundle ? 8 : 5 });
          rect.style.stroke = r.g.color;
          if (!r.bundle) {
            const edge = svgEl(gEl, "rect", { x: left ? tx + TW - 4 : tx, y: r.y, width: 4, height: r.h, class: "cm-mm-edge" });
            edge.style.fill = r.g.color;
            const st = lens.stateOf(r.it.path);
            svgEl(gEl, "circle", { cx: left ? tx + 14 : tx + 16, cy: r.y + r.h / 2, r: 3.2, class: `cm-mm-dot${st ? " is-" + st : ""}` });
            svgEl(gEl, "text", { x: left ? tx + 24 : tx + 26, y: r.y + r.h / 2 + 4, class: r.g.plain ? "is-small" : "" }, clip(r.it.name, chars));
            svgEl(gEl, "title", {}, `${r.it.name} (${r.it.types.map(linkLabel).join(", ")})`);
            const open = (e) => { this.close(); lens.go(r.it.path, e.ctrlKey || e.metaKey); };
            gEl.addEventListener("click", open);
            gEl.addEventListener("keydown", (e) => { if (e.key === "Enter") open(e); });
          } else {
            svgEl(gEl, "text", { x: tx + TW / 2, y: r.y + r.h / 2 - 2, "text-anchor": "middle" }, `${r.g.items.length} plain links`);
            svgEl(gEl, "text", { x: tx + TW / 2, y: r.y + r.h / 2 + 13, "text-anchor": "middle", class: "is-small" }, "Click to show");
            const flip = () => { all = true; lens.plugin.pageLensLists.add(key); render(); };
            gEl.addEventListener("click", flip);
            gEl.addEventListener("keydown", (e) => { if (e.key === "Enter") flip(); });
          }
          const hot = (on) => {
            svg.classList.toggle("is-hovering", on);
            lines.forEach((o) => {
              const me = o.r === r;
              o.p.setAttribute("stroke-opacity", on ? (me ? 1 : 0.07) : o.o);
              o.p.setAttribute("stroke-width", on && me ? o.w + 1.2 : o.w);
            });
          };
          gEl.addEventListener("mouseenter", () => hot(true)); gEl.addEventListener("mouseleave", () => hot(false));
          gEl.addEventListener("focus", () => hot(true)); gEl.addEventListener("blur", () => hot(false));
          tiles.push(gEl);
        });
      }
      const c = svgEl(svg, "g", { class: "cm-mm-centre" });
      svgEl(c, "rect", { x: cx0, y: cy - 48, width: CW, height: 96, rx: 11 });
      const shown = wrapTitle(file.basename, 17, 3);
      shown.forEach((ln, i) => svgEl(c, "text", { x: cx0 + CW / 2, y: cy - 28 + i * 16, "text-anchor": "middle" }, ln));
      svgEl(c, "text", { x: cx0 + CW / 2, y: cy + 36, "text-anchor": "middle", class: "is-small" }, `${new Set(this.lens.lastInn.map((e) => e.from)).size} in · ${new Set(this.lens.lastOut.map((e) => e.to)).size} out`);
      svgEl(c, "title", {}, file.basename);
    };
    if (tg) tg.addEventListener("click", () => { all = !all; if (all) lens.plugin.pageLensLists.add(key); else lens.plugin.pageLensLists.delete(key); render(); });
    window.requestAnimationFrame(render);
    if (typeof ResizeObserver !== "undefined") {
      let last = 0;
      this.ro = new ResizeObserver(() => { const w = host.clientWidth; if (Math.abs(w - last) > 40 && last) { last = w; render(); } else if (!last) last = w; });
      this.ro.observe(host);
    }
  }
  onClose() { if (this.ro) this.ro.disconnect(); this.contentEl.empty(); }
}

/**
 * Connections (4.9.0): the page's links drawn inside the page, above its Footnotes heading. Folded, it is
 * one line with the link counts and the page's biggest typed-link groups. Open, it shows the legend, the map and Enlarge,
 * then three folded lists: pages two steps away, the pages this one links to and the pages that link to it. Nicrosil
 * draws it from the links and typed links, so nothing is written into the page. Reading view adds it with a
 * post-processor (`addPageLens`), Live Preview with an editor widget (`pageLensEditorExtension`). Folding or opening it
 * on one page does the same on every page, and the choice is kept (`settings.pageLensOpen`).
 */
class PageLens extends MarkdownRenderChild {
  /* numbers each summary card's gradient: with a shared id, a hidden copy's gradient would blank the visible outline */
  static gradients = 0;

  constructor(el, plugin, path) {
    super(el);
    this.plugin = plugin;
    this.app = plugin.app;
    this.path = path;
    this.token = 0;
    this.sig = null;
    this.cleanups = []; // stops anything the section left running when it is redrawn or removed
    this.rerender = debounce(() => this.render(), 600, true);
  }
  onload() {
    this.containerEl.addClass("cm-plens");
    this.plugin.pageLenses.add(this);
    this.registerEvent(this.app.metadataCache.on("resolved", () => this.rerender()));
    this.registerEvent(this.app.vault.on("rename", (f, old) => { if (old === this.path) this.path = f.path; this.rerender(); }));
    this.render();
    // a page shown inside another (an embed or a hover preview) doesn't get its own Connections
    window.requestAnimationFrame(() => {
      if (this.containerEl.closest(".hover-popover, .popover, .markdown-embed")) this.containerEl.addClass("is-hidden");
    });
  }
  onunload() {
    this.plugin.pageLenses.delete(this);
    this.runCleanups();
    this.containerEl.empty();
  }
  runCleanups() { this.cleanups.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* already gone */ } }); }

  setOpen(open) {
    this.plugin.settings.pageLensOpen = open;
    this.plugin.persist();
    this.plugin.refreshPageLenses();
  }

  render() {
    const token = ++this.token;
    const root = this.containerEl;
    const f = this.app.vault.getAbstractFileByPath(this.path);
    const file = f instanceof TFile && inLinkScope(f.path) && this.plugin.settings.pageLens !== false ? f : null;
    if (!file) { this.runCleanups(); root.empty(); this.sig = null; return; }

    const edges = collectLinks(this.app);
    const out = edges.filter((e) => e.from === file.path);
    const inn = edges.filter((e) => e.to === file.path);
    const open = !!this.plugin.settings.pageLensOpen;
    const near = [...new Set(out.map((e) => e.to).concat(inn.map((e) => e.from)))];
    // redraw only when something it shows changed (the metadata cache settles after every keystroke)
    const sig = JSON.stringify([file.path, open, out, inn, near.map((p) => this.stateOf(p))]);
    if (sig === this.sig) return;
    this.sig = sig;
    this.inDeg = new Map();
    for (const e of edges) this.inDeg.set(e.to, (this.inDeg.get(e.to) || 0) + 1);

    this.runCleanups();
    root.empty();
    root.toggleClass("is-open", open);
    const head = root.createDiv({ cls: "cm-plens-head", attr: { role: "button", tabindex: "0", "aria-expanded": String(open), "aria-label": open ? "Fold Connections" : "Show Connections" } });
    setIcon(head.createSpan({ cls: "cm-plens-chev" }), open ? "chevron-down" : "chevron-right");
    head.createSpan({ cls: "cm-plens-title", text: "Connections" });
    const typedN = (l) => l.filter((e) => e.type !== "see").length;
    head.createSpan({ cls: "cm-plens-count", text: `${out.length} out (${typedN(out)} typed) · ${inn.length} in (${typedN(inn)} typed)` });
    if (!open) {
      // the two biggest typed-link groups, so a folded section still says something about the page
      const groups = [];
      for (const [list, dir, key] of [[out, "out", (e) => e.to], [inn, "inn", (e) => e.from]]) {
        for (const t of Object.keys(REL_TYPES)) {
          const n = new Set(list.filter((e) => e.type === t).map(key)).size;
          if (n) groups.push({ t, dir, n });
        }
      }
      const chips = head.createSpan({ cls: "cm-plens-chips" });
      groups.sort((a, b) => b.n - a.n).slice(0, 2).forEach((g) => {
        const c = chips.createSpan({ cls: "cm-plens-chip", text: `${LINK_TYPES[g.t][g.dir]} ${g.n}` });
        c.style.setProperty("--c", LINK_TYPES[g.t].color);
      });
    }
    const toggle = (e) => { e.preventDefault(); e.stopPropagation(); this.setOpen(!open); };
    head.addEventListener("click", toggle);
    head.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") toggle(e); });
    if (!open) return;

    const body = root.createDiv({ cls: "cm-plens-body cm-rel" });
    if (!out.length && !inn.length) body.createDiv({ cls: "cm-sub cm-rel-empty", text: "No links to or from this page yet." });
    else { this.drawSummary(body, file, out, inn); }

    if (inAtlasScope(file.path)) {
      const s = this.section(body, "Two steps away, not linked yet", null);
      this.plugin.atlas().then((atlas) => {
        if (token !== this.token) return;
        this.drawSuggestions(s.box, file, atlas);
        this.dropHeadings(s.box);
        s.count.setText(String(s.box.querySelectorAll(".cm-rel-item").length));
      }).catch((e) => { console.error("Nicrosil: atlas", e); s.el.remove(); });
    }
    if (out.length) {
      const s = this.section(body, "This page links to", new Set(out.map((e) => e.to)).size);
      this.drawGroups(s.box, "", out, "out", (e) => e.to);
      this.dropHeadings(s.box);
    }
    if (inn.length) {
      const s = this.section(body, "Pointing at this page", new Set(inn.map((e) => e.from)).size);
      this.drawGroups(s.box, "", inn, "inn", (e) => e.from);
      this.dropHeadings(s.box);
    }
  }

  /* the map, its legend and lists, and opening a page */
  go(path, newTab) {
    if (!path) return;
    if (!newTab) { this.plugin.openFile(path); return; }
    const f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof TFile) this.app.workspace.getLeaf(true).openFile(f);
  }

  stateOf(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    return f instanceof TFile ? pageState((this.app.metadataCache.getFileCache(f) || {}).frontmatter) : "";
  }
  nameOf(path) { return this.app.vault.getAbstractFileByPath(path)?.basename || String(path).replace(/^.*\//, "").replace(/\.md$/, ""); }

  /** Neighbors on one side, one per page, each keeping the types that link it: typed links first, then the most-linked pages. */
  neighbors(list, key) {
    const map = new Map();
    for (const e of list) {
      const id = key(e);
      if (!map.has(id)) map.set(id, { path: id, name: this.nameOf(id), types: [] });
      const n = map.get(id);
      if (!n.types.includes(e.type)) n.types.push(e.type);
    }
    const typed = (n) => n.types.some((t) => t !== "see");
    return [...map.values()].sort((a, b) => typed(b) - typed(a) || (this.inDeg.get(b.path) || 0) - (this.inDeg.get(a.path) || 0) || a.name.localeCompare(b.name));
  }

  /** The summary card in the page: the groups flowing into and out of the page, and a button that opens the full map. */
  drawSummary(root, file, out, inn) {
    this.lastOut = out; this.lastInn = inn;
    const groups = { inn: linkGroups(this, inn, "inn", (e) => e.from), out: linkGroups(this, out, "out", (e) => e.to) };
    const card = root.createDiv({ cls: "cm-sm" });
    const open = () => new LinkMapModal(this.app, this, file, groups).open();
    const btn = card.createEl("button", { cls: "cm-sm-open", attr: { "aria-label": "Open the Connections map" } });
    setIcon(btn.createSpan({ cls: "cm-sm-icon" }), "maximize-2");
    btn.appendText("Open map");
    btn.addEventListener("click", (e) => { e.stopPropagation(); open(); });
    const svg = svgEl(card, "svg", { class: "cm-sm-svg", role: "img", "aria-label": `Summary of the links of ${file.basename}` });
    const defs = svgEl(svg, "defs");
    const gradient = `cm-sm-og-${++PageLens.gradients}`;
    const og = svgEl(defs, "linearGradient", { id: gradient, x1: 0, y1: 0, x2: 1, y2: 1 });
    svgEl(og, "stop", { offset: "0%", style: "stop-color: #e89a5a" });
    svgEl(og, "stop", { offset: "100%", style: "stop-color: #86d2c1" });
    const layer = svgEl(svg, "g");
    const nIn = new Set(inn.map((e) => e.from)).size, nOut = new Set(out.map((e) => e.to)).size;
    const draw = () => {
      const W = Math.max(360, Math.round(svg.getBoundingClientRect().width)), H = 92, cy = 46;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      layer.replaceChildren();
      const TW = Math.min(190, Math.round(W * 0.3)), cx0 = Math.round((W - TW) / 2), cx1 = cx0 + TW;
      for (const d of ["inn", "out"]) {
        const gs = groups[d], left = d === "inn";
        gs.forEach((g, i) => {
          const y = 10 + (i + 0.5) * (72 / gs.length), ay = cy - 18 + (i + 0.5) * (36 / gs.length);
          const x0 = left ? 30 : W - 30, x1 = left ? cx0 : cx1, mx = (x0 + x1) / 2;
          const p = svgEl(layer, "path", { class: "cm-mm-line", d: `M${x0},${y} C${mx},${y} ${mx},${ay} ${x1},${ay}`, "stroke-width": g.plain ? Math.min(14, 2 + g.items.length * 0.25) : 1.4 + Math.min(5, g.items.length * 0.5), "stroke-opacity": g.plain ? 0.3 : 0.8 });
          p.style.stroke = g.color;
        });
      }
      svgEl(layer, "rect", { class: "cm-sm-tile", x: cx0, y: cy - 34, width: TW, height: 68, rx: 10 }).style.stroke = `url(#${gradient})`;
      const shown = wrapTitle(file.basename, Math.floor((TW - 20) / 7.4), 2);
      const top = cy - 8 - (shown.length - 1) * 8;
      shown.forEach((ln, i) => svgEl(layer, "text", { class: "cm-sm-name", x: W / 2, y: top + i * 16, "text-anchor": "middle" }, ln));
      svgEl(layer, "text", { class: "cm-sm-sub", x: W / 2, y: cy + 24, "text-anchor": "middle" }, `${nIn} in · ${nOut} out`);
      svgEl(layer, "title", {}, file.basename);
    };
    draw();
    window.requestAnimationFrame(draw);
    if (typeof ResizeObserver !== "undefined") {
      let last = 0;
      const ro = new ResizeObserver(() => { const w = Math.round(svg.getBoundingClientRect().width); if (w && w !== last) { last = w; draw(); } });
      ro.observe(svg);
      this.cleanups.push(() => ro.disconnect());
    }
    const chips = card.createDiv({ cls: "cm-sm-chips" });
    for (const d of ["inn", "out"]) for (const g of groups[d]) {
      if (g.plain) continue;
      const c = chips.createSpan({ cls: "cm-plens-chip", text: `${g.label} ${g.items.length}` });
      c.style.setProperty("--c", g.color);
    }
    card.addEventListener("click", open);
  }

  /** Pages two steps away that this page doesn't link with: each is linked with at least two of its neighbors. */
  drawSuggestions(root, file, atlas) {
    const skip = (id) => { const n = atlas.nodes.get(id); return !n || ["summary", "guide", "prompt"].includes(n.type); };
    const list = suggestLinks(file.path, atlas.adj, { skip, limit: 6 });
    root.createEl("h5", { cls: "cm-rel-h", text: "Two steps away, not linked yet" });
    if (!list.length) { root.createDiv({ cls: "cm-sub cm-rel-sugg-none", text: "None: no page is linked with two of this page's neighbors without being linked with it." }); return; }
    const box = root.createDiv({ cls: "cm-rel-group cm-rel-sugg" });
    list.forEach((s) => {
      const row = box.createDiv({ cls: "cm-rel-item", attr: { role: "button", tabindex: "0" } });
      const st = this.stateOf(s.id);
      row.createSpan({ cls: `cm-rel-dot ${st ? "cm-rel-dot-" + st : ""}` });
      const txt = row.createDiv({ cls: "cm-rel-sugg-text" });
      txt.createSpan({ cls: "cm-rel-name", text: this.nameOf(s.id) });
      const via = s.via.map((p) => this.nameOf(p));
      txt.createSpan({ cls: "cm-rel-via", text: `via ${via.slice(0, 2).join(", ")}${via.length > 2 ? ` +${via.length - 2}` : ""}` });
      row.setAttr("title", `Linked with ${via.length} of this page's neighbors: ${via.join(", ")}`);
      row.addEventListener("click", (e) => this.go(s.id, e.ctrlKey || e.metaKey));
      row.addEventListener("keydown", (e) => { if (e.key === "Enter") this.go(s.id, e.ctrlKey || e.metaKey); });
    });
  }

  drawGroups(root, title, list, dir, key) {
    if (!list.length) return;
    root.createEl("h5", { cls: "cm-rel-h", text: title });
    for (const t of Object.keys(LINK_TYPES)) {
      const items = this.neighbors(list.filter((e) => e.type === t), key);
      if (!items.length) continue;
      // plain links can run long, so a long list starts folded
      const grp = t === "see" ? root.createEl("details", { cls: "cm-rel-group cm-rel-see" }) : root.createDiv({ cls: "cm-rel-group" });
      if (t === "see") grp.open = items.length <= 8;
      const h = t === "see" ? grp.createEl("summary", { cls: "cm-rel-grouphead" }) : grp.createDiv({ cls: "cm-rel-grouphead" });
      const sw = h.createSpan({ cls: "cm-rel-swatch" });
      sw.style.background = LINK_TYPES[t].color; sw.style.setProperty("--c", LINK_TYPES[t].color);
      if (LINK_TYPES[t].dash) sw.addClass("is-dashed");
      h.appendText(LINK_TYPES[t][dir]);
      h.createSpan({ cls: "cm-rel-count", text: String(items.length) });
      items.sort((a, b) => a.name.localeCompare(b.name)).forEach((it) => {
        const row = grp.createDiv({ cls: "cm-rel-item" });
        const st = this.stateOf(it.path);
        row.createSpan({ cls: `cm-rel-dot ${st ? "cm-rel-dot-" + st : ""}` }).setAttr("aria-label", STATE_LABELS[st]);
        row.createSpan({ cls: "cm-rel-name", text: it.name });
        row.setAttr("role", "button"); row.setAttr("tabindex", "0");
        row.addEventListener("click", (e) => this.go(it.path, e.ctrlKey || e.metaKey));
        row.addEventListener("keydown", (e) => { if (e.key === "Enter") this.go(it.path, e.ctrlKey || e.metaKey); });
      });
    }
  }

  /** A folded list under the map; which ones are open is kept for the session, so a redraw doesn't fold them again. */
  section(body, title, n) {
    const el = body.createEl("details", { cls: "cm-plens-list" });
    el.open = this.plugin.pageLensLists.has(title);
    el.addEventListener("toggle", () => { if (el.open) this.plugin.pageLensLists.add(title); else this.plugin.pageLensLists.delete(title); });
    const sum = el.createEl("summary", { cls: "cm-plens-listhead" });
    sum.createSpan({ text: title });
    const count = sum.createSpan({ cls: "cm-rel-count", text: n == null ? "" : String(n) });
    const box = el.createDiv({ cls: "cm-plens-listbody" });
    return { el, box, count };
  }
  /** The lists' own headings; the folded list's summary line says the same. */
  dropHeadings(box) { box.querySelectorAll(":scope > h5.cm-rel-h").forEach((h) => h.remove()); }
}

/**
 * Live Preview's half of Connections: a block widget above the Footnotes heading line, or after the last line. The
 * widget keeps its section while you type (it is rebuilt only when the page or its place changes) and its clicks don't
 * move the cursor. Source mode has none.
 */
function pageLensEditorExtension(plugin) {
  let cmState, cmView;
  try { cmState = require("@codemirror/state"); cmView = require("@codemirror/view"); } catch (e) { return []; }
  const { StateField } = cmState;
  const { Decoration, EditorView, WidgetType } = cmView;

  class LensWidget extends WidgetType {
    constructor(path) { super(); this.path = path; }
    eq(other) { return other.path === this.path; }
    toDOM() {
      const el = document.createElement("div");
      el.className = "cm-plens-widget";
      const lens = new PageLens(el, plugin, this.path);
      el.cmLens = lens;
      lens.load();
      return el;
    }
    destroy(el) { if (el.cmLens) el.cmLens.unload(); }
    ignoreEvent() { return true; }
    get estimatedHeight() { return 44; }
  }

  const place = (state) => {
    if (plugin.settings.pageLens === false) return null;
    let live = false, file = null;
    try { live = state.field(editorLivePreviewField); } catch (e) { /* not a note editor */ }
    try { file = state.field(editorInfoField)?.file; } catch (e) { /* not a note editor */ }
    if (!live || !file || !inLinkScope(file.path)) return null;
    const doc = state.doc;
    for (let n = doc.lines; n >= 1; n--) {
      const line = doc.line(n);
      if (FOOTNOTES_HEADING.test(line.text)) return { path: file.path, pos: line.from, side: -1 };
    }
    return { path: file.path, pos: doc.length, side: 1 };
  };
  const build = (p) => ({
    p,
    deco: p ? Decoration.set([Decoration.widget({ widget: new LensWidget(p.path), block: true, side: p.side }).range(p.pos)]) : Decoration.none,
  });
  const field = StateField.define({
    create: (state) => build(place(state)),
    update(v, tr) {
      const p = place(tr.state);
      if (p && v.p && p.path === v.p.path && p.side === v.p.side && tr.changes.mapPos(v.p.pos, p.side) === p.pos) {
        return { p, deco: v.deco.map(tr.changes) };
      }
      if (!p && !v.p) return v;
      return build(p);
    },
    provide: (f) => EditorView.decorations.from(f, (v) => v.deco),
  });
  return [field];
}
