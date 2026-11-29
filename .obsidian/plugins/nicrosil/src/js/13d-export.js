/* ---------- export (4.13.0): pages to a PDF or one web page ----------
 * The export never prints a page as it looks on screen. It renders each page with Obsidian's own renderer, then rebuilds it for a reader who
 * has never seen the vault: a title, a details line, a draft marker, links that go somewhere or are plain text, and one numbered Sources list.
 * The pieces below are in the order the export uses them: pure helpers, the page transform, the sources list, the document, the dialogs.
 * Printing and saving are plugin methods in 23e-plugin-export.js.
 */

const EXPORT_HUBS = new Set(["The Tinmind/Tinmind Dashboard.md", "The Tinmind/Notebook.md", "The Tinmind/All Class Notes.md"]);
const EXPORT_DIR = "_exports";   // where a web page goes when Obsidian can't show a save dialog
const EXPORT_DEFAULTS = { format: "pdf", size: "letter", toc: true, sources: true, ratings: true, drafts: true, flags: true, unsure: "mark", group: "none", open: true };
const EXPORT_GROUPS = { none: "Keep my order", type: "By page type", course: "By course" };
const EXPORT_MARKER_SOURCES = 9999;
const EXPORT_IMAGE_MIME = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", bmp: "image/bmp" };
// things Obsidian adds to a rendered page that belong on screen only
const EXPORT_CHROME = [
  ".cm-resolve-btn", ".cm-plens-root", ".cm-sm", ".frontmatter-container", ".metadata-container", ".inline-title", ".heading-collapse-indicator",
  ".collapse-indicator", ".copy-code-button", ".edit-block-button", ".markdown-embed-link", ".markdown-embed-title", ".callout-icon", ".callout-fold",
  ".footnote-backref", ".footref-backref", ".mod-header", ".mod-footer", "button",
];

/** Whether a path is a page the export can take: a wiki page, perspective, source card or class note (not a hub, a log, a rule file, a Raw source or a hidden file). */
function exportable(path) {
  if (!/\.md$/i.test(path) || EXPORT_HUBS.has(path)) return false;
  if (path.split("/").some((p) => p.startsWith("_") || p.startsWith("."))) return false;
  return /^(Wiki|Perspectives)\//.test(path) || path.startsWith("Sources/Source Cards/") || path.startsWith(NOTES_DIR);
}

const exportIsTin = (path) => String(path).startsWith(NOTES_DIR);

