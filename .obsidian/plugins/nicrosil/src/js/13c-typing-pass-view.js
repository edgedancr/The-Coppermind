/* ---------- The typing pass tab (4.12.0) ---------- */
/*
 * The typing pass (SCHEMA - Writing Pages, The typing pass) goes back over existing pages one atlas topic at a time and gives their
 * links the right types. Nicrosil asks the health-check script for the candidates (`--untyped --json`), so the tab, the script and
 * the atlas agree on what is in each topic. I pick a topic and press Run: Claude Code judges one batch read-only (it has no tools that
 * write) and answers with a decision for each candidate. Nicrosil, not Claude, writes the links: stated ones at once, inferred links and
 * new connections only when I approve them, at most 3 new connections per page in a batch. A verified page that changes through a stated
 * link goes back to draft with one `changes_since_verified` line for the batch; a link I approve counts as my verification, so it leaves a
 * verified page verified. Under the decisions, the before-and-after screen shows each changed page's
 * typed links. Finish logs the batch (operation `typing`). Desktop only.
 */
const TYPING_VIEW_TYPE = "nicrosil-typing";
const TYPING_SCRIPT = "Tools/health-check/coppermind_check.py";
const TYPING_BATCH = 35;
const TYPING_NEW_CAP = 3; // new connections per page per batch (SCHEMA - Writing Pages, The typing pass)
const TYPING_KINDS = { related: "retype", existing: "check", untyped: "untyped", new: "new" }; // the script's kinds → the jobs Claude sees
const TYPING_KIND_ORDER = ["related", "existing", "untyped", "new"];
const TYPING_JOB_LABEL = { related: "`related` to retype", existing: "older typed link to check", untyped: "linked, no typed link", new: "two steps away" };
const TYPING_DENY = ["Read(./Ingestion/Raw/**)", "Read(./The Tinmind/**)", "Read(./Perspectives/**)", "Read(./.obsidian/**)", "Read(./.git/**)"];

/** A candidate's id, the same every time the script lists it, so a judged candidate isn't sent again. */
function typingId(c) {
  return c.kind === "related" || c.kind === "existing" ? `${c.kind}|${c.from}|${c.type}|${c.to}` : `${c.kind}|${c.a}|${c.b}`;
}

/** The script's JSON rows, per topic: { topics: [{ name, counts: {related, existing, untyped, new}, items }], typed, related }. */
function typingTopics(rows) {
  const by = new Map();
  let typed = 0, related = 0;
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!TYPING_KINDS[r.kind]) continue;
    const c = Object.assign({}, r, { id: typingId(r) });
    if (!by.has(r.topic)) by.set(r.topic, { name: r.topic, counts: { related: 0, existing: 0, untyped: 0, new: 0 }, items: [] });
    const t = by.get(r.topic);
    t.counts[r.kind]++;
    t.items.push(c);
    if (r.kind === "related" || r.kind === "existing") typed++;
    if (r.kind === "related") related++;
  }
  return { topics: [...by.values()], typed, related };
}

/** The next batch in a topic: candidates not judged yet, `related` first, then older links, untyped pairs, and new connections last. */
function typingBatch(topic, done, size) {
  const skip = new Set(done || []);
  const left = topic.items.filter((c) => !skip.has(c.id));
  left.sort((x, y) => TYPING_KIND_ORDER.indexOf(x.kind) - TYPING_KIND_ORDER.indexOf(y.kind));
  return left.slice(0, Math.max(1, size || TYPING_BATCH));
}

/** What Claude is sent for one candidate: short keys, the evidence sentences, nothing it can't check in the pages. */
function typingCandidateLine(c) {
  const o = { id: c.id, job: TYPING_KINDS[c.kind] };
  if (c.from) Object.assign(o, { from: c.from, type: c.type, to: c.to });
  else Object.assign(o, { pages: [c.a, c.b] });
  if (c.hint && c.kind !== "related") o.hint = c.hint;
  if (c.via) o.both_link_to = c.via;
  if (c.see_only) o.see_also_only = true;
  if (c.evidence && c.evidence.length) o.evidence = c.evidence.map((e) => (e.sentence ? `${e.page} (line ${e.line}${e.where === "text" ? "" : ", " + e.where}): ${e.sentence}` : `${e.page}: only in ${e.where}`));
  return JSON.stringify(o);
}

