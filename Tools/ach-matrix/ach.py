"""ACH matrix scorer for the Coppermind.

Reads one ACH analysis file (Markdown with the tables described in README.md),
computes scores, diagnosticity and linchpins with no AI involved, and either
prints the results or writes them into the file's "## Results" section.

Usage:
    python ach.py "Wiki/Analyses/ACH - Some Question.md"          # print results
    python ach.py "Wiki/Analyses/ACH - Some Question.md" --write  # update the file
    python ach.py "..." --json
--write also saves "<file name> (matrix).svg" to _attachments/ and embeds it.                                     # data for the visual tool

Standard library only.
"""
import json
import re
import sys
from collections import Counter

RATINGS = {"++": 2, "+": 1, "0": 0, "-": -1, "--": -2}
# Admiralty code -> weight. Unknown (F / 6) gets a middling weight, not zero.
RELIABILITY = {"A": 1.0, "B": 0.8, "C": 0.6, "D": 0.4, "E": 0.2, "F": 0.5}
CREDIBILITY = {"1": 1.0, "2": 0.8, "3": 0.6, "4": 0.4, "5": 0.2, "6": 0.5}
RESULTS_START = "<!-- ach:results:start -->"
RESULTS_END = "<!-- ach:results:end -->"


# ---------- reading the file ----------

def sections(text):
    """Split Markdown into {heading: body} for ## headings."""
    out, name, buf = {}, None, []
    for line in text.splitlines():
        m = re.match(r"^##\s+(.*?)\s*$", line)
        if m:
            if name:
                out[name] = "\n".join(buf)
            name, buf = m.group(1), []
        elif name:
            buf.append(line)
    if name:
        out[name] = "\n".join(buf)
    return out


def table(body):
    """First Markdown table in body -> list of dicts keyed by header."""
    rows = [l.strip() for l in body.splitlines() if l.strip().startswith("|")]
    if len(rows) < 2:
        return []
    cells = lambda r: [c.strip() for c in r.strip("|").split("|")]
    head = cells(rows[0])
    return [dict(zip(head, cells(r))) for r in rows[2:]]


def load(path):
    text = open(path, encoding="utf-8").read()
    s = sections(text)
    hyps = table(s.get("Hypotheses", ""))
    ev = table(s.get("Evidence", ""))
    hids = [h["ID"] for h in hyps]
    for e in ev:
        for h in hids:
            r = e.get(h, "").replace("−", "-") or "0"
            if r not in RATINGS:
                sys.exit(f"{e['ID']}/{h}: rating '{r}' is not one of ++ + 0 - --")
            e[h] = r
    return text, hyps, ev, hids


# ---------- scoring ----------

def weight(e):
    code = e.get("Code", "").strip().upper()
    if len(code) == 2 and code[0] in RELIABILITY and code[1] in CREDIBILITY:
        return RELIABILITY[code[0]] * CREDIBILITY[code[1]]
    return 0.5  # no code yet


def effective_weights(ev):
    """Items sharing one origin split that origin's weight, so it counts once."""
    n = Counter(e.get("Origin", "").strip().lower() or e["ID"] for e in ev)
    return {e["ID"]: weight(e) / n[e.get("Origin", "").strip().lower() or e["ID"]] for e in ev}


def scores(ev, hids, skip=(), override=None):
    """Weighted inconsistency per hypothesis. Only - and -- count (Heuer)."""
    w = effective_weights([e for e in ev if e["ID"] not in skip])
    out = {h: 0.0 for h in hids}
    for e in ev:
        if e["ID"] in skip:
            continue
        for h in hids:
            r = RATINGS[(override or {}).get((e["ID"], h), e[h])]
            if r < 0:
                out[h] += -r * w[e["ID"]]
    return out


def ranking(sc):
    return sorted(sc, key=lambda h: (sc[h], h))  # fewest inconsistency first


def diagnosticity(e, hids):
    vals = [RATINGS[e[h]] for h in hids]
    spread = max(vals) - min(vals)  # 0..4
    return spread, ("High" if spread >= 3 else "Medium" if spread == 2 else "Low")