/** Waits for a promise, but never longer than ms: resolves to { timedOut: true } instead, and logs which step it was. Steps that go through Obsidian or Electron can stall, and a stalled step must not freeze the export. */
function exportWait(promise, ms, label) {
  let timer;
  const limit = new Promise((resolve) => { timer = setTimeout(() => { console.warn(`Nicrosil export: "${label}" took longer than ${ms / 1000}s`); if (exportWait.log) exportWait.log(`"${label}" took longer than ${ms / 1000}s`); resolve({ timedOut: true }); }, ms); });
  return Promise.race([Promise.resolve(promise).then((v) => ({ value: v }), (e) => { throw e; }), limit]).finally(() => clearTimeout(timer));
}

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** "[[Page#Heading|Shown]]" as the reader sees it: "Shown"; a plain string comes back as it is. */
function plainLink(v) {
  return String(v == null ? "" : v).replace(/\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/g, (m, a, b) => (b || String(a).replace(/#.*$/, "")).trim()).trim();
}

/** A property as a list of plain strings (a list, one value, or nothing). */
function exportList(v) {
  if (v == null || v === "") return [];
  return (Array.isArray(v) ? v.flat(Infinity) : [v]).map(plainLink).filter(Boolean); // an unquoted [[Link]] in YAML comes back as a list inside a list
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-21" as "Nov 21, 2026"; anything else comes back as written. */
function exportDate(v) {
  if (v instanceof Date && !isNaN(v)) v = v.toISOString().slice(0, 10);
  const s = String(v == null ? "" : v).trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  return m ? `${MONTHS[Number(m[2]) - 1] || m[2]} ${Number(m[3])}, ${m[1]}` : s;
}

/** A rating as "B-2" from a page's properties ("" when it has none). */
function exportRating(props) {
  const r = ratingOf(props || {});
  return r.rel && r.cred ? `${r.rel}-${r.cred}` : r.rel || r.cred || "";
}

/**
 * What the reader sees under a page's title: its type, its status, its courses, its date. Also whether it is a draft, and the sentence for the draft marker.
 * Reads only the properties every page type shares, so a page type with none of them just gets a shorter line.
 */
function exportDetails(props, path, o) {
  const p = props || {};
  const opts = o || EXPORT_DEFAULTS;
  const status = String(p.status || "").toLowerCase();
  const transcribing = String(p.transcription || "").toLowerCase() === "draft";
  const verified = status === "verified";
  const draft = status === "draft" || transcribing;
  const rawType = String(p.type || "").replace(/[-_]+/g, " ").trim();
  const type = rawType.toLowerCase() === "source" ? "Source card" : rawType ? rawType.charAt(0).toUpperCase() + rawType.slice(1) : "";
  const bits = [];
  if (type) bits.push(type);
  if (verified) bits.push(p.verified_on ? `Verified ${exportDate(p.verified_on)}` : "Verified");
  else if (draft) bits.push("Draft");
  if (opts.ratings && path.startsWith("Sources/Source Cards/") && exportRating(p)) bits.push(`Rated ${exportRating(p)}`);
  const courses = exportList(p.courses || p.course);
  if (courses.length) bits.push(`${courses.length > 1 ? "Courses" : "Course"}: ${courses.join(", ")}`);
  if (exportIsTin(path) && p.date) bits.push(exportDate(p.date));
  let note = "";
  if (transcribing) note = "Draft transcription: not yet checked against the handwritten pages.";
  else if (draft && p.verified_on) note = `Draft: changed since it was verified on ${exportDate(p.verified_on)}.`;
  else if (draft) note = "Draft: not yet reviewed.";
  return { line: bits.join(" · "), draft, note };
}

/** A page's text without its properties and without %% comments %% (Obsidian hides those on screen; code blocks are left alone). */
function stripForExport(text) {
  let t = String(text || "").replace(/^﻿/, "").replace(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(\r?\n|$)/, "");
  const out = [];
  let fence = null;
  let chunk = [];
  const flush = () => { if (chunk.length) out.push(chunk.join("\n").replace(/%%[\s\S]*?%%/g, "")); chunk = []; };
  for (const line of t.split(/\r?\n/)) {
    const m = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) { out.push(line); if (m && m[1][0] === fence[0] && m[1].length >= fence.length) fence = null; continue; }
    if (m) { flush(); fence = m[1]; out.push(line); continue; }
    chunk.push(line);
  }
  flush();
  return out.join("\n");
}

function slugify(s) {
  return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
}

function exportFileName(title, ext) {
  const base = String(title || "Export").replace(/[\\/:*?"<>|#^\[\]]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "Export";
  return `${base}.${ext}`;
}

/** The group a page goes in: its wiki folder or its course. mode is "type" or "course". */
function exportGroupName(path, props, mode) {
  const rel = exportIsTin(path) ? path.slice(NOTES_DIR.length).split("/") : [];
  const tinCourse = rel.length >= 3 ? rel[rel.length - 2] : "";
  if (mode === "course") {
    const c = exportList((props || {}).courses || (props || {}).course)[0];
    return c || tinCourse || "Other pages";
  }
  const m = /^Wiki\/([^/]+)\//.exec(path);
  if (m) return m[1];
  if (path.startsWith("Perspectives/")) return "Perspectives";
  if (path.startsWith("Sources/Source Cards/")) return "Source Cards";
  return tinCourse || "Class notes";
}

/** Puts pages in groups: [{ title, items }]. "none" keeps one untitled group in the given order; the others keep the given order inside each group. */
function groupForExport(items, mode) {
  if (mode !== "type" && mode !== "course") return [{ title: null, items: items.slice() }];
  const by = new Map();
  items.forEach((it) => {
    const g = exportGroupName(it.path, it.props, mode);
    if (!by.has(g)) by.set(g, []);
    by.get(g).push(it);
  });
  const titles = [...by.keys()];
  const rank = (t) => (mode === "type" ? (GROUP_ORDER.indexOf(t) < 0 ? 999 : GROUP_ORDER.indexOf(t)) : t === "Other pages" ? 999 : 0);
  titles.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  return titles.map((title) => ({ title, items: by.get(title) }));
}

/* ---------- the page transform ---------- */

/** The numbered Sources list of one export: every distinct footnote across the pages, numbered in the order they are first cited. */
class ExportCites {
  constructor() { this.list = []; this.byKey = new Map(); }
  add({ key, html, target, rating, from }) {
    let e = this.byKey.get(key);
    if (!e) {
      e = { n: this.list.length + 1, html, target: target || "", rating: rating || "", pages: [] };
      this.list.push(e);
      this.byKey.set(key, e);
    }
    if (from && !e.pages.some((p) => p.id === from.id)) e.pages.push(from);
    return e.n;
  }
}

/** The span that stands in for a link whose target isn't in the export, so the words stay and the dead link goes. */
function exportPlain(a, target) {
  const s = a.ownerDocument.createElement("span");
  s.className = "xref-off";
  s.innerHTML = a.innerHTML;
  if (target) s.setAttribute("data-target", target);
  a.replaceWith(s);
  return s;
}

/**
 * Rebuilds one rendered page for the export. root holds the page as Obsidian rendered it. ctx:
 *   pageId, title, sourcePath, tin, shift (how many levels headings move down), opts (the export options),
 *   pageIds (Map: page path -> its id in this export), allIds (Set filled with every heading id made),
 *   resolve(linktext, fromPath) -> path or null, info(path) -> { rating } or null, cites (ExportCites).
 * Links to a page in the export become links inside the document; every other internal link becomes plain text; footnotes become numbers in the Sources list.
 */
function transformExportPage(root, ctx) {
  const doc = root.ownerDocument;
  EXPORT_CHROME.forEach((sel) => root.querySelectorAll(sel).forEach((e) => e.remove()));
  const dropBlock = (el) => { const p = el.parentElement; (p && p !== root && p.children.length === 1 ? p : el).remove(); };

  if (!ctx.opts.flags) {
    root.querySelectorAll(".callout[data-callout]").forEach((c) => { if (FLAG_KINDS[String(c.getAttribute("data-callout") || "").toLowerCase()]) dropBlock(c); });
  }
  root.querySelectorAll(".callout").forEach((c) => {
    c.classList.remove("is-collapsible", "is-collapsed");
    c.removeAttribute("data-callout-fold");
    c.removeAttribute("data-callout-metadata");
  });

  // headings: one id each, the level moved down under the page title, the page's own Footnotes heading dropped (the Sources list replaces it)
  const used = new Map();
  root.querySelectorAll("h1, h2, h3, h4, h5, h6").forEach((h) => {
    const text = h.textContent.trim();
    if (/^footnotes?$/i.test(text)) { dropBlock(h); return; }
    const orig = Number(h.tagName[1]);
    const n = doc.createElement("h" + Math.min(6, orig + ctx.shift));
    n.className = `sec lv${orig}`;
    n.innerHTML = h.innerHTML;
    const base = `${ctx.pageId}--${slugify(text)}`;
    const k = used.get(base) || 0;
    used.set(base, k + 1);
    n.id = k ? `${base}-${k + 1}` : base;
    ctx.allIds.add(n.id);
    h.replaceWith(n);
  });

  // links
  root.querySelectorAll("a").forEach((a) => {
    if (a.closest("sup.footnote-ref") || a.classList.contains("footnote-link")) return;
    if (a.classList.contains("tag")) { exportPlain(a, ""); return; }
    if (a.classList.contains("internal-link")) {
      const raw = a.getAttribute("data-href") || a.getAttribute("href") || "";
      const cut = raw.indexOf("#");
      const pathPart = cut < 0 ? raw : raw.slice(0, cut);
      const sub = cut < 0 ? "" : raw.slice(cut + 1);
      const target = pathPart ? ctx.resolve(pathPart, ctx.sourcePath) : ctx.sourcePath;
      const id = target ? ctx.pageIds.get(target) : null;
      if (!id) { exportPlain(a, target || ""); return; }
      ["data-href", "target", "rel", "data-tooltip-position", "aria-label"].forEach((x) => a.removeAttribute(x));
      a.className = "xref";
      a.setAttribute("href", "#" + id);
      a.setAttribute("data-target", target);
      if (sub && !sub.startsWith("^")) a.setAttribute("data-want", `${id}--${slugify(sub)}`);
      return;
    }
    const href = a.getAttribute("href") || "";
    if (/^(https?:|mailto:)/i.test(href)) {
      a.className = "ext";
      ["target", "rel", "data-tooltip-position", "aria-label"].forEach((x) => a.removeAttribute(x));
    } else {
      exportPlain(a, "");
    }
  });

  // footnotes -> numbers in the Sources list
  const notes = new Map();
  const lis = Array.from(root.querySelectorAll(".footnotes li"));
  lis.forEach((li) => {
    const id = li.getAttribute("data-footnote-id") || li.id || "";
    if (id) notes.set(id, li);
  });
  const order = new Map(); // if an id doesn't match, the footnotes list is in the order the numbers first appear
  root.querySelectorAll("sup.footnote-ref, sup[data-footnote-id]").forEach((sup) => {
    const a = sup.querySelector("a");
    const hash = a ? (a.getAttribute("href") || "").replace(/^#/, "") : "";
    if (hash && !order.has(hash)) order.set(hash, order.size);
    const li = a ? notes.get(hash) || lis[order.get(hash)] : null;
    if (!li || ctx.opts.sources === false) { sup.remove(); return; } // with no Sources list the numbers would point nowhere, so they go too
    const copy = li.cloneNode(true);
    copy.querySelectorAll(".footnote-backref, .footref-backref, a[href^='#fnref']").forEach((e) => e.remove());
    const html = copy.children.length === 1 && copy.firstElementChild.tagName === "P" ? copy.firstElementChild.innerHTML : copy.innerHTML;
    const key = copy.textContent.replace(/\s+/g, " ").trim();
    const t = copy.querySelector("[data-target]");
    const target = t ? t.getAttribute("data-target") : "";
    const info = target && ctx.info ? ctx.info(target) : null;
    const n = ctx.cites.add({ key, html, target, rating: info && info.rating, from: { id: ctx.pageId, title: ctx.title } });
    const s = doc.createElement("sup");
    s.className = "cite";
    const link = doc.createElement("a");
    link.setAttribute("href", "#src-" + n);
    link.textContent = `[${n}]`;
    s.append(link);
    sup.replaceWith(s);
  });
  root.querySelectorAll("section.footnotes, .footnotes").forEach((e) => e.remove());

  // task boxes, margin notes, unsure words
  root.querySelectorAll("input[type=checkbox]").forEach((i) => {
    const s = doc.createElement("span");
    s.className = "box";
    const dt = i.getAttribute("data-task");
    s.textContent = i.checked || i.hasAttribute("checked") || (dt && dt !== " ") ? "☑" : "☐";
    i.replaceWith(s);
  });
  if (ctx.tin) {
    root.querySelectorAll("p, li").forEach((p) => { // a margin note is a line of its own, in a paragraph or a bullet
      const t = p.firstChild;
      if (t && t.nodeType === 3 && /^\s*\(margin\)\s*/i.test(t.nodeValue)) {
        t.nodeValue = t.nodeValue.replace(/^\s*\(margin\)\s*/i, "");
        p.classList.add("margin-note");
      }
    });
    markUnsure(root, ctx.opts.unsure);
  }
  root.querySelectorAll("[contenteditable], [tabindex], [draggable]").forEach((e) => { e.removeAttribute("contenteditable"); e.removeAttribute("tabindex"); e.removeAttribute("draggable"); });
}

/** The transcription's [?word?] (a guess) and [??] (unreadable) in a rendered page: marked, or with the brackets taken off. */
function markUnsure(root, mode) {
  const doc = root.ownerDocument;
  const re = /\[\?\?\]|\[\?([^\]?\n]+)\?\]/g;
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const hits = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.parentElement && n.parentElement.closest("pre, code, svg, script, style")) continue;
    if (/\[\?/.test(n.nodeValue)) hits.push(n);
  }
  hits.forEach((node) => {
    const text = node.nodeValue;
    const frag = doc.createDocumentFragment();
    let last = 0;
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      frag.append(text.slice(last, m.index));
      const s = doc.createElement("span");
      if (m[1] == null) { s.className = "unreadable"; s.textContent = "[unreadable]"; }
      else if (mode === "plain") { s.textContent = m[1]; }
      else { s.className = "unsure"; s.textContent = m[1]; s.setAttribute("title", "A guess at handwriting that was hard to read"); }
      frag.append(s);
      last = m.index + m[0].length;
    }
    frag.append(text.slice(last));
    node.replaceWith(frag);
  });
}

/** Last step for a page, once every page's headings are known: a link to a heading goes to that heading when it exists, otherwise to the top of the page. */
function finishExportLinks(root, allIds) {
  root.querySelectorAll("a[data-want]").forEach((a) => {
    const want = a.getAttribute("data-want");
    if (allIds.has(want)) a.setAttribute("href", "#" + want);
    a.removeAttribute("data-want");
  });
}

/** Turns each picture into a data address, so the saved file carries its pictures with it. getData(linktext, fromPath) -> data address or null; fetchData(src) -> data address or null. */
async function inlineExportImages(root, fromPath, getData, fetchData) {
  for (const img of Array.from(root.querySelectorAll("img"))) {
    const src = img.getAttribute("src") || "";
    if (!src || src.startsWith("data:")) continue;
    const emb = img.closest(".internal-embed");
    let uri = null;
    try { if (emb && emb.getAttribute("src")) uri = await getData(emb.getAttribute("src"), fromPath); } catch (e) { /* try the next way */ }
    if (!uri) { try { uri = await fetchData(src); } catch (e) { uri = null; } }
    if (uri) { img.setAttribute("src", uri); img.removeAttribute("srcset"); }
    img.removeAttribute("loading");
  }
}

/* ---------- the document ---------- */

function exportSourcesHtml(cites, o, report) {
  if (!cites.list.length) return "";
  const rated = o.ratings && cites.list.some((e) => e.rating);
  const items = cites.list.map((e) => {
    const rating = o.ratings && e.rating ? ` <span class="rating">Rated ${escapeHtml(e.rating)}</span>` : "";
    const cited = report && e.pages.length ? ` <span class="cited">Cited in ${e.pages.map((p) => `<a class="xref" href="#${escapeHtml(p.id)}">${escapeHtml(p.title)}</a>`).join(", ")}</span>` : "";
    return `<li id="src-${e.n}"><span class="src-text">${e.html}</span>${rating}${cited}</li>`;
  }).join("\n");
  const lvl = report ? 1 : 2;
  const legend = rated ? `<p class="legend">Ratings use the Admiralty Code: the source's reliability from A (completely reliable) to F (cannot be judged), then the information's credibility from 1 (confirmed by other sources) to 6 (cannot be judged).</p>` : "";
  return `<section class="sources" id="sources"><h${lvl} class="sec sources-title">Sources<span class="pgmark">${exportMarker(EXPORT_MARKER_SOURCES)}</span></h${lvl}><div class="rule"></div>${legend}<ol class="src">\n${items}\n</ol></section>`;
}

const exportMarker = (i) => `CMXP${i}CMXE`;

function exportTocHtml(m) {
  const num = (id) => (m.tocPages && m.tocPages[id] ? `<span class="pn">${m.tocPages[id]}</span>` : "");
  const rows = [];
  m.groups.forEach((g) => {
    if (g.title) rows.push(`<li class="toc-group">${escapeHtml(g.title)}</li>`);
    g.pages.forEach((p) => rows.push(`<li><a href="#${escapeHtml(p.id)}"><span class="t">${escapeHtml(p.title)}</span><span class="lead"></span>${num(p.id)}</a></li>`));
  });
  if (m.sourcesHtml) rows.push(`<li class="toc-group toc-end"><a href="#sources"><span class="t">Sources</span><span class="lead"></span>${num("sources")}</a></li>`);
  return `<nav class="toc"><h2 class="toc-h">Contents</h2><ol>${rows.join("")}</ol></nav>`;
}

function exportPagesHtml(m) {
  const grouped = m.groups.some((g) => g.title);
  const tl = grouped ? 2 : 1;
  let idx = 0;
  const out = [];
  m.groups.forEach((g) => {
    g.pages.forEach((p, i) => {
      idx++;
      const opener = g.title && i === 0 ? `<div class="group-open"><h1 class="sec group-title">${escapeHtml(g.title)}</h1><div class="rule wide"></div></div>` : "";
      const draft = m.o.drafts && p.details.draft ? `<p class="draft">${escapeHtml(p.details.note)}</p>` : "";
      const line = p.details.line ? `<p class="details">${escapeHtml(p.details.line)}</p>` : "";
      // an invisible marker inside the title: the first print is read back to find which PDF page each title landed on (a marker alone in a box lands on the page before)
      const mark = m.report && m.o.toc && m.forPdf ? `<span class="pgmark">${exportMarker(idx)}</span>` : "";
      out.push(`<article class="page${m.report ? "" : " solo"}" id="${escapeHtml(p.id)}">${opener}<header class="page-head"><h${tl} class="sec page-title">${escapeHtml(p.title)}${mark}</h${tl}><div class="rule"></div>${line}${draft}</header><div class="body">${p.html}</div></article>`);
    });
  });
  return out.join("\n");
}

/** The print styles. kind picks the palette (copper and patina, or the Tinmind's grey and lilac); forPdf leaves the page margins to the printer. */
function exportCss(kind, forPdf, size) {
  const tin = kind === "tin";
  const pal = tin
    ? { ink: "#24222e", muted: "#6a6878", accent: "#6a52b8", deep: "#4a3a93", second: "#7d7d90", tintA: "106, 82, 184", tintB: "125, 125, 144", rule: "linear-gradient(90deg,#6a52b8,#9a8fd0 55%,rgba(125,125,144,0))" }
    : { ink: "#2b231c", muted: "#6b5d4f", accent: "#9a5a24", deep: "#7f4818", second: "#2f7d70", tintA: "154, 90, 36", tintB: "47, 125, 112", rule: "linear-gradient(90deg,#b87333,#d99a62 45%,#2f7d70 80%,rgba(47,125,112,0))" };
  const page = forPdf ? "" : `@page { size: ${size === "a4" ? "A4" : "Letter"}; margin: 0.8in 0.9in; }\nbody { max-width: 46rem; margin: 2rem auto; padding: 0 1.2rem; }\n@media print { body { max-width: none; margin: 0; padding: 0; } }\n@media screen { .page, .sources { margin-top: 3.2rem; padding-top: 1.6rem; border-top: 1px solid rgba(${pal.tintA}, 0.3); } .page.solo { margin-top: 0; padding-top: 0; border-top: 0; } }`;
  return `
@font-face { font-family: 'Almendra SC'; font-style: normal; font-weight: 400; src: url(${CM_FONT_ALMENDRA_SC}) format('truetype'); }
:root { --ink: ${pal.ink}; --muted: ${pal.muted}; --accent: ${pal.accent}; --deep: ${pal.deep}; --second: ${pal.second}; --tint-a: ${pal.tintA}; --tint-b: ${pal.tintB}; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; color: var(--ink); background: #fff; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 10.5pt; line-height: 1.55; overflow-wrap: break-word; }
${page}
h1, h2, h3, h4, h5, h6 { font-family: 'Almendra SC', Georgia, "Times New Roman", serif; font-weight: 400; color: var(--deep); letter-spacing: 0.02em; line-height: 1.2; break-after: avoid; }
.rule { height: 2px; margin: 0.35em 0 0.7em; background: ${pal.rule}; }
.rule.wide { margin-top: 0.2em; }
a { color: var(--accent); text-decoration: none; }
a.ext { text-decoration: underline; text-underline-offset: 2px; }
a.xref { border-bottom: 1px dotted var(--accent); }
.xref-off { color: inherit; }
sup.cite { font-size: 0.72em; line-height: 0; vertical-align: super; font-variant-numeric: tabular-nums; }
sup.cite a { color: var(--accent); }

/* the title block and the contents */
.doc-title { padding: 0.6in 0 0.3in; }
.doc-title .eyebrow { font-size: 8.5pt; letter-spacing: 0.22em; text-transform: uppercase; color: var(--second); font-weight: 600; }
.doc-title h1 { font-size: 32pt; margin: 0.15em 0 0.1em; }
.doc-title .sub { font-size: 13pt; color: var(--muted); margin: 0 0 0.4em; }
.doc-title .meta { font-size: 9pt; color: var(--muted); margin: 0.2em 0 0; letter-spacing: 0.03em; }
.toc { margin: 0.2in 0 0; }
.toc-h { font-size: 15pt; margin: 0 0 0.4em; color: var(--accent); }
.toc ol { list-style: none; margin: 0; padding: 0; }
.toc li { margin: 0; }
.toc li a { display: flex; align-items: baseline; gap: 0.3em; color: var(--ink); padding: 0.14em 0; border: 0; }
.toc li .t { flex: none; max-width: 86%; }
.toc li .lead { flex: 1; border-bottom: 1px dotted #b5aa9b; transform: translateY(-0.25em); min-width: 1.5em; }
.toc li .pn { flex: none; font-variant-numeric: tabular-nums; color: var(--muted); min-width: 1.6em; text-align: right; }
.toc-group { font-family: 'Almendra SC', Georgia, serif; font-size: 11.5pt; color: var(--deep); letter-spacing: 0.03em; margin-top: 0.8em !important; padding-bottom: 0.1em; border-bottom: 1px solid rgba(var(--tint-a), 0.35); break-after: avoid; }
.toc-group.toc-end { border-bottom: 0; }
.toc-group.toc-end a { font-family: inherit; }
.toc li:not(.toc-group) { padding-left: 0.8em; }

/* a page */
.page { break-before: page; }
.page.solo { break-before: auto; }
.group-open { margin: 0 0 1.1em; }
.group-title { font-size: 26pt; color: var(--accent); margin: 0; }
.page-title { font-size: 24pt; color: var(--deep); margin: 0; }
.page-head { margin-bottom: 0.9em; }
.details { margin: 0; font-size: 8.8pt; letter-spacing: 0.05em; text-transform: uppercase; color: var(--muted); }
.draft { margin: 0.7em 0 0; padding: 0.45em 0.8em; font-size: 9pt; color: #8a3a28; border: 1px dashed #c8604a; background: rgba(200, 96, 74, 0.07); border-radius: 3px; }
.body > :first-child { margin-top: 0; }
.body h2.sec, .body h3.sec, .body h4.sec, .body h5.sec, .body h6.sec { margin: 1.3em 0 0.35em; }
.sec.lv1 { font-size: 17pt; color: var(--deep); }
.sec.lv2 { font-size: 14.5pt; color: var(--deep); border-bottom: 1px solid rgba(var(--tint-a), 0.3); padding-bottom: 0.1em; }
.sec.lv3 { font-size: 12.5pt; color: var(--accent); }
.sec.lv4 { font-size: 11pt; color: var(--accent); }
.sec.lv5, .sec.lv6 { font-size: 10pt; color: var(--muted); letter-spacing: 0.06em; }
p { margin: 0.55em 0; orphans: 3; widows: 3; }
ul, ol { margin: 0.5em 0; padding-left: 1.5em; }
li { margin: 0.18em 0; }
li > p { margin: 0.2em 0; }
hr { border: 0; border-top: 1px solid rgba(var(--tint-a), 0.3); margin: 1.2em 0; }
blockquote { margin: 0.8em 0; padding: 0.1em 0.9em; border-left: 3px solid rgba(var(--tint-b), 0.55); color: var(--muted); font-style: italic; }
mark { background: rgba(224, 168, 70, 0.4); color: inherit; padding: 0 0.1em; }
code { font-family: Consolas, "Courier New", monospace; font-size: 0.9em; background: rgba(var(--tint-a), 0.08); padding: 0.05em 0.3em; border-radius: 3px; }
pre { font-family: Consolas, "Courier New", monospace; font-size: 8.8pt; background: rgba(var(--tint-a), 0.06); border: 1px solid rgba(var(--tint-a), 0.2); border-radius: 4px; padding: 0.6em 0.8em; white-space: pre-wrap; break-inside: avoid; }
pre code { background: none; padding: 0; }
img, svg { max-width: 100%; height: auto; }
img, svg, figure { break-inside: avoid; }
table { border-collapse: collapse; width: 100%; margin: 0.8em 0; font-size: 9.6pt; }
th, td { border: 1px solid rgba(var(--tint-a), 0.3); padding: 0.3em 0.55em; text-align: left; vertical-align: top; }
th { background: rgba(var(--tint-a), 0.1); font-weight: 600; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
.box { font-size: 1.05em; margin-right: 0.3em; }
ul.contains-task-list, ul.task-list { list-style: none; padding-left: 0.4em; }

/* callouts */
.callout { --c: 150, 125, 100; margin: 0.9em 0; padding: 0.55em 0.9em; border-left: 3px solid rgb(var(--c)); background: rgba(var(--c), 0.09); border-radius: 0 4px 4px 0; break-inside: avoid; }
.callout-title { font-weight: 600; font-size: 8.8pt; letter-spacing: 0.08em; text-transform: uppercase; color: rgb(var(--c)); filter: brightness(0.78); margin-bottom: 0.2em; }
.callout-content > :first-child { margin-top: 0; }
.callout-content > :last-child { margin-bottom: 0; }
.callout[data-callout="summary"], .callout[data-callout="abstract"], .callout[data-callout="tldr"] { --c: 154, 90, 36; background: rgba(154, 90, 36, 0.08); font-size: 11pt; }
.callout[data-callout="note"], .callout[data-callout="info"] { --c: 70, 120, 170; }
.callout[data-callout="tip"], .callout[data-callout="hint"], .callout[data-callout="important"], .callout[data-callout="example"] { --c: 47, 125, 112; }
.callout[data-callout="success"], .callout[data-callout="check"], .callout[data-callout="done"] { --c: 70, 140, 80; }
.callout[data-callout="question"], .callout[data-callout="help"], .callout[data-callout="faq"], .callout[data-callout="todo"], .callout[data-callout="caution"] { --c: 200, 140, 40; }
.callout[data-callout="warning"], .callout[data-callout="attention"], .callout[data-callout="danger"], .callout[data-callout="failure"], .callout[data-callout="fail"], .callout[data-callout="missing"], .callout[data-callout="bug"], .callout[data-callout="error"] { --c: 200, 96, 74; }
.callout[data-callout="quote"], .callout[data-callout="cite"] { --c: 120, 120, 130; }
.callout[data-callout="drawing"], .callout[data-callout="recreate"] { --c: 106, 82, 184; }

/* the Tinmind's handwriting marks */
.margin-note { margin-left: 1.1em; padding: 0.05em 0 0.05em 0.8em; border-left: 2px solid rgba(var(--tint-a), 0.45); font-size: 9.6pt; color: var(--muted); font-style: italic; }
.margin-note::before { content: "Margin"; display: block; font-style: normal; font-size: 7.5pt; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent); }
li.margin-note { margin-left: 0; padding-left: 0.4em; border-left: 0; }
li.margin-note::before { display: inline; margin-right: 0.5em; }
.unsure { border-bottom: 1px dotted var(--accent); background: rgba(var(--tint-a), 0.07); }
.unreadable { color: var(--muted); font-style: italic; }

/* the sources list */
.sources { break-before: page; }
.solo-doc .sources { break-before: auto; margin-top: 2em; }
.sources-title { font-size: 18pt; color: var(--accent); margin: 0; }
.sources .legend { font-size: 8.6pt; color: var(--muted); margin: 0 0 0.6em; }
ol.src { padding-left: 1.7em; margin: 0.4em 0; }
ol.src li { margin: 0.3em 0; padding-left: 0.2em; break-inside: avoid; }
ol.src .rating { display: inline-block; margin-left: 0.4em; padding: 0 0.45em; font-size: 8pt; letter-spacing: 0.05em; color: var(--deep); border: 1px solid rgba(var(--tint-a), 0.45); border-radius: 8px; white-space: nowrap; }
ol.src .cited { display: block; font-size: 8.6pt; color: var(--muted); }
.pgmark { font: 1px/0 Arial, sans-serif; letter-spacing: 0; color: #fff; user-select: none; }
`;
}

/** The text above and below each page of a PDF; Chrome fills in the page numbers. */
function exportHeaderFooter(m) {
  const kindName = m.kind === "tin" ? "The Tinmind" : "The Coppermind";
  const base = `font-family:'Segoe UI',Arial,sans-serif;font-size:7.5pt;color:#8a7d6f;width:100%;box-sizing:border-box;padding:0 0.9in;display:flex;justify-content:space-between;-webkit-print-color-adjust:exact;`;
  return {
    header: `<div style="${base}"><span>${kindName}</span><span>${escapeHtml(m.title)}</span></div>`,
    footer: `<div style="${base}"><span>Exported ${escapeHtml(m.date)}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  };
}

/**
 * The whole document as one web page. m: { kind, title, subtitle, report, groups: [{ title, pages: [{ id, title, html, details }] }], cites, o, size, date, forPdf, tocPages }.
 * A single page has no title block or contents: its title is the first thing on it.
 */
function exportDocument(m) {
  const kindName = m.kind === "tin" ? "The Tinmind" : "The Coppermind";
  const count = m.groups.reduce((n, g) => n + g.pages.length, 0);
  m.sourcesHtml = m.o.sources ? exportSourcesHtml(m.cites, m.o, m.report) : "";
  let head = "";
  if (m.report) {
    head = `<header class="doc-title"><div class="eyebrow">${kindName}</div><h1 class="sec doc-h">${escapeHtml(m.title)}</h1>${m.subtitle ? `<p class="sub">${escapeHtml(m.subtitle)}</p>` : ""}<div class="rule wide"></div><p class="meta">${count} pages · ${escapeHtml(m.date)}</p></header>`;
    if (m.o.toc) head += exportTocHtml(m);
  }
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${escapeHtml(m.title)}</title>
<style>${exportCss(m.kind, m.forPdf, m.size)}</style></head>
<body class="${m.report ? "report" : "solo-doc"}">
${head}
${exportPagesHtml(m)}
${m.sourcesHtml}
</body></html>`;
}

/* ---------- the dialogs ---------- */

class ExportPagePicker extends FuzzySuggestModal {
  constructor(app, files, onChoose) { super(app); this.files = files; this.onChoose = onChoose; this.setPlaceholder("Add a page to the export"); }
  getItems() { return this.files; }
  getItemText(f) { return f.path.replace(/\.md$/i, ""); }
  onChooseItem(f) { this.onChoose(f); }
}

class ExportFolderPicker extends FuzzySuggestModal {
  constructor(app, folders, onChoose) { super(app); this.folders = folders; this.onChoose = onChoose; this.setPlaceholder("Add every page in a folder"); }
  getItems() { return this.folders; }
  getItemText(f) { return f.path; }
  onChooseItem(f) { this.onChoose(f); }
}

/** The Export dialog: the pages in the order they will print, how to group them, what to include, and the format. One page makes a single page; more make a report. */
class ExportModal extends Modal {
  constructor(app, plugin, files, opts) {
    super(app);
    this.plugin = plugin;
    this.items = files.slice();
    this.from = (opts && opts.from) || null;
    this.title0 = (opts && opts.title) || "";
    this.reportTitle = this.title0;
    this.subtitle = "";
    this.o = Object.assign({}, EXPORT_DEFAULTS, plugin.settings.exportOpts || {});
  }

  onOpen() {
    this.modalEl.addClass("cm-export-modal");
    confirmOnCtrlEnter(this, { disabled: false, click: () => this.go() });
    this.draw();
  }

  defaultTitle() {
    if (this.title0) return this.title0;
    return this.items.length && this.items.every((f) => exportIsTin(f.path)) ? "Tinmind notes" : "Coppermind report";
  }

  draw() {
    const el = this.contentEl;
    el.empty();
    const n = this.items.length;
    const report = n > 1;
    el.createEl("h2", { text: report ? "Export as a report" : "Export this page" });
    el.createDiv({ cls: "cm-sub", text: report ? "The pages print in the order listed, with a contents list and one combined Sources list." : "Add more pages to make a report with a contents list and one combined Sources list." });

    if (report) {
      new Setting(el).setName("Title").addText((t) => { t.setPlaceholder(this.defaultTitle()).setValue(this.reportTitle).onChange((v) => { this.reportTitle = v; }); });
      new Setting(el).setName("Subtitle").setDesc("Optional.").addText((t) => { t.setValue(this.subtitle).onChange((v) => { this.subtitle = v; }); });
    }

    const list = el.createDiv({ cls: "cm-ex-list" });
    if (!n) list.createDiv({ cls: "cm-sub", text: "No pages yet. Add one below." });
    this.items.forEach((f, i) => {
      const row = list.createDiv({ cls: "cm-ex-row" });
      row.createSpan({ cls: "cm-ex-num", text: String(i + 1) });
      const name = row.createDiv({ cls: "cm-ex-name" });
      name.createSpan({ text: f.basename });
      name.createSpan({ cls: "cm-ex-path", text: f.parent && f.parent.path ? f.parent.path : "" });
      const btn = (icon, label, fn, off) => {
        const b = row.createEl("button", { cls: "clickable-icon cm-ex-btn", attr: { "aria-label": label } });
        setIcon(b, icon);
        if (off) b.disabled = true; else b.addEventListener("click", fn);
      };
      btn("arrow-up", "Move up", () => { this.items.splice(i - 1, 0, this.items.splice(i, 1)[0]); this.draw(); }, i === 0);
      btn("arrow-down", "Move down", () => { this.items.splice(i + 1, 0, this.items.splice(i, 1)[0]); this.draw(); }, i === n - 1);
      btn("x", "Take out", () => { this.items.splice(i, 1); this.draw(); });
    });

    const add = el.createDiv({ cls: "cm-ex-add" });
    const addBtn = (text, fn) => { const b = add.createEl("button", { text }); b.addEventListener("click", fn); return b; };
    addBtn("Add a page…", () => this.pickPage());
    addBtn("Add a folder…", () => this.pickFolder());
    if (this.from) {
      const linked = this.linkedFrom();
      if (linked.length) addBtn(`Add the ${linked.length} page${linked.length === 1 ? "" : "s"} it links to`, () => { linked.forEach((f) => this.addFile(f)); this.draw(); });
    }

    const opt = el.createDiv({ cls: "cm-ex-opts" });
    const toggle = (key, name, desc, off) => new Setting(opt).setName(name).setDesc(desc || "").addToggle((t) => { t.setValue(!!this.o[key]).setDisabled(!!off).onChange((v) => { this.o[key] = v; }); });
    if (report) {
      new Setting(opt).setName("Group the pages").addDropdown((d) => { Object.entries(EXPORT_GROUPS).forEach(([k, v]) => d.addOption(k, v)); d.setValue(this.o.group).onChange((v) => { this.o.group = v; }); });
      toggle("toc", "Contents list", "Page titles with their page numbers, grouped as above.");
    }
    toggle("sources", "Sources list", report ? "One list for every page, numbered in the order the sources are first cited." : "The page's footnotes, numbered, at the end.");
    toggle("ratings", "Show source ratings", "Reliability and credibility (such as B-2) beside each source card's citation.");
    toggle("drafts", "Mark drafts", "A visible note on any page that isn't verified.");
    toggle("flags", "Keep review flags", "Accuracy checks, gaps, questions and unsourced-background warnings.");
    if (this.items.some((f) => exportIsTin(f.path))) {
      new Setting(opt).setName("Unsure handwriting").setDesc("Words marked [?like this?] in a transcription.").addDropdown((d) => { d.addOption("mark", "Mark them"); d.addOption("plain", "Show as plain words"); d.setValue(this.o.unsure).onChange((v) => { this.o.unsure = v; }); });
    }
    new Setting(opt).setName("Format").addDropdown((d) => { d.addOption("pdf", "PDF"); d.addOption("html", "Web page (one file)"); d.setValue(this.o.format).onChange((v) => { this.o.format = v; }); })
      .addDropdown((d) => { d.addOption("letter", "Letter"); d.addOption("a4", "A4"); d.setValue(this.o.size).onChange((v) => { this.o.size = v; }); });
    toggle("open", "Open it when it's done");

    const foot = el.createDiv({ cls: "cm-ex-foot" });
    const cancel = foot.createEl("button", { text: "Cancel" });
    cancel.addEventListener("click", () => this.close());
    const go = foot.createEl("button", { cls: "mod-cta", text: "Export…" });
    go.disabled = !n;
    go.addEventListener("click", () => this.go());
  }

  linkedFrom() {
    const links = (this.app.metadataCache.resolvedLinks[this.from.path]) || {};
    const have = new Set(this.items.map((f) => f.path));
    return Object.keys(links).filter((p) => exportable(p) && !have.has(p)).map((p) => this.app.vault.getAbstractFileByPath(p)).filter((f) => f instanceof TFile).sort((a, b) => (a.path < b.path ? -1 : 1));
  }

  addFile(f) { if (f && !this.items.some((x) => x.path === f.path)) this.items.push(f); }

  pickPage() {
    const have = new Set(this.items.map((f) => f.path));
    const files = this.app.vault.getMarkdownFiles().filter((f) => exportable(f.path) && !have.has(f.path)).sort((a, b) => (a.path < b.path ? -1 : 1));
    new ExportPagePicker(this.app, files, (f) => { this.addFile(f); this.draw(); }).open();
  }

  pickFolder() {
    const files = this.app.vault.getMarkdownFiles().filter((f) => exportable(f.path));
    const folders = new Map();
    files.forEach((f) => { let p = f.parent; while (p && p.path && p.path !== "/") { folders.set(p.path, p); p = p.parent; } });
    const list = [...folders.values()].filter((f) => /^(Wiki|Perspectives|Sources|The Tinmind)/.test(f.path)).sort((a, b) => (a.path < b.path ? -1 : 1));
    new ExportFolderPicker(this.app, list, (folder) => {
      exportFolderPages(this.app, folder).forEach((f) => this.addFile(f));
      if (!this.title0 && !this.reportTitle) this.reportTitle = folder.name;
      this.draw();
    }).open();
  }

  go() {
    if (!this.items.length) return;
    const report = this.items.length > 1;
    const title = report ? (this.reportTitle || this.defaultTitle()).trim() : this.items[0].basename;
    this.plugin.settings.exportOpts = Object.assign({}, this.o);
    this.plugin.persist();
    this.close();
    this.plugin.runExport({ files: this.items.slice(), title, subtitle: report ? this.subtitle.trim() : "", o: Object.assign({}, this.o) });
  }
}

/** Every page the export can take in a folder and its subfolders, in path order. */
function exportFolderPages(app, folder) {
  const prefix = folder.path.replace(/\/$/, "") + "/";
  return app.vault.getMarkdownFiles().filter((f) => f.path.startsWith(prefix) && exportable(f.path)).sort((a, b) => (a.path < b.path ? -1 : 1));
}