function buildTypingPrompt({ topic, n, batch }) {
  return [
    "This is a typing pass from Nicrosil's Typing pass tab. Harrison picked the topic and pressed Run.",
    "",
    "First read `_AGENTS.md`, then the Typed links section of `SCHEMAS/SCHEMA - Writing Pages.md` (Relationship types, Linking rules, The typing pass), and judge by those rules.",
    "",
    `Topic: ${topic}. Batch ${n}: ${batch.length} candidates, one JSON object per line below. The pages are in Wiki/; find one by name with Glob (\`Wiki/**/<name>.md\`) and read what you need: the summary callout, the lines the evidence names, and anything else that bears on the relation. Never read Ingestion/Raw, The Tinmind, or Perspectives.`,
    "",
    "You only judge. You have no tools that write, and you change no file: Nicrosil writes the links you decide on, and adds the change notes and the log entry.",
    "",
    "For each candidate, by its job:",
    "- `retype`: an existing `related` link. Give the type that fits, trying the table in order; keep `related` only when none fits, and then say which type came closest and why it doesn't fit.",
    "- `check`: an older typed link. Keep it, or retype it if a 13.0 type fits better (`threatens`, `requires`, `summarizes`); the `hint` says why it was flagged.",
    "- `untyped`: two pages linked with no typed link. Add one if a type fits; otherwise none. A link that only means see also stays plain (rule 3); `see_also_only` marks pairs linked only by Used in / See / Compare lines.",
    "- `new`: pages never linked, both linked with the pages in `both_link_to`. Add a link only when both pages say enough to show the relation without outside knowledge; otherwise none. At most 3 new links on any one page.",
    "",
    "Every link you add or retype: put it on the page the sentence starts with (rule 1), which may mean moving a retyped link to the other page; mark it `stated` (a page says the relation in so many words) or `inferred` (it follows from what the two pages say, rule 9; never from outside knowledge); and quote, word for word from one of the two pages, the sentence it rests on.",
    "",
    "Candidates:",
    ...batch.map(typingCandidateLine),
    "",
    "Reply with a short note in Markdown (a few lines: what you saw, anything Harrison should look at; no `# Title` line), then this block and nothing after it (valid JSON, one decision per candidate, every id copied exactly):",
    "```nicrosil-typing",
    '{"decisions": [{"id": "the candidate id", "action": "retype|keep|add|none", "from": "Page the link goes on", "type": "part_of", "to": "Target page", "basis": "stated|inferred", "sentence": "The exact sentence, from one of the two pages", "why": "One line. For related: the closest type and why it does not fit"}], "summary": "One line on the batch"}',
    "```",
    "For `keep` and `none`, leave from, type, to, basis and sentence empty and give the reason in `why`.",
  ].join("\n");
}

/** The decisions block from Claude's reply: { note, decisions, summary, ok }. */
function parseTypingReply(text) {
  const s = String(text || "");
  const m = /```nicrosil-typing\s*\n([\s\S]*?)\n```/.exec(s);
  const note = (m ? s.slice(0, m.index) : s).trim();
  if (!m) return { note, decisions: [], summary: "", ok: false };
  try {
    const j = JSON.parse(m[1]);
    const str = (v) => (v == null ? "" : String(v).trim());
    const decisions = (Array.isArray(j.decisions) ? j.decisions : []).map((d) => ({
      id: str(d && d.id), action: str(d && d.action).toLowerCase(), from: bareLink(str(d && d.from)), type: str(d && d.type).toLowerCase(),
      to: bareLink(str(d && d.to)), basis: str(d && d.basis).toLowerCase() === "stated" ? "stated" : "inferred", sentence: str(d && d.sentence), why: str(d && d.why),
    })).filter((d) => d.id);
    return { note, decisions, summary: str(j.summary), ok: true };
  } catch (e) {
    return { note, decisions: [], summary: "", ok: false };
  }
}

/**
 * What Nicrosil does with each decision: "write" (now), "propose" (waits for me), "keep" (no change), "none", or "drop" (with the reason:
 * an unknown id or type, a page outside the pair, or past the cap on new connections). Retyping keeps the old link's place in `old`.
 */
function planTyping(batch, decisions, cap = TYPING_NEW_CAP) {
  const byId = new Map(batch.map((c) => [c.id, c]));
  const newOn = new Map();
  const seen = new Set();
  const out = [];
  for (const d of decisions) {
    const c = byId.get(d.id);
    if (!c) { out.push({ d, c: null, act: "drop", note: "no candidate with this id in the batch" }); continue; }
    if (seen.has(d.id)) { out.push({ d, c, act: "drop", note: "a second decision for the same candidate" }); continue; }
    seen.add(d.id);
    if (d.action === "keep" || d.action === "none") { out.push({ d, c, act: d.action }); continue; }
    const pair = c.from ? [c.from, c.to] : [c.a, c.b];
    const lower = pair.map((p) => p.toLowerCase());
    if (!REL_TYPES[d.type]) { out.push({ d, c, act: "drop", note: `"${d.type}" isn't a typed-link type` }); continue; }
    if (!lower.includes(d.from.toLowerCase()) || !lower.includes(d.to.toLowerCase()) || d.from.toLowerCase() === d.to.toLowerCase()) { out.push({ d, c, act: "drop", note: "the link must join the candidate's two pages" }); continue; }
    if (c.from && d.type === c.type && d.from.toLowerCase() === c.from.toLowerCase()) { out.push({ d, c, act: "keep" }); continue; }
    if (!d.sentence) { out.push({ d, c, act: "drop", note: "no sentence quoted" }); continue; }
    const isNew = c.kind === "new";
    if (isNew) {
      const k = d.from.toLowerCase();
      const n = (newOn.get(k) || 0) + 1;
      if (n > cap) { out.push({ d, c, act: "drop", note: `past the cap of ${cap} new connections on ${d.from} in a batch` }); continue; }
      newOn.set(k, n);
    }
    const old = c.from ? { from: c.from, type: c.type, to: c.to } : null;
    out.push({ d, c, isNew, old, act: !isNew && d.basis === "stated" ? "write" : "propose" });
  }
  for (const c of batch) if (!seen.has(c.id)) out.push({ d: { id: c.id, action: "", why: "" }, c, act: "drop", note: "Claude gave no decision for it" });
  return out;
}

