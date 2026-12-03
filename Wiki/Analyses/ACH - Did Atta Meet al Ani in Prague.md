---
type: analysis
status: draft
question: Did Mohamed Atta meet Iraqi diplomat Ahmad al Ani in Prague on April 9, 2001?
question_type: ach
puzzle_or_mystery: puzzle
depth: standard
asked_on: 2026-11-30
re_ask_if: New travel, border, or communications records for Atta in April 2001 come to light.
courses:
  - Intro to Intelligence
  - SAIL
sources:
  - "[[SRC - The 9-11 Commission Report]]"
applies_to:
  - "[[Analysis of Competing Hypotheses]]"
related:
  - "[[Alleged Atta-Ani Meeting in Prague (2001)]]"
drafted_by: Claude (claude-opus-5-5)
drafted_on: 2026-11-30
verified_on:
---
> [!summary]
> A worked ACH example on the alleged 2001 Prague meeting between Mohamed Atta and Ahmad al Ani, built from the 9/11 Commission's evidence to test the Coppermind ACH format and scoring script. All ratings and credibility codes are Claude's draft judgments for Harrison to check.

%% Example file for the ACH format. Evidence comes from [[Alleged Atta-Ani Meeting in Prague (2001)]] (a draft page). Ratings, codes, origins and deception risk are Claude's draft judgments, not the Commission's. %%

## Hypotheses
%% Should not overlap, and together should cover the possibilities. Base rate = rough prior before the evidence, as a word (low / medium / high) or a %. %%

| ID | Hypothesis | Base rate |
|---|---|---|
| H1 | The meeting took place as reported: Atta met Ani in Prague on April 9, 2001. | low |
| H2 | No meeting: the Czech source honestly mistook someone else for Atta. | medium |
| H3 | No meeting: the report was knowingly fabricated or planted. | low |
| H4 | Atta and Ani met, but at a different time or place than reported. | low |

## Assumptions
%% What the ratings lean on but no evidence shows. Optional. %%

| ID | Assumption | Supports | If wrong |
|---|---|---|---|
| A1 | Atta would travel under his true name, so a trip would leave records. | E7, E8, E12 against H1 | E7, E8 and E12 lose most of their weight against H1. |
| A2 | Ani's and the detainees' denials are not simply self-protective. | E10, E11 | Their ratings should drop to 0. |

## Evidence
%% Ratings: ++ strongly consistent, + consistent, 0 no bearing, - inconsistent, -- strongly inconsistent. Rate one row at a time, across all hypotheses. Code = Admiralty reliability+credibility (e.g. B2). Origin = the underlying source; items with the same origin are counted once. Deception = how easily it could be planted or shaped (low / med / high). Kind: fact, absent (looked and not found), or gap. Mark non-vault sources with [Outside source]. %%

| ID | Evidence | Source | Code | Origin | Deception | Kind | H1 | H2 | H3 | H4 | Rated by |
|---|---|---|---|---|---|---|---|---|---|---|---|
| E1 | A Czech intelligence source reported seeing Atta meet Ani in Prague on April 9, 2001. | [^1] | C3 | Czech source | high | fact | ++ | + | + | + | Claude |
| E2 | The FBI legal attaché and Czech officers were "70 percent sure" the source was sincere. | [^1] | B3 | Czech source | low | fact | + | + | - | + | Claude |
| E3 | The story was widely reported in the press. | [^1] | C4 | Czech source | med | fact | + | + | + | + | Claude |
| E4 | A bank camera put Atta in Virginia Beach on April 4. | [^2] | A1 | Bank records | low | fact | 0 | 0 | 0 | 0 | Claude |
| E5 | Atta was in Coral Springs, Florida, on April 11. | [^2] | A2 | Florida records | low | fact | - | + | + | 0 | Claude |
| E6 | Atta's phone called Florida lodgings from Florida cell sites on April 6, 9, 10 and 11; who placed the calls is unconfirmed. | [^2] | B2 | Phone records | low | fact | -- | + | + | 0 | Claude |
| E7 | No U.S. records show Atta leaving the country. | [^2] | B2 | U.S. travel records | low | absent | - | + | + | - | Claude |
| E8 | Czech flight, border and photo records show no sign of Atta. | [^2] | B2 | Czech records | med | absent | -- | + | + | - | Claude |
| E9 | Ani was about 70 miles from Prague until the afternoon of April 9; the source was firm on 11:00 a.m. | [^2] | B2 | Czech government | med | fact | - | + | + | + | Claude |
| E10 | Ani, in custody, denies any contact with Atta. | [^2] | C4 | Ani | high | fact | - | + | + | - | Claude |
| E11 | KSM and Ramzi Binalshibh both deny the meeting. | [^2] | C4 | Detainees | high | fact | - | + | + | - | Claude |
| E12 | No fraudulent passport for Atta has been found. | [^2] | B3 | U.S. investigation | low | absent | - | 0 | 0 | - | Claude |