def linchpins(ev, hids):
    """An item is a linchpin if removing it, or reversing its rating on either
    top-two hypothesis, changes the order of the top two."""
    base = ranking(scores(ev, hids))
    top2 = base[:2]
    found = []
    for e in ev:
        tests = [("removed", ranking(scores(ev, hids, skip={e["ID"]})))]
        for h in top2:
            flipped = {k: v for k, v in RATINGS.items() if v == -RATINGS[e[h]]}
            new = next(iter(flipped))
            if new != e[h]:
                tests.append((f"{h} {e[h]} -> {new}",
                              ranking(scores(ev, hids, override={(e["ID"], h): new}))))
        for how, r in tests:
            if r[:2] != top2:
                found.append((e["ID"], how, " > ".join(r[:2])))
    return base, found


def analyze(path):
    text, hyps, ev, hids = load(path)
    sc = scores(ev, hids)
    base, pins = linchpins(ev, hids)
    robust = [e["ID"] for e in ev if e.get("Deception", "").lower() != "high"]
    sc_robust = scores(ev, hids, skip={e["ID"] for e in ev if e["ID"] not in robust})
    shared = {o: [e["ID"] for e in ev if e.get("Origin", "").strip().lower() == o]
              for o, n in Counter(e.get("Origin", "").strip().lower() for e in ev).items()
              if o and n > 1}
    return {
        "hypotheses": [{**h, "score": round(sc[h["ID"]], 2)} for h in hyps],
        "ranking": base,
        "ranking_without_high_deception": ranking(sc_robust),
        "evidence": [{**e, "weight": round(weight(e), 2),
                      "diagnosticity": diagnosticity(e, hids)[1],
                      "spread": diagnosticity(e, hids)[0]} for e in ev],
        "linchpins": [{"item": i, "change": c, "new_top_two": t} for i, c, t in pins],
        "shared_origins": shared,
        "outside_sources": [e["ID"] for e in ev if "[outside source]" in e.get("Source", "").lower()],
        "no_code": [e["ID"] for e in ev if weight(e) == 0.5 and not e.get("Code")],
    }, text


# ---------- chart ----------

CELL = {"++": "#1a7f37", "+": "#8fd19e", "0": "#e6e6e6", "-": "#f4a3a3", "--": "#c62828"}


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def svg(r):
    """Matrix grid (rows sorted by diagnosticity, columns by rank), score bars,
    linchpin rows outlined. Plain SVG so Obsidian embeds it."""
    hids = r["ranking"]
    hy = {h["ID"]: h for h in r["hypotheses"]}
    ev = sorted(r["evidence"], key=lambda e: (-e["spread"], e["ID"]))
    pins = {p["item"] for p in r["linchpins"]}
    cw, ch, left, top = 56, 26, 90, 70
    W = left + cw * len(hids) + 170
    bars_top = top + ch * len(ev) + 40
    H = bars_top + 28 * len(hids) + 20
    maxs = max(hy[h]["score"] for h in hids) or 1
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" '
         f'font-family="sans-serif" font-size="12">',
         f'<rect width="{W}" height="{H}" fill="white"/>',
         f'<text x="{left}" y="20" font-weight="bold">ACH matrix</text>',
         f'<text x="{left}" y="38" fill="#555" font-size="10">columns: most to least likely · '
         f'rows: most to least diagnostic · outlined = linchpin</text>']
    for j, h in enumerate(hids):
        o.append(f'<text x="{left + j*cw + cw/2}" y="{top - 10}" text-anchor="middle" '
                 f'font-weight="bold">{h}</text>')
    for i, e in enumerate(ev):
        y = top + i * ch
        o.append(f'<text x="{left - 8}" y="{y + 17}" text-anchor="end">{esc(e["ID"])}</text>')
        for j, h in enumerate(hids):
            r_ = e[h]
            o.append(f'<rect x="{left + j*cw}" y="{y}" width="{cw-2}" height="{ch-2}" '
                     f'fill="{CELL[r_]}"/><text x="{left + j*cw + cw/2 - 1}" y="{y + 17}" '
                     f'text-anchor="middle">{"−" * r_.count("-") or r_}</text>')
        tag = e["diagnosticity"] + (" · deception: high" if e.get("Deception", "").lower() == "high" else "")
        o.append(f'<text x="{left + cw*len(hids) + 8}" y="{y + 17}" fill="#555">{tag}</text>')
        if e["ID"] in pins:
            o.append(f'<rect x="{left - 2}" y="{y - 2}" width="{cw*len(hids) + 2}" height="{ch + 2}" '
                     f'fill="none" stroke="#1f4fd1" stroke-width="2"/>')
    o.append(f'<text x="{left}" y="{bars_top - 10}" font-weight="bold">Weighted inconsistency '
             f'(lower = more likely)</text>')
    bw = cw * len(hids) + 100
    for k, h in enumerate(hids):
        y = bars_top + k * 28
        w = max(2, bw * hy[h]["score"] / maxs)
        o.append(f'<text x="{left - 8}" y="{y + 15}" text-anchor="end" font-weight="bold">{h}</text>'
                 f'<rect x="{left}" y="{y}" width="{w}" height="20" fill="#c62828" opacity="0.75"/>'
                 f'<text x="{left + w + 6}" y="{y + 15}">{hy[h]["score"]}</text>')
    o.append("</svg>")
    return "\n".join(o)