/** One change in a page's note: "added part_of → X", or "retyped related → part_of → X". */
function typingSegment(p) {
  return p.old ? `retyped ${p.old.type} → ${p.d.type} → ${p.d.to}${p.old.from.toLowerCase() !== p.d.from.toLowerCase() ? ` (moved from ${p.old.from})` : ""}` : `added typed link ${p.d.type} → ${p.d.to}`;
}

/** The note's tag for one batch, so a page gets one line per batch: "(typing pass, IC Structure & Law, batch 2, inferred)". */
function typingTag(topic, n) { return `(typing pass, ${topic}, batch ${n})`; }

/** Adds a segment to the batch's line in `changes_since_verified`, or starts the line. Returns the new list. */
function addTypingNote(lines, date, tag, seg) {
  const list = changeLines(lines);
  const i = list.findIndex((l) => l.startsWith(date + ":") && l.endsWith(tag));
  if (i < 0) return [...list, `${date}: ${seg} ${tag}`];
  const body = list[i].slice(date.length + 1, list[i].length - tag.length).trim();
  const parts = body ? body.split("; ") : [];
  if (!parts.includes(seg)) parts.push(seg);
  list[i] = `${date}: ${parts.join("; ")} ${tag}`;
  return list;
}

/** Takes a segment out of the batch's line again (Remove); the line goes when it is empty. */
function dropTypingNote(lines, tag, seg) {
  const list = changeLines(lines);
  return list.map((l) => {
    if (!l.endsWith(tag)) return l;
    const m = /^(\d{4}-\d{2}-\d{2}): (.*) \(typing pass, .*\)$/.exec(l);
    if (!m) return l;
    const parts = m[2].split("; ").filter((x) => x !== seg);
    return parts.length ? `${m[1]}: ${parts.join("; ")} ${tag}` : null;
  }).filter(Boolean);
}

/** A page's typed links as "type → Target" lines, and its status, from its properties (before or after a change). */
function typedSnap(fm) {
  const links = [];
  for (const k of Object.keys(REL_TYPES)) {
    const v = fm[k];
    if (v === undefined || v === null || v === "") continue;
    [].concat(v).flat(3).forEach((x) => { const n = bareLink(String(x)); if (n) links.push(`${k} → ${n}`); });
  }
  return { status: String(fm.status || ""), links };
}

function typingLogEntry({ date, topic, n, size, written, proposed, pages, reset, model, summary }) {
  return [`### [${date}] typing | ${oneLine(topic)}, batch ${n}`, "",
    `- **Think:** Typing pass over ${oneLine(topic)}, batch ${n} (${size} candidates), by SCHEMA - Writing Pages (The typing pass); judged by ${model}.`,
    `- **Calculate:** Wrote ${written} stated link${written === 1 ? "" : "s"} on ${pages} page${pages === 1 ? "" : "s"} (${reset} verified → draft); proposed ${proposed} inferred or new.${summary ? " " + oneLine(summary) : ""}`,
    "- **Verify:**", "  - Pending: Harrison's review of the batch"].join("\n");
}

/** Finish: what I approved, and what I removed or didn't approve, as the Verify lines of a second entry. */
function typingReviewLogEntry({ date, topic, n, approved, rejected, open }) {
  const out = [`### [${date}] typing | ${oneLine(topic)}, batch ${n} reviewed`, "", "- **Verify:**"];
  out.push(`  - Approved: ${approved.length ? approved.map((l) => `[[${l.from}]] → ${l.type} → [[${l.to}]]`).join(", ") : "none of the proposed links"}`);
  rejected.forEach((l) => out.push(`  - Links rejected: [[${l.from}]] → ${l.type} → [[${l.to}]] — ${oneLine(l.reason)}`));
  if (open) out.push(`  - Left undecided: ${open} proposed link${open === 1 ? "" : "s"} (not written)`);
  return out.join("\n");
}

/** One batch of the typing pass, and the screen that picks a topic. Built on Query mode's runner, with no tools that write. */
class TypingView extends QueryView {
  constructor(leaf, plugin) {
    super(leaf, plugin);
    this.data = null;       // typingTopics() of the script's last run
    this.topic = null;      // the chosen topic's name
    this.batch = null;      // the candidates sent
    this.plan = null;       // planTyping() of the reply, with each item's state
    this.before = new Map(); // page path → typedSnap() before this batch first changed it
    this.after = new Map();  // page path → typedSnap() now
    this.loading = false;
    this.finished = false;
  }
  getViewType() { return TYPING_VIEW_TYPE; }
  getDisplayText() { return this.batch ? `Typing · ${this.topic}`.slice(0, 60) : "Typing pass"; }
  getIcon() { return "link-2"; }

  async onOpen() {
    await super.onOpen();
    this.wrap.empty();
    listenUsage(this, () => redrawUsage(this));
    this.load();
  }

  async onClose() { this.stop(); }

  /** Asks the script for the candidates, then draws the topic picker. */
  async load() {
    this.loading = true;
    if (!this.batch) this.drawPicker();
    const r = await this.plugin.typingCandidates();
    this.loading = false;
    if (!r.ok) { this.loadError = r.error; this.data = null; } else { this.loadError = ""; this.data = typingTopics(r.rows); }
    if (!this.batch) this.drawPicker();
    return this.data;
  }

