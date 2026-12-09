---
type: schema
status: verified
owner: Harrison Nickles
updated: 2026-12-08
verified_on: 2026-12-08
---
How a source becomes wiki pages. Read this with [[SCHEMA - Writing Pages]], which covers naming, properties, links, citations, attribution, and style.

## The ingest operation

Think, calculate, verify, commit. Rejections are logged, not saved.

1. **Think (me).** I name the source, the scope (usually one date heading or topic), and what matters, usually by pasting [[Dissect and Ingest a Source]] (inputs and defaults: SOURCE, SCOPE, WHAT MATTERS, MODE, VERIFIED PAGES).
2. **Plan (agent).** If MODE is "plan first" (the default), do steps 1–3 of [[#Dissect and draft]], give me sections A–C of [[#The report]] as the plan, and stop until I approve it. If "draft directly," skip this step.
3. **Calculate (agent).** The agent works through [[#Dissect and draft]], drafting the pages with `status: draft`, then gives me [[#The report]].
4. **Verify (me).** I approve, send back (to step 3), or reject each page, and check typed links the same way (in a Nicrosil run the tab lists them; removing one logs it as rejected with my reason, [[Nicrosil#Triage and ingest]]).
5. **Commit.** The agent deletes the batch from `Ingestion/Triage.md` if it came from there and is now fully ingested ([[#Triage]]), and adds the log entry (operation: `ingest`). I commit.

## Dissect and draft

### 1. Orient
- An attached source not yet in `Sources/`: copy it unchanged into the right subfolder and tell me where. Same for a file I name in `Ingestion/Raw/` in a chat ingest: leave the original there and tell me I can delete it. In a Nicrosil run, don't copy: choose the subfolder and file name (`Author - Title (Year)`), cite that path, and Nicrosil moves it ([[#Raw sources]]).
- **Read text, not page images.** For a PDF, Word, PowerPoint, Excel or saved web page with no `<name> (text).md` beside it, run `python Tools/source-to-text/source_to_text.py "<path to the source in Sources/>"` (OCRs scanned pages; adds `## Page N` headings) and read the copy. Cite the original, never the copy, and check quotes and figures against it, since OCR can garble. Report that a copy was made, or if OCR looks garbled.
- **Type out the figures.** Text copies leave pictures out (a saved web page's are in `_attachments/Web/`; a PDF's are on its pages), so look at each figure, table or diagram in scope that carries content (not portraits, logos or decoration).
  - When its content goes on a wiki page, type it out as a table or nested bullets, keeping its labels as written, cite it like any other claim, and embed the picture beside it if it is a file in `_attachments/`.
  - Put this under what was typed, so I check it before verifying:
    ```
    > [!caution] Accuracy check
    > Typed by the agent from <figure name>: check it against the picture.
    ```
  - Never guess a label or cell you can't read: write `[unreadable]`. If a figure the source refers to is missing or can't be viewed, add a "Gap in the source" flag.
  - Under E in the report, list each figure typed, skipped or unreadable.
- **Read only the part in scope** (class notes: that date heading to the next; text copy: the `## Page` or `## Slide` headings), unless SCOPE says otherwise.
- Read the source's card, if any (check Ingest Progress so nothing is ingested twice), and every existing page it is likely to touch, found by searching names and `aliases:`.

### 2. Dissect
Break the in-scope part into ideas, noting for each:
- the claim, in a sentence
- its location (date heading, page number, section, or timestamp)
- its voice: the author, the course and date, a quoted person, or unclear (unclear becomes a "Whose view is this?" flag; never guess)
- its kind: term, concept, framework, case, person, or procedure
- its relations to other ideas, in the source or the wiki, with location (typed-link candidates, [[SCHEMA - Writing Pages#Typed links]]), each marked **stated** or **inferred** (rule 9 there)

If the source is my own work (`Sources/My Work/`, not `Assignment Guidelines/`, which is the course's voice), its arguments are my voice: don't make them wiki claims; list them in the report as Perspectives material. Facts my paper takes from another source are usable only if that source is in the vault.

If the source is a video transcript, skip the timestamps when dissecting and summarizing it.

### 3. Decide: append, create, or skip
Check each idea against the wiki:
- **Append** when a page already covers the idea, under any title or alias: add under the fitting template heading, continue the footnote numbering, and add the source card to `sources`. A new name for an existing idea is an alias, not a new page.
- **Create** when the idea is distinct and the source gives enough to write the page properly: a definition for a glossary term; roughly 150 words of sourced content for a concept, framework, or case study. Anything thinner becomes a glossary term or a bullet on its parent page. One idea per page; if an append would push a page past about 500 words, propose a split instead.
- **Skip** anything out of scope, anything the page already says with nothing new, and anything WHAT MATTERS rules out. List skips in the report.
- For a reading or course document, also draft one summary page following the "In the Coppermind" rules of [[Intelligence Community Style Summaries]]. Not for class notes, and not for assignment guidelines.
- **Assignment guidelines get only a source card, no summary page:** nothing is created or appended elsewhere ([[#Assignment guidelines]]).

### 4. Reconcile with what's there
- If the new source fills an open flag on an existing page (a gap, an accuracy check, or unsourced background), add the sourced content but leave the callout in place, with one added line: `> Possibly resolved by [[SRC - ...]], <location>.` I resolve it with the Resolve button.
- If the new source disagrees with an existing page, overwrite neither claim. Keep both, each attributed and cited, and add:
  ```
  > [!caution] Sources disagree
  > <claim A> (source A) vs. <claim B> (source B)
  ```
- Typed links ([[SCHEMA - Writing Pages#Typed links]], whose rules apply): for each relation from step 2, stated or inferred, **add the link; don't just propose it**, on the page the sentence starts with, even an existing one. If a "Sources disagree" callout sets one page against another, propose `contradicts`. A summary page gets `summarizes` for the page(s) its source is centered on. Assignment guidelines get none except `applies_to` ([[#Assignment guidelines]]).
- **On verified pages, add typed links directly too, whatever VERIFIED PAGES says** (standing edit): set `status: draft`, keep `verified_on`, and add one `changes_since_verified` line per page per ingest naming each link, e.g. `"2026-11-28: added typed link counters → Model Drift (ODNI ingest, inferred)"`. Only the property changes.
- Use only these four flag callouts, so the review queue sees them: `[!question] Whose view is this?`, `[!warning] Unsourced background — verify or remove`, `[!caution] Accuracy check` (or "Sources disagree"), `[!todo] Gap in my notes` (or "Gap in the source").
- Other changes to verified pages: by default (VERIFIED PAGES: "propose changes only") don't edit; put the exact before/after in the report. If "edit", follow [[SCHEMA - Review#Changing a verified page]].

### 5. Backfill links to the new pages
Link older pages that already mention the new pages.
- **What to search for:** the title and every alias of each page this ingest created, and each alias this ingest added to an existing page.
- **Where:** every page in `Wiki/`, as whole words, plurals included. Skip pages that already link to the target, footnote definitions, source files, and, as always, `Ingestion/Raw/` and `The Tinmind/`.
- **Let the script search:** `python Tools/health-check/coppermind_check.py --unlinked "New Page" "Other New Page" "Existing Page=new alias"` lists each target's first unlinked mention per page. Read only those lines and check each names the target. No shell: search by hand.
- **What to change:** link the first mention only, wrapping the words as written and changing no other wording ([[SCHEMA - Writing Pages#Linking rules]], rule 6; the same words naming a different thing stay plain).
- **Links only.** A backfill adds plain links in the text and nothing else: no new content, no new `sources`. A relation it turns up that deserves a typed link is added by the typed-link rules in step 4 and listed in section D, like any other.
- **Drafts:** edit them directly. A draft under re-review (one with `verified_on`) gets a `changes_since_verified` line like a verified page.
- **Verified pages: edit them directly too, whatever VERIFIED PAGES says** (standing edit): set `status: draft`, keep `verified_on`, and add one `changes_since_verified` line per page per ingest naming each link and the words linked, ending with a section link when in one place, e.g. `"2026-11-24: linked first mention of 'LLMs' to [[Large Language Model]] (backfill, Module 6 ingest) [[#Key Points]]"`.
- **In "plan first" mode,** the plan doesn't list the backfill; it runs during the calculate step and is reported in section C.
- **An assignment-guidelines ingest skips this step and step 6** ([[#Assignment guidelines]]).

### 6. Check the topic list
`_topics.md` lists the major topics for [[Nicrosil]]'s atlas (a `##` heading, one line, anchor pages). Pages get no topic property; never sort pages into topics.
- **Read `_topics.md`** once the pages are drafted. It is short.
- **Add a topic** only when this ingest starts a subject that no topic covers and that is big enough to stand alone: about five or more new pages on it, or a new course. Give it a name, a one-line description, and two to six anchors.
- **Add an anchor** to an existing topic when a page this ingest created is now central to it and the topic has fewer than six.
- **Propose, don't make,** any rename, merge, split, or removal of a topic, and any removal of an anchor. These go in the report for me to decide.
- **Most ingests change nothing here.** Say so in the report.

### 7. Source card
Create the card if it doesn't exist, or update it: propose an Admiralty rating with a one-sentence reason (never set the final rating), and add this ingest under Ingest Progress with today's date and what was skipped.

## The report

- **A.** Defaults used, and any reading of my request you had to choose
- **B.** Created: `[[Page]] (type)` — one line each
- **C.** Appended: `[[Page]]` — what was added; verified pages as a proposed before/after. Then the backfilled links from step 5, one line per page: `[[Page]]`: linked "words" → `[[New page]]`, with pages that were verified marked as now back to `draft`. Last, the topic list from step 6: what was added to `_topics.md` and any change proposed, or "topic list: no change"
- **D.** Typed links added, grouped by type: `[[A]] → relation → [[B]]` — a one-line reason each, marked *stated* (pointing to where the source says it) or *inferred* (giving the words it is inferred from), and marked *verified → draft* when it reset a verified page. Each `related` link also says which type came closest and why it doesn't fit. If more than about a third of the links are `related`, re-check them before reporting. In an ingest run from Nicrosil, the same links also go in the `typed_links` list Nicrosil asks for, so the tab can show them.
- **E.** Flags: whose view, unsourced background, accuracy checks, sources disagree, gaps, and flags this source may resolve
- **F.** Skipped on purpose, and Perspectives material from my own work

## Assignment guidelines

Course handouts (guidelines, rubrics, prompts, instructions) on how an assignment or exam is done or graded. They say what the course expects of my work, not the subject, so they are kept apart. The card links the handout, since a summary could miss a requirement.

- **Where:** `Sources/My Work/Assignment Guidelines/`, named `<Course> - <Handout title>` (for example, `Intro to Intelligence - Guidelines for Competitive Boundary Hearings`).
- **What the card links:** the handout itself, in the card's `file` property and in What It Is. A PDF or Word file is linked directly. A photographed handout keeps one photo per page, `<name> (p. N).jpg`, plus one text copy beside them, `<name> (text).md`, with a `## Page N` heading per page; the card links the text copy, and names the photos beside it. If the source-to-text tool can't be run, the agent transcribes the photos itself and says so in the report and in the copy's first line. I check a transcribed copy against the photos, since the card stands in for the handout.
- **Voice:** the course's (or the instructor's, by name), not mine, even though the folder is under `My Work/`. The my-work rule in step 2 doesn't apply.
- **What an ingest makes:** a source card (`source_type: course-document`) and nothing else. No summary page, no concept, glossary, or framework pages, and no appends to existing pages, even where the handout covers an idea a page already has. No backfill (step 5) and no topic-list change (step 6). The report says what was made and that no wiki pages were.
- **No typed links** to or from the card (step 4 and the typing pass skip it), with one exception: once I add the assignment a handout governs (in `Sources/My Work/`), the handout's card gets `applies_to` → that assignment's source card (stored only there), and What It Is names it.

## Raw sources

`Ingestion/Raw/` is my inbox. Nothing in it has a card, page or index entry until ingested.

- **I ingest from Nicrosil's Triage dashboard** ([[Nicrosil#Triage and ingest]]), one tab per source. Nicrosil reads only each file's name, type, size and date, copies the chosen file unchanged to `Ingestion/.selected/`, and the agent reads that copy.
- **The agent never looks in `Raw/`** (`_AGENTS.md`), even during an ingest run.
- **The agent names where the source goes; Nicrosil moves it** (with any text copy) once drafts are written: a `Sources/` subfolder (`Readings`, `Class Notes` or `My Work`) and `Author - Title (Year)`, given in the plan and report and used in citations. If Nicrosil can't move it (say the name is taken; it never overwrites), or I cancel the run, it stays in `Raw/`. The agent never moves, renames or deletes anything there.
- **A source I name in chat** is the fallback: read that file only and follow Orient.
- **`Ingestion/Triage.md` is mine too.** The agent adds sources to it only when I hand them over or name them in chat. It never finds them by looking in `Raw/`.

## Triage

`Ingestion/Triage.md` lists sources waiting to be ingested, in batches, with each batch's status. Not a wiki page. **The agent keeps it current.**

- **A plan, not a record:** the log and each card's Ingest Progress record what was done.
- **Read only the batch you are working on**, plus the status key at the top.
- **When I hand over a set of sources to triage,** the agent adds them to the queue in batches, and lists what it recommends skipping and why. I decide the order and the skips.
- **At the end of an ingest of a queued batch,** delete the batch once fully ingested, verified or not (no done marks or Done section), and note it in the log entry. If part is deferred, keep only that part, marked `[~]`, linking its source card.
- **I can reorder, split, or drop batches at any time;** the agent changes the order only when I ask.
- I check the queue during each health check.