# ---------- output ----------

def markdown(r):
    hy = {h["ID"]: h for h in r["hypotheses"]}
    L = ["*Computed by `Tools/ach-matrix/ach.py`. Lower score = less evidence against it. "
         "Re-run after any change to the tables.*", "",
         "**Ranking (fewest weighted inconsistencies first)**", ""]
    for i, h in enumerate(r["ranking"], 1):
        L.append(f"{i}. **{h}** {hy[h]['Hypothesis']} — score {hy[h]['score']}")
    a, b = r["ranking"][:2]
    gap = round(hy[b]["score"] - hy[a]["score"], 2)
    L += ["", f"**Gap between {a} and {b}: {gap}.** "
          + ("Near-tie: almost any single change reorders them, so read the linchpins as "
             "'the top two are not yet separated'." if gap < 0.5 else
             "Clear lead." if gap >= 1.5 else "Modest lead.")]
    if r["ranking_without_high_deception"] != r["ranking"]:
        L += ["", "**Ranking changes when high-deception-risk items are removed:** "
              + " > ".join(r["ranking_without_high_deception"])]
    else:
        L += ["", "Removing high-deception-risk items does not change the ranking."]
    L += ["", "**Diagnosticity**", ""]
    for d in ("High", "Medium", "Low"):
        ids = [e["ID"] for e in r["evidence"] if e["diagnosticity"] == d]
        L.append(f"- {d}: {', '.join(ids) or 'none'}")
    L += ["", "**Linchpins** (changing these reorders the top two)", ""]
    L += [f"- {p['item']}: {p['change']} → top two become {p['new_top_two']}" for p in r["linchpins"]] \
        or ["- none: the top two hold under every single-item change"]
    if r["shared_origins"]:
        L += ["", "**Shared origins** (counted once, weight split): "
              + "; ".join(f"{o}: {', '.join(ids)}" for o, ids in r["shared_origins"].items())]
    if r["outside_sources"]:
        L += ["", f"**Outside sources (not yet in the vault):** {', '.join(r['outside_sources'])}"]
    if r["no_code"]:
        L += ["", f"**No credibility code yet (weighted 0.5):** {', '.join(r['no_code'])}"]
    return "\n".join(L)


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    r, text = analyze(args[0])
    if "--json" in args:
        print(json.dumps(r, indent=1, ensure_ascii=False))
        return
    md = markdown(r)
    if "--write" in args:
        import os
        name = os.path.splitext(os.path.basename(args[0]))[0] + " (matrix).svg"
        vault = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(args[0]))))
        att = os.path.join(vault, "_attachments")
        if not os.path.isdir(att):
            att = os.path.dirname(os.path.abspath(args[0]))
        open(os.path.join(att, name), "w", encoding="utf-8").write(svg(r))
        md = f"![[{name}]]\n\n" + md
        if RESULTS_START not in text:
            sys.exit("No results markers in the file; add the Results section from the README.")
        pre, rest = text.split(RESULTS_START, 1)
        post = rest.split(RESULTS_END, 1)[1]
        open(args[0], "w", encoding="utf-8").write(f"{pre}{RESULTS_START}\n{md}\n{RESULTS_END}{post}")
        print("Results written.")
    else:
        print(md)


if __name__ == "__main__":
    main()