  /** The candidates to skip in a topic: the ones already judged there, and every link the pass has written (it would come back as an "older link to check"). */
  doneFor(topic) { const st = this.plugin.settings; return [...(((st.typingDone || {})[topic]) || []), ...(st.typingWritten || [])]; }
  /** Notes that a link the pass wrote is already judged, so the script's next run doesn't offer it again as an older typed link. */
  markWritten(p) {
    if (!p.c || !p.d) return;
    const pair = p.c.from ? [p.c.from, p.c.to] : [p.c.a, p.c.b];
    const name = (n) => pair.find((x) => x.toLowerCase() === String(n).toLowerCase()) || n;
    const id = `existing|${name(p.d.from)}|${p.d.type}|${name(p.d.to)}`;
    const st = this.plugin.settings;
    st.typingWritten = [...new Set([...(st.typingWritten || []), id])];
  }

  drawPicker() {
    const w = this.wrap;
    w.empty();
    // the picker wears Triage's look; a batch and its results wear the ingest tab's (Query mode's)
    this.contentEl.addClass("cm-tri-view");
    this.contentEl.removeClass("cm-query-view");
    w.removeClass("cm-query");
    const st = this.plugin.settings;
    const top = w.createDiv({ cls: "cm-tri" });
    const head = top.createDiv({ cls: "cm-tri-head" });
    const left = head.createDiv();
    left.createEl("h1", { cls: "cm-tri-title cm-gradient-style", text: "Typing pass" });
    const watch = left.createDiv({ cls: "cm-tri-watch" });
    watch.createSpan({ cls: "cm-tri-pulse" });
    watch.createSpan({ text: "One atlas topic at a time · Claude judges, Nicrosil writes, you review" });
    if (this.loading && !this.data) { top.createDiv({ cls: "cm-tri-empty", text: "Asking the health-check script for the candidates…" }); return; }
    if (!this.data) {
      top.createDiv({ cls: "cm-query-error", text: `Couldn't get the candidates: ${this.loadError || "no reply from the script"}` });
      const again = top.createEl("button", { cls: "cm-query-cancel", text: "Try again" });
      again.addEventListener("click", () => this.load());
      return;
    }
    const d = this.data;
    const stats = head.createDiv({ cls: "cm-tri-stats" });
    const stat = (n, label, cls) => { const s = stats.createDiv({ cls: "cm-tri-stat" }); s.createDiv({ cls: "cm-tri-num " + (cls || "cm-gradient-style"), text: String(n) }); s.createDiv({ cls: "cm-tri-statlabel", text: label }); };
    stat(d.typed, "Typed links");
    stat(d.typed ? `${Math.round((d.related / d.typed) * 100)}%` : "0%", "related", "is-amber");
    stat(d.topics.reduce((s, t) => s + t.counts.untyped, 0), "Untyped pairs");

    const body = top.createDiv({ cls: "cm-tri-body" });
    const main = body.createDiv({ cls: "cm-tri-main" });
    const leftOf = (t) => { const done = new Set(this.doneFor(t.name)); return t.items.filter((c) => !done.has(c.id)).length; };
    const tests = { all: () => true, left: (t) => leftOf(t) > 0, done: (t) => leftOf(t) === 0 };
    this.filter = this.filter || "all";
    const bar = main.createDiv({ cls: "cm-tri-bar" });
    const tabs = bar.createDiv({ cls: "cm-tri-tabs" });
    [["all", "All topics"], ["left", "Left to do"], ["done", "All judged"]].forEach(([k, label]) => {
      const b = tabs.createEl("button", { cls: "cm-tri-tab" + (this.filter === k ? " is-on" : "") });
      b.setAttr("aria-pressed", this.filter === k ? "true" : "false");
      b.createSpan({ text: label });
      b.createSpan({ cls: "cm-tri-tabn", text: String(d.topics.filter(tests[k]).length) });
      b.addEventListener("click", () => { this.filter = k; this.drawPicker(); });
    });
    const acts = bar.createDiv({ cls: "cm-tri-acts" });
    const refresh = acts.createEl("button", { cls: "cm-tri-link", text: "Ask the script again" });
    refresh.addEventListener("click", () => this.load());
    const list = main.createDiv({ cls: "cm-tri-list" });
    const shown = d.topics.filter(tests[this.filter] || tests.all);
    if (!shown.length) list.createDiv({ cls: "cm-tri-empty", text: "No topics match this filter." });
    if (!this.topic && d.topics.length) this.topic = st.typingTopic && d.topics.some((t) => t.name === st.typingTopic) ? st.typingTopic : d.topics[0].name;
    shown.forEach((t) => {
      const on = t.name === this.topic;
      const left = leftOf(t);
      const row = list.createEl("button", { cls: "cm-tri-row" + (on ? " is-on" : "") });
      row.setAttr("aria-pressed", on ? "true" : "false");
      row.createSpan({ cls: "cm-tri-box" });
      const txt = row.createSpan({ cls: "cm-tri-text" });
      txt.createSpan({ cls: "cm-tri-name", text: t.name });
      txt.createSpan({ cls: "cm-tri-meta", text: `${t.counts.related} related · ${t.counts.existing} to check · ${t.counts.untyped} untyped · ${t.counts.new} two steps away` });
      row.createSpan({ cls: "cm-tri-chip " + (left ? "is-ready" : "is-insources"), text: left ? `${left} left` : "All judged" });
      row.addEventListener("click", async () => { this.topic = t.name; st.typingTopic = t.name; await this.plugin.persist(); this.drawPicker(); });
    });

    const side = body.createDiv({ cls: "cm-tri-side" });
    side.createEl("h2", { cls: "cm-tri-qtitle cm-gradient-style", text: this.topic || "No topic" });
    const t = d.topics.find((x) => x.name === this.topic);
    const size = Number(st.typingBatch) || TYPING_BATCH;
    const next = t ? typingBatch(t, this.doneFor(t.name), size) : [];
    const doneN = t ? (((st.typingDone || {})[t.name]) || []).length : 0;
    if (t) {
      const q = side.createDiv({ cls: "cm-tri-queue" });
      TYPING_KIND_ORDER.forEach((k, i) => {
        const r = q.createDiv({ cls: "cm-tri-qrow" });
        r.createSpan({ cls: "cm-tri-qn", text: String(i + 1) });
        const tx = r.createSpan({ cls: "cm-tri-qtext" });
        tx.createSpan({ cls: "cm-tri-qname", text: `${next.filter((c) => c.kind === k).length} in this batch` });
        tx.createSpan({ cls: "cm-tri-meta", text: `${TYPING_JOB_LABEL[k].replace(/`/g, "")} · ${t.counts[k]} in the topic` });
      });
    }
    side.createDiv({ cls: "cm-tri-hint", text: t ? `${doneN} judged so far. The next batch has ${next.length}: ${TYPING_KIND_ORDER.map((k) => [k, next.filter((c) => c.kind === k).length]).filter(([, n]) => n).map(([k, n]) => `${n} ${TYPING_JOB_LABEL[k]}`).join(", ") || "nothing left"}.` : "Pick a topic on the left." });
    const model = st.typingModel || "sonnet";
    const effort = st.typingEffort || "high";
    const seg = (label, opts, value, key, disabled) => {
      side.createDiv({ cls: "cm-tri-flabel", text: label });
      const g = side.createDiv({ cls: "cm-tri-seg" + (disabled ? " is-off" : "") });
      opts.forEach(([k, name]) => {
        const b = g.createEl("button", { cls: "cm-tri-segbtn" + (!disabled && value === k ? " is-on" : ""), text: name });
        if (disabled) b.setAttr("disabled", "true");
        b.addEventListener("click", async () => { st[key] = k; await this.plugin.persist(); this.drawPicker(); });
      });
    };
    seg("Model", QUERY_MODELS, model, "typingModel", false);
    seg("Effort", QUERY_EFFORTS, effort, "typingEffort", model === "haiku");
    side.createEl("label", { cls: "cm-tri-flabel", text: "Batch size", attr: { for: "cm-typ-size" } });
    const sz = side.createEl("input", { cls: "cm-tri-input", attr: { id: "cm-typ-size", type: "number", min: "5", max: "60" } });
    sz.value = String(size);
    sz.addEventListener("change", async () => { const v = Math.max(5, Math.min(60, Math.round(Number(sz.value) || TYPING_BATCH))); st.typingBatch = v; await this.plugin.persist(); this.drawPicker(); });
    side.createDiv({ cls: "cm-tri-note", text: "Stated links are written at once. Inferred links and new connections wait for your Approve. A verified page that a stated link changes goes back to draft with one note for the batch; a link you approve counts as your verification, so the page stays verified." });
    const grow = side.createDiv({ cls: "cm-tri-grow" });
    mountUsageButton(this, grow, { up: true });
    const go = side.createEl("button", { cls: "cm-tri-go", text: next.length ? `Run a batch of ${next.length}` : "Nothing left in this topic" });
    if (!next.length) go.setAttr("disabled", "true");
    go.addEventListener("click", () => this.start(t, next, { model, effort }));
    const reset = side.createEl("button", { cls: "cm-tri-one", text: "Start this topic over" });
    if (!doneN) reset.setAttr("disabled", "true");
    reset.addEventListener("click", async () => { if (!doneN) return; const all = st.typingDone || {}; delete all[t.name]; st.typingDone = all; await this.plugin.persist(); this.drawPicker(); });
  }

  start(topic, batch, o) {
    if (Platform.isMobile) { new Notice("The typing pass needs Obsidian on a computer: it runs Claude Code."); return; }
    const st = this.plugin.settings;
    st.typingBatchNo = st.typingBatchNo || {};
    const n = (st.typingBatchNo[topic.name] || 0) + 1;
    this.topic = topic.name;
    this.batch = batch;
    this.batchNo = n;
    this.countsBefore = { typed: this.data.typed, related: this.data.related, left: topic.items.length };
    this.plan = null; this.before = new Map(); this.after = new Map(); this.finished = false;
    this.contentEl.removeClass("cm-tri-view");
    this.contentEl.addClass("cm-query-view");
    this.wrap.addClass("cm-query");
    this.q = { question: `${topic.name} · batch ${n}`, model: o.model, effort: o.effort, depth: "standard" };
    this.sessionId = newUuid();
    this.leaf.updateHeader && this.leaf.updateHeader();
    this.run("Judge this batch.", false);
  }

  ui() {
    return { label: "Typing pass", working: "Reading the pages and judging the links…", sub: "Claude only judges. Nicrosil writes the links afterwards, and only the stated ones until you approve the rest.", foot: "The bar is an estimate: pages read against the batch", cancel: "Cancel batch", cap: Math.max(10, this.batch ? this.batch.length * 1.5 : 30) };
  }

  argsFor({ model, effort, sessionId, resume }) {
    const a = ["-p", "--output-format", "stream-json", "--verbose", "--model", model];
    if (effort && model !== "haiku") a.push("--effort", effort);
    a.push("--tools", "Read,Glob,Grep", "--allowedTools", "Read", "Glob", "Grep", "--permission-mode", "dontAsk", "--max-turns", "150");
    a.push("--disallowedTools", ...TYPING_DENY);
    if (resume) a.push("--resume", resume); else if (sessionId) a.push("--session-id", sessionId);
    return a;
  }

  promptFor() { return buildTypingPrompt({ topic: this.topic, n: this.batchNo, batch: this.batch }); }

  drawHeader(w, label) {
    const head = w.createDiv({ cls: "cm-query-head" });
    head.createDiv({ cls: "cm-query-label", text: label });
    head.createDiv({ cls: "cm-query-title cm-draft-title-style", text: this.q ? this.q.question : "Typing pass" });
    const chips = head.createDiv({ cls: "cm-query-chips" });
    if (this.q) {
      const name = (list, k) => (list.find((x) => x[0] === k) || [k, k])[1];
      chips.createSpan({ cls: "cm-query-chip", text: name(QUERY_MODELS, this.q.model) });
      if (this.q.model !== "haiku") chips.createSpan({ cls: "cm-query-chip", text: `${name(QUERY_EFFORTS, this.q.effort)} effort` });
      chips.createSpan({ cls: "cm-query-chip is-type", text: `${this.batch.length} candidates` });
    }
    mountUsageButton(this, chips, { cls: "cm-ingest-usagewrap" });
    return head;
  }

  cancelled() { this.batch = null; this.q = null; this.drawPicker(); new Notice("Batch cancelled. Nothing was written."); }

  failed(msg) {
    const w = this.wrap;
    w.empty();
    this.drawHeader(w, "Something went wrong");
    w.createDiv({ cls: "cm-query-error", text: msg });
    w.createDiv({ cls: "cm-query-note", text: "Nothing was written." });
    const back = w.createEl("button", { cls: "cm-query-cancel", text: "Back to the topics" });
    back.addEventListener("click", () => { this.batch = null; this.q = null; this.drawPicker(); });
  }

  async answered(question, text, followUp, ev) {
    if (ev && ev.usage) this.plugin.noteRun(ev);
    const r = parseTypingReply(text);
    this.reply = r;
    if (!r.ok) {
      this.turns.push({ question, answer: r.note, meta: {}, followUp });
      return this.failed("Claude didn't end with a readable nicrosil-typing block, so nothing was written. Its note was: " + (r.note || "(empty)").slice(0, 600));
    }
    this.plan = planTyping(this.batch, r.decisions).map((p) => Object.assign(p, { state: p.act }));
    const st = this.plugin.settings;
    st.typingDone = st.typingDone || {};
    st.typingDone[this.topic] = [...new Set([...(st.typingDone[this.topic] || []), ...this.plan.filter((p) => p.c && p.act !== "drop").map((p) => p.c.id)])];
    st.typingBatchNo[this.topic] = this.batchNo;
    await this.plugin.persist();
    for (const p of this.plan.filter((x) => x.act === "write")) await this.apply(p);
    await this.plugin.persist();
    const pages = new Set(this.plan.filter((p) => p.state === "written").map((p) => p.d.from));
    const reset = this.plan.filter((p) => p.state === "written" && p.reset).map((p) => p.d.from);
    try {
      await this.plugin.appendLog(typingLogEntry({ date: today(), topic: this.topic, n: this.batchNo, size: this.batch.length,
        written: this.plan.filter((p) => p.state === "written").length, proposed: this.plan.filter((p) => p.act === "propose").length,
        pages: pages.size, reset: new Set(reset).size, model: this.modelId || this.q.model, summary: r.summary }));
    } catch (e) { new Notice("The links were written, but Nicrosil couldn't add the log entry: " + e.message, 8000); }
    const after = await this.load();
    const t = after && after.topics.find((x) => x.name === this.topic);
    this.countsAfter = after ? { typed: after.typed, related: after.related, left: t ? t.items.length : 0 } : null;
    this.drawAnswer();
  }

  /** Writes one decision (a stated link at once, or a proposal I approved), keeping the page's typed links from before the batch. approved: I clicked Approve, so a verified page stays verified. */
  async apply(p, approved) {
    try {
      const out = await this.plugin.writeTypingLink(p, { date: today(), tag: typingTag(this.topic, this.batchNo), before: this.before, after: this.after }, approved);
      p.state = out.outcome === "written" ? "written" : "failed";
      p.reset = out.reset;
      p.kept = out.kept;
      if (p.state === "written") this.markWritten(p);
      p.note = out.note || p.note;
    } catch (e) {
      console.error("Nicrosil: couldn't write the typed link", e);
      p.state = "failed"; p.note = e.message;
    }
  }

  async unapply(p, reason) {
    const out = await this.plugin.undoTypingLink(p, { tag: typingTag(this.topic, this.batchNo), before: this.before, after: this.after });
    if (out !== "removed") { new Notice(`Couldn't find ${p.d.type} → ${p.d.to} on “${p.d.from}”. Nothing changed.`, 8000); return false; }
    p.state = "removed"; p.reason = reason;
    return true;
  }

  drawFollowUp() { /* a batch has no follow-up turn: run the next batch instead */ }

  drawAnswer() {
    const w = this.wrap;
    w.empty();
    const layout = w.createDiv({ cls: "cm-query-layout" });
    const main = layout.createDiv({ cls: "cm-query-main" });
    this.drawHeader(main, this.finished ? "Batch reviewed and logged" : "Batch judged · links written, proposals waiting");
    if (this.reply && this.reply.note) {
      const n = main.createDiv({ cls: "cm-query-answer markdown-rendered cm-typ-note" });
      MarkdownRenderer.render(this.app, this.reply.note, n, "", this);
    }
    const groups = [
      ["Proposed: waiting for you", (p) => p.state === "propose" || p.state === "approved" || p.state === "declined"],
      ["Written", (p) => p.state === "written" || p.state === "removed" || p.state === "failed"],
      ["No change", (p) => p.state === "keep" || p.state === "none"],
      ["Not used", (p) => p.state === "drop"],
    ];
    groups.forEach(([title, test], gi) => {
      const items = this.plan.filter(test);
      if (!items.length) return;
      const box = gi >= 2 ? main.createEl("details", { cls: "cm-typ-group" }) : main.createDiv({ cls: "cm-typ-group" });
      const h = gi >= 2 ? box.createEl("summary") : box.createDiv({ cls: "cm-plan-group cm-gradient-style" });
      h.setText(`${title} (${items.length})`);
      items.forEach((p) => this.drawItem(box, p));
    });
    this.drawBeforeAfter(main);
    this.drawSide(layout.createDiv({ cls: "cm-query-side" }));
  }

  drawItem(box, p) {
    const go = (n) => createEl("a", { cls: "internal-link", text: n, attr: { "data-href": n, href: n } });
    const row = box.createDiv({ cls: "cm-ing-typed-row cm-typ-row" + (["removed", "declined"].includes(p.state) ? " is-removed" : "") });
    const line = row.createDiv({ cls: "cm-ing-typed-line" });
    if (p.d.type && REL_TYPES[p.d.type] && p.d.from) {
      line.appendChild(go(p.d.from));
      line.createSpan({ cls: "cm-ing-typed-type", text: linkLabel(p.d.type) });
      line.appendChild(go(p.d.to));
    } else if (p.c) {
      const pair = p.c.from ? [p.c.from, p.c.to] : [p.c.a, p.c.b];
      line.appendChild(go(pair[0]));
      line.createSpan({ cls: "cm-ing-typed-type", text: p.c.from ? linkLabel(p.c.type) : "—" });
      line.appendChild(go(pair[1]));
    } else line.createSpan({ text: p.d.id });
    const tags = row.createDiv({ cls: "cm-ing-typed-tags" });
    if (p.c) tags.createSpan({ cls: "cm-ing-typed-tag", text: TYPING_JOB_LABEL[p.c.kind] });
    if (p.old && p.state !== "drop") tags.createSpan({ cls: "cm-ing-typed-tag", text: `was ${p.old.type}` });
    if (["write", "propose", "written", "approved", "removed", "declined", "failed"].includes(p.state)) tags.createSpan({ cls: "cm-ing-typed-tag" + (p.d.basis === "inferred" ? " is-inferred" : ""), text: p.d.basis });
    if (p.isNew) tags.createSpan({ cls: "cm-ing-typed-tag is-inferred", text: "new connection" });
    if (p.reset) tags.createSpan({ cls: "cm-ing-typed-tag is-verified", text: "verified → draft" });
    if (p.kept && p.state === "written") tags.createSpan({ cls: "cm-ing-typed-tag is-verified", text: "approved · stays verified" });
    const label = { removed: "removed", declined: "not approved", failed: "couldn't write" }[p.state];
    if (label) tags.createSpan({ cls: "cm-ing-typed-tag", text: label });
    if (p.d.sentence) row.createDiv({ cls: "cm-typ-sent", text: `“${p.d.sentence}”` });
    if (p.d.why) row.createDiv({ cls: "cm-typ-why", text: p.d.why });
    if (p.note) row.createDiv({ cls: "cm-typ-why is-warn", text: p.note });
    if (this.finished) return;
    if (p.state === "written") {
      const rm = tags.createEl("button", { cls: "cm-mini cm-ing-typed-rm", text: "Remove", attr: { type: "button", title: "Take this link out again and log it as rejected" } });
      rm.addEventListener("click", () => {
        new TinPromptModal(this.app, { title: "Remove typed link", label: `${p.d.from} → ${p.d.type} → ${p.d.to}. Why? (one line, for the log)`, ok: "Remove" }, async (reason) => {
          if (reason === null) return;
          if (!reason.trim()) { new Notice("Give a one-line reason; the log records why a link was rejected.", 6000); return; }
          try { if (await this.unapply(p, reason.trim())) this.drawAnswer(); } catch (e) { new Notice(`Couldn't remove the link: ${e.message}`, 10000); }
        }).open();
      });
    } else if (p.state === "propose") {
      const ok = tags.createEl("button", { cls: "cm-mini cm-typ-ok", text: "Approve", attr: { type: "button" } });
      ok.addEventListener("click", async () => { await this.apply(p, true); if (p.state === "written") { p.approved = true; await this.plugin.persist(); } this.drawAnswer(); });
      const no = tags.createEl("button", { cls: "cm-mini cm-ing-typed-rm", text: "Reject", attr: { type: "button" } });
      no.addEventListener("click", () => { p.state = "declined"; this.drawAnswer(); });
    }
  }

  /** The batch-review screen: each page this batch changed, with its typed links before and after. */
  drawBeforeAfter(main) {
    if (!this.before.size) return;
    const sec = main.createDiv({ cls: "cm-typ-ba" });
    sec.createDiv({ cls: "cm-plan-group cm-gradient-style", text: `Before and after, page by page (${this.before.size})` });
    for (const [path, was] of this.before) {
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!(f instanceof TFile)) continue;
      const now = this.after.get(path) || was;
      const card = sec.createDiv({ cls: "cm-typ-ba-card" });
      const top = card.createDiv({ cls: "cm-typ-ba-top" });
      top.appendChild(createEl("a", { cls: "internal-link", text: f.basename, attr: { "data-href": f.basename, href: f.basename } }));
      if (was.status === "verified" && now.status !== "verified") top.createSpan({ cls: "cm-ing-typed-tag is-verified", text: "verified → draft" });
      else if (was.status === "verified" && now.links.join("\n") !== was.links.join("\n")) top.createSpan({ cls: "cm-ing-typed-tag is-verified", text: "approved · stays verified" });
      const cols = card.createDiv({ cls: "cm-typ-ba-cols" });
      const col = (title, list, other, cls) => {
        const c = cols.createDiv({ cls: "cm-typ-ba-col" });
        c.createDiv({ cls: "cm-query-flabel", text: title });
        if (!list.length) c.createDiv({ cls: "cm-query-hint", text: "No typed links" });
        list.forEach((x) => c.createDiv({ cls: "cm-typ-ba-item" + (other.includes(x) ? "" : " " + cls), text: x }));
      };
      col("Before", was.links, now.links, "is-gone");
      col("After", now.links, was.links, "is-added");
    }
  }

  drawSide(side) {
    const n = (s) => this.plan.filter((p) => p.state === s).length;
    side.createDiv({ cls: "cm-query-keep-title cm-gradient-style", text: this.finished ? "Logged" : n("propose") ? `${n("propose")} waiting for you` : "Ready to finish" });
    if (this.reply && this.reply.summary) side.createDiv({ cls: "cm-query-sub", text: this.reply.summary });
    const b = this.countsBefore, a = this.countsAfter;
    if (b && a) {
      side.createDiv({ cls: "cm-query-flabel", text: "Health-check counts" });
      const pct = (x) => (x.typed ? Math.round((x.related / x.typed) * 100) : 0);
      [["Typed links", b.typed, a.typed], ["related", `${pct(b)}%`, `${pct(a)}%`], [`Candidates in ${this.topic}`, b.left, a.left]].forEach(([k, x, y]) => side.createDiv({ cls: "cm-query-hint", text: `${k}: ${x} → ${y}` }));
    }
    side.createDiv({ cls: "cm-query-hint", text: `Written ${n("written")} · removed ${n("removed")} · no change ${n("keep") + n("none")} · not used ${n("drop")}` });
    if (!this.finished) {
      const fin = side.createEl("button", { cls: "cm-query-save mod-cta" });
      setIcon(fin.createSpan(), "check");
      fin.appendText(n("propose") ? "Finish (leave the rest unwritten)" : "Finish and log the review");
      fin.addEventListener("click", async () => {
        const link = (p) => ({ from: p.d.from, type: p.d.type, to: p.d.to });
        const approved = this.plan.filter((p) => p.approved && p.state === "written").map(link);
        const rejected = [...this.plan.filter((p) => p.state === "removed").map((p) => Object.assign(link(p), { reason: p.reason })),
          ...this.plan.filter((p) => p.state === "declined").map((p) => Object.assign(link(p), { reason: "not approved in the typing pass" }))];
        try {
          await this.plugin.appendLog(typingReviewLogEntry({ date: today(), topic: this.topic, n: this.batchNo, approved, rejected, open: n("propose") }));
          this.finished = true;
          this.drawAnswer();
        } catch (e) { new Notice("Couldn't add the log entry: " + e.message, 8000); }
      });
    }
    const row = side.createDiv({ cls: "cm-query-row" });
    const next = row.createEl("button", { text: this.finished ? "Next batch" : "Back to the topics" });
    next.addEventListener("click", () => { this.batch = null; this.q = null; this.plan = null; this.before = new Map(); this.after = new Map(); this.drawPicker(); });
    const queue = row.createEl("button", { text: "Review queue" });
    queue.addEventListener("click", () => this.plugin.activateView());
    side.createDiv({ cls: "cm-query-hint", text: this.finished ? "The batch is in the log. Pages that went back to draft are in the review queue, each with one note for this batch." : "Finish writes the review to the log: links you approved, removed (with your reason) or didn't approve. Proposals you leave are not written." });
  }
}

