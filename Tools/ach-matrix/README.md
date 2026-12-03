# ACH matrix tool

Scores an ACH analysis file in `Wiki/Analyses/` with code, not AI. Standard-library Python only.

```
python Tools/ach-matrix/ach.py "Wiki/Analyses/ACH - <question>.md"           # print results
python Tools/ach-matrix/ach.py "Wiki/Analyses/ACH - <question>.md" --write   # fill the Results section
python Tools/ach-matrix/ach.py "Wiki/Analyses/ACH - <question>.md" --json    # data for the visual tool
```

## The file

An ACH analysis is an `analysis` page with `question_type: ach` and these `##` sections, each holding one Markdown table. Copy `ACH - Did Atta Meet al Ani in Prague.md` as the pattern.

- **Hypotheses:** `ID | Hypothesis | Base rate`
- **Assumptions** (optional): `ID | Assumption | Supports | If wrong`
- **Evidence:** `ID | Evidence | Source | Code | Origin | Deception | Kind | H1 … Hn | Rated by`
- **Rating Notes:** one line per explained or changed cell, `E#/H#: reason`.
- **Results:** two markers the script writes between: `<!-- ach:results:start -->` and `<!-- ach:results:end -->`.
- **Milestones**, **Footnotes**.

Ratings: `++` strongly consistent, `+` consistent, `0` no bearing, `-` inconsistent, `--` strongly inconsistent.

## What it computes

- **Weight** of each item = Admiralty reliability × credibility (A–F, 1–6; A1 = 1.0, F or 6 = 0.5, no code = 0.5).
- **Shared origin:** items with the same Origin split one weight, so a single source repeated counts once.
- **Score** per hypothesis = sum of weight × 1 for `-`, × 2 for `--`. Consistent ratings don't score (Heuer). Lowest score ranks first.
- **Diagnosticity** = spread between a row's highest and lowest rating: 3–4 High, 2 Medium, 0–1 Low.
- **Linchpins:** each item is removed, then its rating on each top-two hypothesis is reversed; any change that reorders the top two is listed.
- **Deception check:** the ranking is recomputed without items marked `high` deception risk.
- Base rates are recorded for the analyst; they are not mixed into the score.