## Rating Notes
%% One line per cell worth explaining, and a line whenever a rating changes: E#/H#: reason (who, date). %%
- E1/H1: the report is exactly what H1 predicts, but H2–H4 also explain a report existing.
- E2/H3: sincerity cuts against a knowingly fabricated report, though not against a planted one passed through an unwitting source.
- E4: Atta could still reach Prague by April 9, so it bears on no hypothesis alone; read with E5–E6.
- E6/H1: Atta's phone in Florida on April 9 is hard to square with H1, softened only because the caller is unconfirmed.
- E9/H4: Ani being away at 11:00 a.m. fits a meeting later that day or another day.

## Results
<!-- ach:results:start -->
![[ACH - Did Atta Meet al Ani in Prague (matrix).svg]]

*Computed by `Tools/ach-matrix/ach.py`. Lower score = less evidence against it. Re-run after any change to the tables.*

**Ranking (fewest weighted inconsistencies first)**

1. **H2** No meeting: the Czech source honestly mistook someone else for Atta. — score 0.0
2. **H3** No meeting: the report was knowingly fabricated or planted. — score 0.16
3. **H4** Atta and Ani met, but at a different time or place than reported. — score 2.24
4. **H1** The meeting took place as reported: Atta met Ani in Prague on April 9, 2001. — score 5.6

**Gap between H2 and H3: 0.16.** Near-tie: almost any single change reorders them, so read the linchpins as 'the top two are not yet separated'.

Removing high-deception-risk items does not change the ranking.

**Diagnosticity**

- High: E6, E8
- Medium: E2, E5, E7, E9, E10, E11
- Low: E1, E3, E4, E12

**Linchpins** (changing these reorders the top two)

- E5: H2 + -> - → top two become H3 > H2
- E6: H2 + -> - → top two become H3 > H2
- E7: H2 + -> - → top two become H3 > H2
- E8: H2 + -> - → top two become H3 > H2
- E9: H2 + -> - → top two become H3 > H2
- E10: H2 + -> - → top two become H3 > H2
- E11: H2 + -> - → top two become H3 > H2

**Shared origins** (counted once, weight split): czech source: E1, E2, E3
<!-- ach:results:end -->

## Milestones
%% If [observable event], then [hypothesis] becomes more/less likely because [reason]. %%
- If a fraudulent passport used by Atta is found, H1 and H4 become more likely, because A1 would fail.
- If the Czech source's identification is shown to rest on a resemblance, H2 becomes more likely.

## Footnotes
[^1]: [[National Commission on Terrorist Attacks - The 9-11 Commission Report (2004).pdf#page=245|9/11 Report, p. 228]], via [[Alleged Atta-Ani Meeting in Prague (2001)]]
[^2]: [[National Commission on Terrorist Attacks - The 9-11 Commission Report (2004).pdf#page=245|9/11 Report, pp. 228–229]], via [[Alleged Atta-Ani Meeting in Prague (2001)]]
