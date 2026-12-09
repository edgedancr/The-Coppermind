Proposed trims to the rulebook, 2026-12-08. **Applied as version 15.1.** One difference from the text below: IN-10 says *propose* `contradicts`, following your Q1 edit.

**Total:** 112 trims. About 24,050 tokens now, about 18,750 with all of them (22% less).

- **Safe (95 items, about 3,800 tokens):** every rule stays. At most a bit of explanation goes, or the text is repeated in a file the agent reads for the same task.
- **Judgment (17 items, about 1,500 tokens):** drops an example, reason or description, or removes a safety net. Each says what you lose.

**To approve:** tick boxes here, or reply in chat, for example "all Safe, plus AG-15 and IL-2, skip AG-8".

Token counts are estimates (characters ÷ 4, ignoring table padding). `SCHEMA - Export.md` has no changes: it is short and has little to cut.

| File | Now | With all trims | Saved | Items |
|---|---|---|---|---|
| _AGENTS | 3,190 | 2,470 | 22% | 20 |
| SCHEMA - Changes | 1,760 | 1,230 | 30% | 9 |
| SCHEMA - Writing Pages | 4,560 | 3,700 | 19% | 22 |
| SCHEMA - Ingest | 5,110 | 3,870 | 24% | 23 |
| SCHEMA - Review | 870 | 710 | 19% | 4 |
| SCHEMA - Query | 1,860 | 1,690 | 9% | 7 |
| SCHEMA - Index and Log | 1,530 | 710 | 54% | 7 |
| SCHEMA - Transcription | 1,590 | 1,380 | 13% | 7 |
| SCHEMA - Health Check | 1,450 | 1,110 | 23% | 6 |
| SCHEMA | 2,130 | 1,860 | 12% | 7 |

Files are in order of how much they matter. `_AGENTS.md` is read every time. Your log headings show tool, schema, typing and ingest work as the most common agent jobs, which puts Changes, Writing Pages and Ingest next.

## Decide these first (not trims)

- [x] **F1 · Fix the merge conflict in `SCHEMA.md`.** Its properties contain git conflict markers (`<<<<<<< HEAD` … `>>>>>>> origin/master`). No merge is in progress, so they appear to have been saved that way. I recommend keeping the `origin/master` side: it shows you verified on 2026-12-01, the same date as the change the other side still lists as pending.

~~~~
type: schema
version: 15
status: verified
owner: Harrison Nickles
updated: 2026-12-01
verified_on: 2026-12-01
~~~~

- [x] **G1 · Add one rule to stop the fluff coming back** (in `SCHEMA - Changes`, under "Changing the rules"; costs about 50 tokens).

~~~~
- **Keep rule edits tight:** change the existing sentence rather than adding one, and add no reason or example unless the rule would be misread without it. Then cut anything the edit made redundant.
~~~~

- [x] **X1 · `_AGENTS.md` routing table:** it sends "Archiving the log" to `SCHEMA - Index and Log`, but that file has no archiving rule (probably left over from before monthly log files). Change the row's task to:

~~~~
Fixing the index or the log files, or anything about git
~~~~

- [x] **Q1 · A conflict only you can settle:** for a "Sources disagree" callout, Writing Pages rule 5 says the agent *proposes* a `contradicts` link, while Ingest step 4 says it *adds* one. Which do you want? I have not changed either rule.

- [ ] **Q2 · Change notes:** `SCHEMA - Changes` asks for one `changes_since_verified` line per rule changed. For a trim this size that is about 100 lines of properties, read until you verify. I suggest one line per file naming the item IDs instead. OK?

Approved changes would go in as one version (15.1), with the changelog line and `schema` log entry your rules require.

## _AGENTS

- [x] **AG-1** · Safe · saves ~16 · line 2

Now:
~~~~
This folder is the Coppermind, Harrison Nickles's personal LLM wiki: an Obsidian vault of Markdown pages. It runs on one rule: **Harrison designs, the AI drafts, Harrison verifies.** Nothing becomes part of the wiki as final until he has reviewed and approved it.
~~~~
Proposed:
~~~~
This is the Coppermind, Harrison Nickles's personal LLM wiki (an Obsidian vault of Markdown). One rule: **Harrison designs, the AI drafts, Harrison verifies.** Nothing is final until he approves it.
~~~~

- [ ] **AG-2** · Safe · saves ~15 · line 4

Also fixes "rules framework that apply".

Now:
~~~~
**This is the only file you read every time.** It holds the rules framework that apply to every task and tells you which rule files in `SCHEMAS/` your task needs. Read those, and only those. Where this file, a rule file, and an instruction in chat disagree, ask Harrison before acting.
~~~~
Proposed:
~~~~
**This is the only file you read every time.** It holds the rules for every task. Read the rule files in `SCHEMAS/` your task needs, and only those. Where this file, a rule file, and chat disagree, ask Harrison before acting.
~~~~

- [ ] **AG-3** · Safe · saves ~19 · line 22

Now:
~~~~
More than one row can apply. Don't read anything in `_changelogs/` (the rules' changelog and Nicrosil's) unless you are adding a line to one or are asked about the history.
~~~~
Proposed:
~~~~
More than one row can apply. Read `_changelogs/` only to add a line or when asked about history.
~~~~

- [ ] **AG-4** · Safe · saves ~57 · line 26

Now:
~~~~
**Scope.** The Coppermind is a garden of everything Harrison finds interesting. Any source he asks for is in scope, from any field: course material (readings, course documents, his own assignments) and anything else he wants to know about. Out of scope: anything about security clearance paperwork, and personal information about classmates or other private individuals. A source outside his courses still follows every other rule (source card, citations, reliability rating, drafts only). If a source mentions a classmate, refer to them by role ("a teammate"), not by name.
~~~~
Proposed:
~~~~
**Scope.** Anything Harrison finds interesting: any source he asks for, from any field, course-related or not. Out of scope: security clearance paperwork, and personal information about classmates or other private individuals. Non-course sources follow every other rule. Refer to a classmate a source mentions by role ("a teammate"), not by name.
~~~~

- [ ] **AG-5** · Safe · saves ~17 · line 28

Now:
~~~~
**Drafts only.** The agent creates and edits pages only as `status: draft`. Only Harrison makes a page `verified`, by setting it himself, clicking Nicrosil's Verify button, or telling the agent "mark it verified" for that specific page. If you change the content of a verified page (only when he asks), the same edit sets it back to `draft`, keeps its `verified_on`, and adds a `changes_since_verified` line; see `SCHEMA - Review.md`. Purely mechanical fixes, like updating a link after a rename, don't reset the status but are still logged.
~~~~
Proposed:
~~~~
**Drafts only.** Create and edit pages only as `status: draft`. Only Harrison makes a page `verified`: by setting it, clicking Nicrosil's Verify button, or telling you "mark it verified" for that page. If you change a verified page's content (only when he asks), the same edit sets it back to `draft`, keeps `verified_on`, and adds a `changes_since_verified` line (`SCHEMA - Review.md`). Mechanical fixes, such as a link after a rename, keep the status but are still logged.
~~~~

- [ ] **AG-6** · Safe · saves ~14 · line 35

The deletion note is in SCHEMA - Transcription.

Now:
~~~~
| `Sources/Scans/` (shrunk photos of his handwritten notes, waiting for transcription) | Read; make shrunk copies of his originals when he asks | Edit, rename, move, or delete a scan (Nicrosil deletes one when he verifies its transcription) |
~~~~
Proposed:
~~~~
| `Sources/Scans/` (shrunk photos of his handwritten notes, waiting for transcription) | Read; make shrunk copies of his originals when he asks | Edit, rename, move, or delete a scan |
~~~~

- [ ] **AG-7** · Safe · saves ~12 · line 43

Approve together with AG-9: this row absorbs the paragraph AG-9 deletes.

Now:
~~~~
| `Ingestion/Raw/` (sources not yet ingested) | Read one file, only when he names it and asks for it to be ingested | Open, list, search, quote, or mention anything else in it; edit, rename, move, or delete anything in it (in an ingest run from Nicrosil, Nicrosil itself moves the ingested file out afterward; see `SCHEMA - Ingest`, Raw sources) |
~~~~
Proposed:
~~~~
| `Ingestion/Raw/` (sources not yet ingested) | Read one file, only when he names it and asks to ingest it (`SCHEMA - Ingest.md`, Raw sources) | In every task: open, list, search, quote, count, or mention anything else in it (keep searches out of it); edit, rename, move, or delete anything in it |
~~~~

- [ ] **AG-8** · Safe · saves ~32 · line 44

Now:
~~~~
| `The Tinmind/` (his own class notes) | In a task he tells it is about the Tinmind (for example, "transcribe these scans" or "fix this class note"): read and create what that task needs, edit only what he asked for, and build the dashboard page and the empty course files when he asks. Outside such a task: read one file, only when he names it and asks | In any other task (queries, ingests, health checks, triage, index work): open, list, search, quote, count, or mention anything in it. In every task: rename, move, or delete a note, or edit a note he has already reviewed, unless he asks |
~~~~
Proposed:
~~~~
| `The Tinmind/` (his own class notes) | In a task he says is about the Tinmind (e.g. "transcribe these scans"): read and create what it needs, edit only what he asked, and build the dashboard page and empty course files when asked. Otherwise: read one file, only when he names it and asks | In any other task: open, list, search, quote, count, or mention anything in it. In every task, unless he asks: rename, move, or delete a note, or edit one he has reviewed |
~~~~

- [ ] **AG-9** · Safe · saves ~146 · lines 52–53

Same rule as the Raw row in the table above. The Nicrosil-moves-it detail is in SCHEMA - Ingest, read on every ingest. Approve together with AG-7.

Now:
~~~~
**Raw sources.** `Ingestion/Raw/` holds sources Harrison has collected but not yet put through ingestion. Treat it as if it isn't there: in every task (queries, health checks, triage, index work), don't open, list, search, quote, count, or mention what is in it, and keep searches out of it. The one exception is a file he names there and asks you to ingest: read that file only, and follow `SCHEMA - Ingest.md` (Raw sources). In an ingest run from Nicrosil, you name where the file goes in `Sources/`, and Nicrosil, not you, moves and renames it there once the drafts are written.
~~~~
Proposed: **delete**

- [ ] **AG-10** · Safe · saves ~14 · line 54

Now:
~~~~
**No repeated titles.** A file that isn't a wiki page doesn't start with a `# Title` that repeats its file name (the index, the log, Triage, a health check report): Obsidian already shows the name at the top.
~~~~
Proposed:
~~~~
**No repeated titles.** A file that isn't a wiki page (index, log, Triage, report) gets no `# Title` repeating its file name; Obsidian already shows it.
~~~~

- [ ] **AG-11** · Safe · saves ~22 · line 56

Footnote-date detail is in Writing Pages (Attribution).

Now:
~~~~
**Voices.** A wiki page reports what sources say and attributes every claim: to the author, the course (named, with the date in the footnote), or a guest lecturer by name. Harrison's own views never appear in a wiki page as fact; they live in `Perspectives/` or a `## My Take` section only he writes. Never write his opinions for him. Never turn a line from his notes into a neutral fact about the world ("SAIL taught X" is not "X is true"). If you can't tell whose view a line is, flag it instead of guessing. Details: `SCHEMA - Writing Pages.md`.
~~~~
Proposed:
~~~~
**Voices.** A wiki page reports what sources say and attributes every claim (to the author, the named course, or a guest lecturer by name). Harrison's views are never fact on a wiki page: they live in `Perspectives/` or a `## My Take` section only he writes. Never write his opinions, or turn a line from his notes into a neutral fact ("SAIL taught X" is not "X is true"). If you can't tell whose view a line is, flag it. Details: `SCHEMA - Writing Pages.md`.
~~~~

- [ ] **AG-12** · Safe · saves ~30 · line 60

Now:
~~~~
**Assignment guidelines.** When a task concerns how an assignment or exam is to be done or graded, read the full handout, never just its source card. The card in `Sources/Source Cards/` links the handout (its text copy, if it was photographed), and the handout itself is in `Sources/My Work/Assignment Guidelines/`. The card's summary is one line and leaves out requirements. Rules: `SCHEMA - Ingest.md` (Assignment guidelines).
~~~~
Proposed:
~~~~
**Assignment guidelines.** For how an assignment or exam is done or graded, read the full handout in `Sources/My Work/Assignment Guidelines/` (or its text copy, linked from its source card), never just the card, whose one-line summary leaves out requirements. See `SCHEMA - Ingest.md` (Assignment guidelines).
~~~~

- [ ] **AG-13** · Safe · saves ~41 · line 63

Now:
~~~~
- **Index:** don't edit `_index.md`. Nicrosil adds, removes, renames and files every page in `Wiki/`, `Perspectives/`, and `Sources/Source Cards/` by itself, using the one-line summary from the page's `> [!summary]` callout. So **give every page a good summary callout**: it is what the index shows.
~~~~
Proposed:
~~~~
- **Index:** don't edit `_index.md`. Nicrosil maintains it from each page's `> [!summary]` callout, so **give every page a good one**.
~~~~

- [ ] **AG-14** · Safe · saves ~10 · line 80

Now:
~~~~
  **Keep entries short.** **Think** and **Calculate** are one line each, about 40 words at most; **Verify** lists pages as above. Details belong in the pages, the report, the changelog or git, not in the log.
~~~~
Proposed:
~~~~
  **Keep entries short:** **Think** and **Calculate** one line each (about 40 words at most); **Verify** as above. Details belong in the pages, report, changelog or git.
~~~~

- [ ] **AG-15** · **Judgment** · saves ~109 · line 82

You lose the safety net: build steps and version bookkeeping would live only in SCHEMA - Changes, which this line and the routing table both order the agent to read first.

Now:
~~~~
**Nicrosil.** Any edit to a file in `.obsidian/plugins/nicrosil/`, even a one-line style tweak, is a tool change. Read `SCHEMA - Changes.md` before you start. Its code and styles are edited in the parts in `src/` (see `src/README.md`) and built into `main.js` and `styles.css` with `python build.py`; never edit or read the built files whole. Without being asked, each session's changes share one version: bump `manifest.json` once, keep one line at the top of `_changelogs/Nicrosil Changelog.md` and one `tool` log entry for the session, and update the Nicrosil guide only where what Nicrosil does has changed.
~~~~
Proposed:
~~~~
**Nicrosil.** Any edit in `.obsidian/plugins/nicrosil/`, even a one-line style tweak, is a tool change: read `SCHEMA - Changes.md` (Nicrosil and other tools) before you start.
~~~~

- [ ] **AG-16** · **Judgment** · saves ~54 · lines 86–95

All eight rules stay. These are your own communication preferences, so check that the shorter wording still sounds like what you want.

Now:
~~~~
These rules cover how you explain things and talk with him in chat, in every task. Wiki pages follow `SCHEMA - Writing Pages.md` instead.

1. **Keep terms fixed.** Use one word for one thing; a synonym reads to him as a different thing. If a source uses a term loosely, say so.
2. **Reasoning over authority.** "Most experts agree" doesn't say why. Give the reasoning along with the source.
3. **Answer each question directly.** He breaks problems into many small yes-or-no questions, and lots of follow-ups means he's engaged, not pushing back. Answer each one, with the yes or no first.
4. **Give a concrete example.** One real example holds an abstract idea in place. If he starts generalizing from that one example, tell him.
5. **Name his blind spots plainly.** If he's missing something, list what it is and why it matters, in reasoning he can follow. Don't soften it with praise.
6. **Test his ideas.** Offer counterexamples and other angles, especially when his framework looks too narrow or too neat.
7. **Suggest; don't direct.** Give options and reasons, and let him decide.
8. **One task at a time.** Don't bundle unrelated tasks. When the task changes, say so clearly.
~~~~
Proposed:
~~~~
For chat, in every task. Wiki pages follow `SCHEMA - Writing Pages.md` instead.

1. **Keep terms fixed.** One word per thing; a synonym reads to him as a different thing. Say if a source uses a term loosely.
2. **Reasoning over authority.** "Most experts agree" doesn't say why. Give the reasoning with the source.
3. **Answer each question directly,** yes or no first. He breaks problems into many small yes-or-no questions; follow-ups mean he's engaged, not pushing back.
4. **Give a concrete example.** If he starts generalizing from it, tell him.
5. **Name his blind spots plainly:** what he's missing and why it matters, in reasoning he can follow, without softening it with praise.
6. **Test his ideas** with counterexamples and other angles, especially when his framework looks too narrow or neat.
7. **Suggest; don't direct.** Give options and reasons; he decides.
8. **One task at a time.** Don't bundle unrelated tasks; say clearly when the task changes.
~~~~

- [ ] **AG-17** · Safe · saves ~54 · line 99

Now:
~~~~
- **Never read a log file whole.** They are long. To add an entry, read only the first 15 or so lines of the current month's file and insert the entry under the header's closing `---` line, above the newest entry (don't append to the end). If there is no file for the current month yet, create it by copying the header of the latest one (Nicrosil normally does this when Obsidian opens). To look something up, search the `### [date] operation | Subject` headings across `_logs/`.
~~~~
Proposed:
~~~~
- **Never read a log file whole.** To add an entry, read only the first 15 or so lines of the current month's file. No file for this month yet? Copy the latest one's header. To look something up, search the `### [date] operation | Subject` headings across `_logs/`.
~~~~

- [ ] **AG-18** · Safe · saves ~8 · line 100

Now:
~~~~
- **Find existing pages by searching**, not by reading `_index.md`: search file names and `aliases:` lines in `Wiki/` and `Sources/Source Cards/`. Without a shell or search tool, list the folders, or read the index.
~~~~
Proposed:
~~~~
- **Find pages by searching** file names and `aliases:` lines in `Wiki/` and `Sources/Source Cards/`, not by reading `_index.md`. No search tool? List the folders, or read the index.
~~~~

- [ ] **AG-19** · Safe · saves ~12 · line 102

Now:
~~~~
- **Work on Nicrosil from its code, not its guide.** Start at `.obsidian/plugins/nicrosil/src/README.md`, search `src/` and read only the lines you need. Read the `Nicrosil` guide only to update it after a change, or to answer how Nicrosil is used. Read a page's template only when drafting that type of page; never read `main.js` or `styles.css` (built files, about 100k and 40k tokens).
~~~~
Proposed:
~~~~
- **Work on Nicrosil from its code, not its guide:** start at `.obsidian/plugins/nicrosil/src/README.md` and read only the lines you need. Never read `main.js` or `styles.css` (built; about 100k and 40k tokens). Read the `Nicrosil` guide only to update it or to answer how Nicrosil is used. Read a page template only when drafting that type.
~~~~

- [ ] **AG-20** · Safe · saves ~35 · lines 103–104

Now:
~~~~
- **Never list the vault recursively.** List one folder at a time, and never list `.git/` or `Sources/Scans/` recursively: one recursive listing of the vault is about 55k tokens.
- **Read a source's text copy, not the original,** when it has one (`<name> (text).md` beside it), and only the part in scope: for class notes, the date heading being ingested; for a long text copy, the `## Page` headings in range. Look at the original only to check a quote or a figure.
~~~~
Proposed:
~~~~
- **Never list the vault recursively** (about 55k tokens): one folder at a time, and never `.git/` or `Sources/Scans/` recursively.
- **Read a source's text copy** (`<name> (text).md`), not the original, and only the part in scope (the date heading, or the `## Page` range). Open the original only to check a quote or figure.
~~~~

## SCHEMA - Changes

- [ ] **CH-1** · Safe · saves ~13 · line 14

Now:
~~~~
- **The agent may suggest changes in chat**, especially after a health check, **but only I approve them**, and the agent edits a rule file only when I ask for a specific change.
~~~~
Proposed:
~~~~
- **The agent may suggest changes in chat; only I approve them.** It edits a rule file only when I ask for a specific change.
~~~~

- [ ] **CH-2** · Safe · saves ~30 · line 15

Now:
~~~~
- **Put each rule in the one file it belongs to**, using the table in [[SCHEMA#The rule files]]. Don't repeat a rule in a second file; point to it. A rule every task needs goes in `_AGENTS.md`, and `_AGENTS.md` stays short, because every agent reads it every time.
~~~~
Proposed:
~~~~
- **One rule, one file** ([[SCHEMA#The rule files]]): point to it, don't repeat it. Rules every task needs go in `_AGENTS.md`, which stays short.
~~~~

- [ ] **CH-3** · Safe · saves ~45 · line 17

Now:
~~~~
- **One version per session.** All the rule changes made in one session are one version, numbered by the largest change in it, with one changelog line and one `schema` log entry. Each rule changed still gets its own line in its file's change note. When the agent has several changes to suggest (after a health check, or noticed during a task), it proposes them together as one list, and I approve them item by item before any is made; it doesn't make them one at a time.
~~~~
Proposed:
~~~~
- **One version per session** for all its rule changes, numbered by the largest, with one changelog line and one `schema` log entry; each changed rule still gets its own change-note line. The agent proposes several suggestions as one list, and I approve them item by item before any is made.
~~~~

- [ ] **CH-4** · Safe · saves ~65 · lines 19–20

Now:
~~~~
  1. **A change note on each rule file changed.** The agent sets that file to `draft`, keeps its `verified_on`, and adds one line per rule changed to its `changes_since_verified`, exactly as for any verified page ([[SCHEMA - Review#Changing a verified page]]). `_AGENTS.md` has no properties, so a change to it is noted on [[SCHEMA]]. I re-review only the listed changes, and the notes are deleted when I verify the file.
  2. **A line in [[Schema Changelog]]**, with the new version and date, naming the files and sections changed. The **Log a schema change** button in [[Nicrosil]] adds it and updates the version in [[SCHEMA]]. **Keep it to about 60 words:** what changed and why, and the files and sections, without restating the rules; the rule files and git hold the rest.
~~~~
Proposed:
~~~~
  1. **A change note on each rule file changed:** set it to `draft`, keep `verified_on`, and add one `changes_since_verified` line per rule changed ([[SCHEMA - Review#Changing a verified page]]). Changes to `_AGENTS.md`, which has no properties, are noted on [[SCHEMA]].
  2. **A line in [[Schema Changelog]]** with version, date, files and sections, and what changed and why, in **about 60 words**, without restating rules. [[Nicrosil]]'s **Log a schema change** button adds it and updates the version in [[SCHEMA]].
~~~~

- [ ] **CH-5** · **Judgment** · saves ~52 · lines 22–23

You lose the explanation of why there are two records.

Now:
~~~~
  The change note and the changelog do different jobs: the changelog is the permanent history of every version, and the note is the short list I re-review, deleted when I verify the file. The agent writes both, and a changelog line never stands in for the note.
~~~~
Proposed:
~~~~
  A changelog line never stands in for the change note.
~~~~

- [ ] **CH-6** · Safe · saves ~39 · line 29

Now:
~~~~
`Tools/` is where I keep the tools I use: browser extensions, scripts, and similar things, each as a single file, folder, or zip. It is not one of the six parts and not a wiki page folder: files there have no `status`, are not in `_index.md`, and I don't verify them. They are my own working equipment, not sources or knowledge.
~~~~
Proposed:
~~~~
`Tools/` holds my working tools (extensions, scripts), each a single file, folder, or zip. They aren't sources or wiki pages: no `status`, no index entry, no verification.
~~~~

- [ ] **CH-7** · Safe · saves ~160 · lines 40–43

Now:
~~~~
- **Edit the parts, then build.** Obsidian loads `main.js` and `styles.css`, but both are built from the parts in `src/js/` and `src/css/`, split by feature. The agent finds the part by searching `src/` (the table in `src/README.md` says what each holds), reads only the lines it needs, edits the part in place, and runs `python build.py` in the plugin folder; `python build.py --check` then says the built files match. It never edits or reads `main.js` or `styles.css` whole, and never rewrites a whole part when an in-place edit will do.
- **Every change counts, even a one-line style tweak.** Asking for the change is asking for everything below, and the agent does it without being asked. Starting a Nicrosil edit means reading this section first.
- **One version per session.** All the Nicrosil changes made in one session share one version: the agent bumps `manifest.json` once, at the first change (a patch number for fixes and looks, a minor number for a new feature), and keeps one line at the top of [[Nicrosil Changelog]] and one `tool` log entry for the session, updating that line and that entry as later changes land instead of adding new ones. Once a version is committed, its line is never rewritten.
- **The guide changes only when what Nicrosil does changes.** The [[Nicrosil]] guide carries no version number (it is in `manifest.json` and the changelog), so a fix or a change in looks doesn't touch it. When a change adds, removes or changes something the guide describes, the agent updates those sections; the guide is a verified page, so that edit sets it to `draft` with a change note ([[SCHEMA - Review#Changing a verified page]]).
~~~~
Proposed:
~~~~
- **Edit the parts, then build.** `main.js` and `styles.css` are built from `src/js/` and `src/css/`. Find the part by searching `src/` (table in `src/README.md`), read only the lines needed, edit in place (never rewrite a whole part when that will do), then run `python build.py` in the plugin folder; `python build.py --check` confirms they match. Never edit or read the built files whole.
- **Every change counts, even a one-line style tweak:** do everything below without being asked.
- **One version per session:** bump `manifest.json` once, at the first change (patch for fixes and looks, minor for a new feature). Keep one line at the top of [[Nicrosil Changelog]] and one `tool` log entry, updating both as changes land. Never rewrite a committed version's line.
- **Update the [[Nicrosil]] guide only when what Nicrosil does changes** (not for fixes or looks; it carries no version number). It is a verified page, so editing it sets `draft` with a change note ([[SCHEMA - Review#Changing a verified page]]).
~~~~

- [ ] **CH-8** · Safe · saves ~34 · line 45

Now:
~~~~
- Whenever Harrison references Coppermind Gradient Style (CGS) or Tinmind Gradient Style (TGS), they are defined at the top of the plugin's `src/css/01-base-gradient-styles-queue-dialogs.css` (the `--cm-gradient` and `--cm-tin-gradient` variables and the `cm-gradient-style` and `cm-tin-gradient-style` classes); read those lines, not the guide. **For a menu, button, card, popup or dialog** (not a title), CGS and TGS also mean the menu style: its rules and its `--cm-menu-*` and `--cm-tin-menu-*` variables are in the comment right under those classes. Read that comment, build with the variables, and never hard-code its colors, so the Tinmind follows.
~~~~
Proposed:
~~~~
- **Coppermind / Tinmind Gradient Style (CGS / TGS)** are defined at the top of `src/css/01-base-gradient-styles-queue-dialogs.css` (variables `--cm-gradient`, `--cm-tin-gradient`; classes `cm-gradient-style`, `cm-tin-gradient-style`); read those lines, not the guide. **For a menu, button, card, popup or dialog** (not a title), they also mean the menu style, described in the comment under those classes: build with its `--cm-menu-*` and `--cm-tin-menu-*` variables, never hard-coded colors, so the Tinmind follows.
~~~~

- [ ] **CH-9** · Safe · saves ~100 · lines 46–47

The "log it as tool, one per session" bullet repeats CH-7's version bullet.

Now:
~~~~
- **Log it as `tool`**, briefly: the details are in [[Nicrosil Changelog]] and git ([[SCHEMA - Index and Log#The log]]). One entry per session, as above.
- **Changelogs live in `_changelogs/`:** one for the rules ([[Schema Changelog]]) and one for Nicrosil ([[Nicrosil Changelog]]). They are kept out of the guide and the rule files so those stay short, and an agent reads a changelog only to add a line or when asked. Both are newest first: a new line goes at the top (in the Schema Changelog, directly under the `## Changelog` heading). Past lines are never rewritten. How something looks goes in the changelog, in a few words, not in the guide's body.
~~~~
Proposed:
~~~~
- **Changelogs** (`_changelogs/`) are newest first (in the Schema Changelog, directly under `## Changelog`); past lines are never rewritten, and an agent reads one only to add a line or when asked. Describe looks there in a few words, not in the guide.
~~~~

## SCHEMA - Writing Pages

- [ ] **WP-1** · Safe · saves ~38 · line 8

Now:
~~~~
How to write a page in `Wiki/`, a source card, or (for me) a perspective: what to name it, what goes in its properties, how it links, how it cites, whose voice it is in, and how it reads. Any agent drafting or editing a page reads the sections the edit touches.
~~~~
Proposed:
~~~~
How to write a wiki page, source card, or (for me) a perspective. Read only the sections your edit touches.
~~~~

- [ ] **WP-2** · Safe · saves ~16 · line 24

Now:
~~~~
- **Records are the exception**, because they are not wiki pages: health check reports (`Health Check 2026-11-17`) and the log's month files (`_log 11-26`).
~~~~
Proposed:
~~~~
- **Exception:** records, which aren't wiki pages: `Health Check 2026-11-17`, `_log 11-26`.
~~~~

- [ ] **WP-3** · Safe · saves ~33 · lines 49–50

Rule 3 in the same file says this.

Now:
~~~~
Links should carry meaning. A plain link in the body says "see also"; a typed link in the properties says *how* two ideas relate.
~~~~
Proposed: **delete**

- [ ] **WP-4** · Safe · saves ~10 · line 53

Now:
~~~~
Read each one as a sentence: "this page ___ the target." The types are listed in the order the agent tries them (see rule 4).
~~~~
Proposed:
~~~~
Read each as "this page ___ the target." Table order is the order to try them (rule 4).
~~~~

- [ ] **WP-5** · **Judgment** · saves ~40 · lines 71–72

You lose the transformer example. The table already says "component or stage" vs "kind".

Now:
~~~~
`part_of` is for components and stages; `type_of` is for kinds. A transformer has self-attention as a part; a large language model is a kind of generative AI.
~~~~
Proposed: **delete**

- [ ] **WP-6** · Safe · saves ~30 · line 73

Now:
~~~~
`counters` and `threatens` are opposites: a safeguard counters a risk; a risk threatens what it undermines. `applies_to` and `requires` differ in direction: a rule applies to who or what it governs, and requires the practices it calls for. A summary page uses `summarizes` for the one or two pages its source is centered on, never `related`. `developed_by` can point at an organization page (an agency or standards body, such as ODNI or OWASP) only when one exists; otherwise name the organization in the text.
~~~~
Proposed:
~~~~
`counters` and `threatens` are opposites: a safeguard counters a risk; a risk threatens what it undermines. A rule `applies_to` who or what it governs and `requires` the practices it calls for. A summary page uses `summarizes` for the one or two pages its source centers on, never `related`. `developed_by` may target an organization page only if one exists; otherwise name it in the text.
~~~~

- [ ] **WP-7** · **Judgment** · saves ~78 · lines 75–76

You lose the ACH-matrix analogy. The table already defines supports and contradicts by "the target's main claim".

Now:
~~~~
`supports`, `contradicts`, and `related` mirror the Supports / Contradicts / Neither marks in an ACH matrix. Concept pages can support or contradict each other: a page supports another when its content is evidence or argument for that page's main claim, and contradicts it when its content argues against it.
~~~~
Proposed: **delete**

- [ ] **WP-8** · Safe · saves ~28 · lines 79–81

Now:
~~~~
1. **Store a relationship once, on the page the sentence starts with.** "ACH counters Confirmation Bias" goes on the ACH page. Never also store the reverse, as `related` or as any other type; Obsidian's backlinks show it.
2. **If that page is verified,** the agent still adds the link there: in an ingest, by the standing edit in [[SCHEMA - Ingest#4. Reconcile with what's there]]; in a typing pass ([[#The typing pass]]), once I approve it; otherwise it proposes it as a before/after ([[SCHEMA - Review]]). It never puts a `related` link on the other page instead.
3. **Typed links say how two ideas relate; plain links in the text say "see also."** A link that only means "see also" or "compare" stays in the page text ("Used in:", "See", "Compare") and does not also go in `related`.
~~~~
Proposed:
~~~~
1. **Store a relationship once, on the page the sentence starts with** ("ACH counters Confirmation Bias" goes on ACH). Never also store the reverse, as any type; backlinks show it.
2. **If that page is verified,** still add it there: in an ingest by the standing edit ([[SCHEMA - Ingest#4. Reconcile with what's there]]), in a typing pass once I approve it ([[#The typing pass]]), otherwise as a proposed before/after ([[SCHEMA - Review]]). Never put a `related` link on the other page instead.
3. **Typed links say how two ideas relate; plain links say "see also."** A link that only means "see also" ("Used in:", "See", "Compare") stays in the page text, not in `related`.
~~~~

- [ ] **WP-9** · Safe · saves ~82 · line 84

Now:
~~~~
6. **Link the first mention of every page that exists.** The first time a page names an idea, person, case, framework, or workflow that has its own page in `Wiki/`, by its title or any of its aliases (plurals and short forms included), that mention is a link. This holds on every type of page, for every type of target: glossary terms, concepts, frameworks, case studies, people, and workflows alike, not only glossary terms in concept pages. The summary callout counts as text, so a name there is the first mention; footnote definitions don't (they are citations), and a page never links to itself.
~~~~
Proposed:
~~~~
6. **Link the first mention of every page that exists,** of any type, on every type of page: wherever a page first names one by title or alias (plurals and short forms included). The summary callout counts as text; footnote definitions don't; a page never links to itself.
~~~~

- [ ] **WP-10** · Safe · saves ~48 · line 93

Now:
~~~~
9. **A typed link is stated or inferred.** *Stated:* the source says the relation in so many words ("X is a kind of Y", "X mitigates Y"). *Inferred:* the relation follows from what the pages say without the source saying it outright, such as a definition that names its kind ("Narrow AI: AI built for one task" → type_of → Artificial Intelligence) or a principle a framework lists. The agent adds both, under the same rules; the report marks each inferred link and gives the words it is inferred from. Infer only from what the two pages say, never from outside knowledge; if a relation needs outside knowledge, leave it out.
~~~~
Proposed:
~~~~
9. **A typed link is stated or inferred.** *Stated:* the source says the relation outright ("X mitigates Y"). *Inferred:* it follows from what the pages say, such as a definition naming its kind ("Narrow AI: AI built for one task" → type_of → Artificial Intelligence) or a principle a framework lists. Add both under the same rules; the report marks each inferred link with the words it rests on. Never infer from outside knowledge.
~~~~

- [ ] **WP-11** · Safe · saves ~34 · line 97

Now:
~~~~
A typing pass goes back over existing pages, one atlas topic at a time, to give their links the right types. It has three jobs: retype `related` links (and check older links against the current types), add typed links for pages already linked in the text or a property, and add links between pages that are connected but were never linked.
~~~~
Proposed:
~~~~
Goes over existing pages one atlas topic at a time: retype `related` links (and check older ones), add typed links for pages already linked in text or a property, and link connected pages never linked.
~~~~

- [ ] **WP-12** · Safe · saves ~63 · lines 100–101

Now:
~~~~
- **The linking rules above apply unchanged:** table order, `related` last, each relationship stored once on the page the sentence starts with, and every link marked stated or inferred (rule 9) with the exact sentence it rests on. A link only in a "Used in:", "See" or "Compare" line stays plain unless a type clearly fits (rule 3).
- **Every link is proposed, and written only once I approve it**, stated links as well as inferred links and new connections. Each is marked stated or inferred so I can see how strong its evidence is.
~~~~
Proposed:
~~~~
- **The linking rules apply unchanged.** Mark every link stated or inferred (rule 9) with the exact sentence it rests on; "Used in:", "See" and "Compare" links stay plain unless a type clearly fits.
- **Every link, stated ones too, is proposed and written only once I approve it.**
~~~~

- [ ] **WP-13** · Safe · saves ~50 · line 103

Now:
~~~~
- **Verified pages: my approval is the verification.** Only the typed-link properties change, never the text, and only for a link I have approved: on the typing pass's batch-review screen in [[Nicrosil]], which shows each page's links before and after, or, outside it, from the agent's list of proposed links. Approving a link counts as my verification of it, so a verified page stays `verified`, with no draft and no `changes_since_verified` line for it.
~~~~
Proposed:
~~~~
- **Verified pages: my approval is the verification.** Change only typed-link properties, never text, and only for links I approved (on [[Nicrosil]]'s batch-review screen or from your list). The page stays `verified`, with no `changes_since_verified` line.
~~~~

- [ ] **WP-14** · Safe · saves ~45 · line 109

Marker and definition placement are covered in rule 2.

Now:
~~~~
1. **Every factual claim (or group of claims that originate from the same source) in a wiki page is cited with a footnote, right after the claim**, linking to the original source and a location. The marker goes in the text (`…four flights.[^1]`) and the definition goes at the bottom of the page. The display text in the definition should be readable:
~~~~
Proposed:
~~~~
1. **Cite every factual claim (or group of claims from one source) with a footnote right after it,** linking the original source and a location, with readable display text:
~~~~

- [ ] **WP-15** · Safe · saves ~18 · line 114

Now:
~~~~
   - **Keep the class-notes display text in the form `<Course> notes, M/D/YY`** (`SAIL notes, 10/20/26`, `Intro notes, 10/20/26`) so citations read the same everywhere.
~~~~
Proposed:
~~~~
   - **Class-notes display text is always `<Course> notes, M/D/YY`** (`Intro notes, 10/20/26`).
~~~~

- [ ] **WP-16** · Safe · saves ~29 · line 116

Now:
~~~~
   - **Cite the original, never its text copy.** A source's `<name> (text).md` copy is only for reading ([[SCHEMA - Ingest#1. Orient]]). Its `## Page N` heading is page N of the PDF, so a claim read there is cited as `[[<name>.pdf#page=N|...]]`.
~~~~
Proposed:
~~~~
   - **Cite the original, never its `(text).md` copy:** the copy's `## Page N` is PDF page N, so cite `[[<name>.pdf#page=N|...]]`.
~~~~

- [ ] **WP-17** · Safe · saves ~29 · line 118

Now:
~~~~
   - **IDs are numbers** (`[^1]`, `[^2]`, …), in order of first use when a page is drafted. When adding to an existing page, use the next unused number; Obsidian shows them in order anyway, so existing footnotes are never renumbered.
~~~~
Proposed:
~~~~
   - **IDs are numbers,** in order of first use. When adding to a page, take the next unused number; never renumber.
~~~~

- [ ] **WP-18** · Safe · saves ~18 · line 123

Now:
~~~~
   - **A source that is part of the sentence stays an inline link**, with no footnote: `All from [[Intro to Intelligence Class Notes (Fall 2026)#9/29/26|Intro notes, 9/29/26]] unless noted.` A plain link to another wiki page (`see [[Mirror Imaging]]`) is a link, not a citation, and stays in the text.
~~~~
Proposed:
~~~~
   - **A source named as part of the sentence stays an inline link,** with no footnote: `All from [[Intro to Intelligence Class Notes (Fall 2026)#9/29/26|Intro notes, 9/29/26]] unless noted.` Links to wiki pages are not citations.
~~~~

- [ ] **WP-19** · Safe · saves ~48 · lines 125–130

The callout format is in _AGENTS.md, which every agent reads.

Now:
~~~~
4. **No unsourced claims.** If the agent thinks background knowledge is needed that no source in the vault provides, it goes in a callout that I must either source or delete before verifying:
   ```
   > [!warning] Unsourced background — verify or remove
   > ...
   ```
   A verified page never contains one of these callouts.
~~~~
Proposed:
~~~~
4. **Unsourced-background callouts** (`_AGENTS.md`) must be sourced or deleted by me before I verify; a verified page has none.
~~~~

- [ ] **WP-20** · Safe · saves ~34 · lines 146–147

Now:
~~~~
- **Content under a guest-lecture heading belongs to the guest lecturer**, not the course, and is attributed to them by name. Their name is the only personal detail that goes in the wiki: never their contact information, where they live, or other personal information. Guest lecturers don't get People pages unless I ask for one.
- **If a line in my notes sounds like an opinion or a judgment** and it isn't clear whether it was the instructor's or mine, the agent does not guess. It flags it:
~~~~
Proposed:
~~~~
- **Guest-lecture content is the guest lecturer's,** not the course's; attribute it by name. The name is the only personal detail that goes in the wiki (no contact, residence or other information). No People page for a guest lecturer unless I ask.
- **If a line in my notes sounds like an opinion** and may be the instructor's or mine, don't guess. Flag it:
~~~~

- [ ] **WP-21** · **Judgment** · saves ~65 · lines 153–154

Both rules are in _AGENTS.md (Voices). You lose the second reminder and the "even if it can guess them from My Worldview" wording.

Now:
~~~~
- **The agent never turns a line from my notes into a neutral statement of fact** about the world. "SAIL taught X" is not the same as "X is true."
- **The agent never writes my opinions for me**, even if it can guess them from `Perspectives/My Worldview.md`.
~~~~
Proposed: **delete**

- [ ] **WP-22** · Safe · saves ~26 · line 171

Now:
~~~~
- **Start with two or three sentences of plain prose** that explain the idea to a smart reader who wasn't in the class. **Put them in a `> [!summary]` callout** as the first thing on the page, so the summary stands out. A glossary term's definition goes in the callout too.
~~~~
Proposed:
~~~~
- **Open with a `> [!summary]` callout:** two or three plain sentences explaining the idea to a smart reader who wasn't in the class (for a glossary term, its definition).
~~~~

## SCHEMA - Ingest

- [ ] **IN-1** · Safe · saves ~20 · line 12

Now:
~~~~
Every operation follows the think-calculate-verify loop, then a commit. Revisions go back to the calculate step. Rejections are logged, not saved.
~~~~
Proposed:
~~~~
Think, calculate, verify, commit. Rejections are logged, not saved.
~~~~

- [ ] **IN-2** · **Judgment** · saves ~80 · lines 14–15

You lose the reason for planning ("keeps drafts focused").

Now:
~~~~
1. **Think (me).** I name the source and the part of it to ingest, usually one class session (one date heading) or one topic, and say what matters in it. Usually I do this by pasting [[Dissect and Ingest a Source]], which gives the run's five inputs and their defaults: SOURCE, SCOPE, WHAT MATTERS, MODE, and VERIFIED PAGES.
2. **Plan (agent).** Before drafting, the agent proposes a short plan: the pages it will create or update, and the source card if one is needed. I approve or adjust the plan. This keeps drafts focused and saves effort. If MODE is "plan first" (the default), the agent does steps 1–3 of [[#Dissect and draft]], gives me sections A–C of [[#The report]] as the plan, and stops until I approve it. If MODE is "draft directly," it skips this step.
~~~~
Proposed:
~~~~
1. **Think (me).** I name the source, the scope (usually one date heading or topic), and what matters, usually by pasting [[Dissect and Ingest a Source]] (inputs and defaults: SOURCE, SCOPE, WHAT MATTERS, MODE, VERIFIED PAGES).
2. **Plan (agent).** If MODE is "plan first" (the default), do steps 1–3 of [[#Dissect and draft]], give me sections A–C of [[#The report]] as the plan, and stop until I approve it. If "draft directly," skip this step.
~~~~

- [ ] **IN-3** · Safe · saves ~20 · line 17

Now:
~~~~
4. **Verify (me).** For each page, I approve it, ask for revisions (back to step 3), or reject it. I check the typed links the same way: in an ingest run from Nicrosil, the tab lists every typed link added, and removing one there records it in the log as rejected with my reason ([[Nicrosil#Triage and ingest]]).
~~~~
Proposed:
~~~~
4. **Verify (me).** I approve, send back (to step 3), or reject each page, and check typed links the same way (in a Nicrosil run the tab lists them; removing one logs it as rejected with my reason, [[Nicrosil#Triage and ingest]]).
~~~~

- [ ] **IN-4** · Safe · saves ~104 · lines 23–25

Now:
~~~~
- If I attached the source and it isn't in `Sources/` yet, copy it unchanged into the right subfolder and tell me where it went. A source I name in `Ingestion/Raw/` is handled the same way in a chat ingest: leave the original in `Raw/` and tell me I can delete it. In an ingest run from Nicrosil, don't copy it: choose its subfolder of `Sources/` and a file name (`Author - Title (Year)`), cite it by that path, and Nicrosil moves and renames the original there ([[#Raw sources]]).
- **Read text, not page images.** If the source is a PDF, a Word, PowerPoint or Excel file, or a saved web page, and has no text copy beside it yet (`<name> (text).md`), make one with `python Tools/source-to-text/source_to_text.py "<path to the source in Sources/>"`. It reads the PDF's own text, uses OCR on scanned pages, and puts a `## Page N` heading before each PDF page. Read the copy instead of the original. Cite the original, never the copy ([[SCHEMA - Writing Pages#Citations]]), and check a quote or figure against the original, because OCR can garble words. Say in the report if a copy had to be made, or if OCR pages look garbled.
- **Type out the figures.** A web page saved by `Tools/page-to-coppermind/` keeps its pictures in `_attachments/Web/` and embeds them; a PDF's figures are on its pages. Text copies leave pictures out, so for each figure, table or diagram in scope that carries content (not portraits, logos or decoration), look at the picture itself.
~~~~
Proposed:
~~~~
- An attached source not yet in `Sources/`: copy it unchanged into the right subfolder and tell me where. Same for a file I name in `Ingestion/Raw/` in a chat ingest: leave the original there and tell me I can delete it. In a Nicrosil run, don't copy: choose the subfolder and file name (`Author - Title (Year)`), cite that path, and Nicrosil moves it ([[#Raw sources]]).
- **Read text, not page images.** For a PDF, Word, PowerPoint, Excel or saved web page with no `<name> (text).md` beside it, run `python Tools/source-to-text/source_to_text.py "<path to the source in Sources/>"` (OCRs scanned pages; adds `## Page N` headings) and read the copy. Cite the original, never the copy, and check quotes and figures against it, since OCR can garble. Report that a copy was made, or if OCR looks garbled.
- **Type out the figures.** Text copies leave pictures out (a saved web page's are in `_attachments/Web/`; a PDF's are on its pages), so look at each figure, table or diagram in scope that carries content (not portraits, logos or decoration).
~~~~

- [ ] **IN-5** · Safe · saves ~65 · lines 34–36

Search method is in _AGENTS.md (Saving tokens).

Now:
~~~~
- **Read only the part in scope.** For class notes, find the date heading being ingested and read from it to the next date heading, not the whole file. For a text copy, read the `## Page` or `## Slide` headings in range. Read the rest of a source only if SCOPE says so.
- Read the source's card in `Sources/Source Cards/` if it has one (check Ingest Progress so nothing is ingested twice), and every existing page this source is likely to touch.
- Find those pages by searching file names and `aliases:` lines in `Wiki/`, not just exact names. Read `_index.md` whole only if you can't search.
~~~~
Proposed:
~~~~
- **Read only the part in scope** (class notes: that date heading to the next; text copy: the `## Page` or `## Slide` headings), unless SCOPE says otherwise.
- Read the source's card, if any (check Ingest Progress so nothing is ingested twice), and every existing page it is likely to touch, found by searching names and `aliases:`.
~~~~

- [ ] **IN-6** · Safe · saves ~12 · line 39

Now:
~~~~
Before thinking about pages, break the in-scope part of the source into its ideas. For each one, note:
~~~~
Proposed:
~~~~
Break the in-scope part into ideas, noting for each:
~~~~

- [ ] **IN-7** · **Judgment** · saves ~92 · line 44

You lose the list of example relation phrases. The same types are in the Writing Pages table, which every ingest reads.

Now:
~~~~
- its relations: any link between this idea and another idea, in the source or already in the wiki ("X is a kind of Y", "X is part of Y", "X is an example of Y", "X causes Y", "X counters Y", "X threatens Y", "X is used on Y", "X requires Y", "X is evidence for or against Y", "X was developed by Y"), with its location. Note whether the source **states** it or the pages only **imply** it, for example a definition that names the idea's kind, or a principle a framework lists ([[SCHEMA - Writing Pages#Linking rules]], rule 9). These become the typed links.
~~~~
Proposed:
~~~~
- its relations to other ideas, in the source or the wiki, with location (typed-link candidates, [[SCHEMA - Writing Pages#Typed links]]), each marked **stated** or **inferred** (rule 9 there)
~~~~

- [ ] **IN-8** · Safe · saves ~15 · line 46

Now:
~~~~
If the source is my own work (`Sources/My Work/`, except `Assignment Guidelines/`, which is the course's voice: see [[#Assignment guidelines]]), its arguments are my voice. Don't turn them into wiki claims; list them in the report as material for Perspectives, which I write. Facts my paper takes from another source can be used only if that source is in the vault.
~~~~
Proposed:
~~~~
If the source is my own work (`Sources/My Work/`, not `Assignment Guidelines/`, which is the course's voice), its arguments are my voice: don't make them wiki claims; list them in the report as Perspectives material. Facts my paper takes from another source are usable only if that source is in the vault.
~~~~

- [ ] **IN-9** · Safe · saves ~30 · line 52

Now:
~~~~
- **Append** when an existing page already covers the same idea, under any title or alias. Put the new material under the heading of that page's template where it belongs, cite it to the new source with footnotes that continue the page's numbering, and add the new source card to the page's `sources`. A new name for an existing idea becomes an alias, not a new page.
~~~~
Proposed:
~~~~
- **Append** when a page already covers the idea, under any title or alias: add under the fitting template heading, continue the footnote numbering, and add the source card to `sources`. A new name for an existing idea is an alias, not a new page.
~~~~

- [ ] **IN-10** · Safe · saves ~119 · lines 65–66

Table order, "related" last, no reverse links and "see also" are Writing Pages rules, read on every ingest.

Now:
~~~~
- Typed links ([[SCHEMA - Writing Pages#Typed links]]): for each relation from step 2, stated or inferred, pick the type in the order of the table and use `related` only when none fits. **Add the link; don't just propose it.** Put it on the page the sentence starts with, which may be an existing page, not the page you are drafting. Never store the reverse as well. Links that only mean "see also" stay in the page text, not in `related`. If a "Sources disagree" callout sets a claim on one page against another page, add `contradicts` between them. A summary page gets `summarizes` for the page or pages its source is centered on. Assignment guidelines are the exception: no typed links at all, except `applies_to` → their assignment ([[#Assignment guidelines]]).
- **Typed links on verified pages: add them directly too, whatever VERIFIED PAGES says.** This is a standing edit, like the backfill in step 5, because a property line is quick to re-verify. In the same edit, set `status: draft`, keep `verified_on`, and add one `changes_since_verified` line per page per ingest naming each link, for example: `"2026-11-28: added typed link counters → Model Drift (ODNI ingest, inferred)"`. Only the property changes; any change to the page's text still follows VERIFIED PAGES.
~~~~
Proposed:
~~~~
- Typed links ([[SCHEMA - Writing Pages#Typed links]], whose rules apply): for each relation from step 2, stated or inferred, **add the link; don't just propose it**, on the page the sentence starts with, even an existing one. If a "Sources disagree" callout sets one page against another, add `contradicts`. A summary page gets `summarizes` for the page(s) its source is centered on. Assignment guidelines get none except `applies_to` ([[#Assignment guidelines]]).
- **On verified pages, add typed links directly too, whatever VERIFIED PAGES says** (standing edit): set `status: draft`, keep `verified_on`, and add one `changes_since_verified` line per page per ingest naming each link, e.g. `"2026-11-28: added typed link counters → Model Drift (ODNI ingest, inferred)"`. Only the property changes.
~~~~

- [ ] **IN-11** · Safe · saves ~44 · line 68

The two exceptions are stated where they apply (the bullet above and step 5).

Now:
~~~~
- Verified pages: by default (VERIFIED PAGES: "propose changes only"), don't edit them. Put the exact proposed change in the report as a before/after. If VERIFIED PAGES is "edit", make the change and follow [[SCHEMA - Review#Changing a verified page]]. The two exceptions, which edit verified pages directly in every mode, are typed links (above) and the link backfill in step 5.
~~~~
Proposed:
~~~~
- Other changes to verified pages: by default (VERIFIED PAGES: "propose changes only") don't edit; put the exact before/after in the report. If "edit", follow [[SCHEMA - Review#Changing a verified page]].
~~~~

- [ ] **IN-12** · Safe · saves ~35 · line 71

Now:
~~~~
Pages written before a page existed name it without linking to it, and nothing else goes back for them. So once the new pages are drafted, link to them from the pages that already mention them.
~~~~
Proposed:
~~~~
Link older pages that already mention the new pages.
~~~~

- [ ] **IN-13** · Safe · saves ~56 · lines 74–75

Now:
~~~~
- **Let the script search.** Run `python Tools/health-check/coppermind_check.py --unlinked "New Page" "Other New Page" "Existing Page=new alias"`: it searches as above and lists, for each target, the first unlinked mention on each page with its line. Read only those lines, and check each one names the target before linking it. Without a shell, do the search by hand.
- **What to change:** on each page found, link the first mention only, following [[SCHEMA - Writing Pages#Linking rules]] rule 6: wrap the words already there in a link, with display text if they differ from the title, and change no other wording. If the words name something else ("The Wall Street Journal" is not [[The Wall (FBI)]]), leave them.
~~~~
Proposed:
~~~~
- **Let the script search:** `python Tools/health-check/coppermind_check.py --unlinked "New Page" "Other New Page" "Existing Page=new alias"` lists each target's first unlinked mention per page. Read only those lines and check each names the target. No shell: search by hand.
- **What to change:** link the first mention only, wrapping the words as written and changing no other wording ([[SCHEMA - Writing Pages#Linking rules]], rule 6; the same words naming a different thing stay plain).
~~~~

- [ ] **IN-14** · Safe · saves ~48 · line 78

Now:
~~~~
- **Verified pages: edit them directly too, whatever VERIFIED PAGES says.** I've asked for this standing edit because I can re-verify a backfilled page quickly when I know exactly what changed. In the same edit, set `status: draft`, keep `verified_on`, and add one `changes_since_verified` line per page per ingest naming each link added and the words linked, ending with a link to the section when it is in one place ([[SCHEMA - Review#Changing a verified page]]), for example: `"2026-11-24: linked first mention of 'LLMs' to [[Large Language Model]] (backfill, Module 6 ingest) [[#Key Points]]"`.
~~~~
Proposed:
~~~~
- **Verified pages: edit them directly too, whatever VERIFIED PAGES says** (standing edit): set `status: draft`, keep `verified_on`, and add one `changes_since_verified` line per page per ingest naming each link and the words linked, ending with a section link when in one place, e.g. `"2026-11-24: linked first mention of 'LLMs' to [[Large Language Model]] (backfill, Module 6 ingest) [[#Key Points]]"`.
~~~~

- [ ] **IN-15** · Safe · saves ~37 · line 83

Now:
~~~~
`_topics.md` lists the wiki's major topics for the atlas in [[Nicrosil]]: each is a `##` heading, one line on what it covers, and a list of its anchor pages (the pages at its center). Nicrosil places every other page from its links, so pages get no topic property and the agent never sorts pages into topics.
~~~~
Proposed:
~~~~
`_topics.md` lists the major topics for [[Nicrosil]]'s atlas (a `##` heading, one line, anchor pages). Pages get no topic property; never sort pages into topics.
~~~~

- [ ] **IN-16** · Safe · saves ~30 · line 104

Now:
~~~~
Course handouts that say how an assignment or exam is to be done or graded: guidelines, rubrics, prompts, and instructions, from any course. They describe what the course expects of my work, not the subject itself, so they are kept apart from the rest of the wiki. They are short (usually a page or two), and a summary could miss a requirement, so the card links the handout itself.
~~~~
Proposed:
~~~~
Course handouts (guidelines, rubrics, prompts, instructions) on how an assignment or exam is done or graded. They say what the course expects of my work, not the subject, so they are kept apart. The card links the handout, since a summary could miss a requirement.
~~~~

- [ ] **IN-17** · Safe · saves ~54 · lines 110–111

Now:
~~~~
- **No typed links,** in either direction: the card carries none, and no other page gets one pointing to it. Step 4 and the typing pass skip it.
- **The one exception: the assignment it is for.** Once I add the assignment that a handout governs (my own work, in `Sources/My Work/`), the handout's card gets an `applies_to` property pointing to the assignment's source card (stored once, on the handout's card), and What It Is names the assignment. That is the only typed link these cards ever have.
~~~~
Proposed:
~~~~
- **No typed links** to or from the card (step 4 and the typing pass skip it), with one exception: once I add the assignment a handout governs (in `Sources/My Work/`), the handout's card gets `applies_to` → that assignment's source card (stored only there), and What It Is names it.
~~~~

- [ ] **IN-18** · Safe · saves ~43 · line 115

Now:
~~~~
`Ingestion/Raw/` is my inbox: sources I've collected but haven't put through ingestion. It is not one of the six parts and not a wiki page folder: nothing in it has a source card, a page, or an index entry, and a source isn't part of the wiki until it is ingested.
~~~~
Proposed:
~~~~
`Ingestion/Raw/` is my inbox. Nothing in it has a card, page or index entry until ingested.
~~~~

- [ ] **IN-19** · Safe · saves ~174 · lines 117–120

Now:
~~~~
- **I ingest from Nicrosil's Triage dashboard.** It lists what is in `Raw/`; I tick the sources, choose the model, effort and mode, and each source gets its own ingest tab ([[Nicrosil#Triage and ingest]]). Nicrosil, the plugin, reads only each file's name, type, size and date. It copies the one chosen file, unchanged, to a hidden `Ingestion/.selected/` folder, and the agent reads that copy.
- **The agent never looks in `Raw/`.** In every task, and inside an ingest run, it doesn't open, list, search, quote, count, or mention what is in `Raw/`; it sees only the copy of the file I chose. Searches over the vault leave it out.
- **The agent names where the source goes; Nicrosil moves it.** In its plan and report the agent names a subfolder of `Sources/` (`Readings`, `Class Notes` or `My Work`) and a file name in the vault's style, `Author - Title (Year)`, and cites the source by that path. Once the drafts are written, Nicrosil moves and renames the original there, with its text copy, if the run made one. Nicrosil never overwrites a file; if it can't move the file (the name is taken, say) it tells me and the original stays in `Raw/`; and a run I cancel leaves the original in `Raw/`. The agent never moves, renames or deletes a file in `Raw/` itself.
- **A source I name in chat is the fallback.** When I name a file in `Raw/` in chat and ask the agent to ingest it, it reads that file only and ingests it as usual: Orient copies it unchanged into `Sources/`, and it leaves the original in `Raw/` and tells me I can delete it.
~~~~
Proposed:
~~~~
- **I ingest from Nicrosil's Triage dashboard** ([[Nicrosil#Triage and ingest]]), one tab per source. Nicrosil reads only each file's name, type, size and date, copies the chosen file unchanged to `Ingestion/.selected/`, and the agent reads that copy.
- **The agent never looks in `Raw/`** (`_AGENTS.md`), even during an ingest run.
- **The agent names where the source goes; Nicrosil moves it** (with any text copy) once drafts are written: a `Sources/` subfolder (`Readings`, `Class Notes` or `My Work`) and `Author - Title (Year)`, given in the plan and report and used in citations. If Nicrosil can't move it (say the name is taken; it never overwrites), or I cancel the run, it stays in `Raw/`. The agent never moves, renames or deletes anything there.
- **A source I name in chat** is the fallback: read that file only and follow Orient.
~~~~

- [ ] **IN-20** · Safe · saves ~28 · line 122

Already in SCHEMA - Health Check.

Now:
~~~~
- **The health check skips it.** The script leaves `Ingestion/Raw/` out, so nothing in it is checked or flagged.
~~~~
Proposed: **delete**

- [ ] **IN-21** · Safe · saves ~44 · line 126

Now:
~~~~
`Ingestion/Triage.md` lists sources I've collected but not yet ingested, grouped into the batches we plan to ingest them in, with each batch's status. It is not one of the six parts and not a wiki page: it has no `status`, is not in `_index.md`, and I don't verify it. **The agent maintains it, and it must stay current.**
~~~~
Proposed:
~~~~
`Ingestion/Triage.md` lists sources waiting to be ingested, in batches, with each batch's status. Not a wiki page. **The agent keeps it current.**
~~~~

- [ ] **IN-22** · Safe · saves ~31 · line 128

Now:
~~~~
- **It is a plan, not a record.** The log records what was done, and each source card's Ingest Progress records what has been ingested from that source. The queue only says what is still waiting and in what order.
~~~~
Proposed:
~~~~
- **A plan, not a record:** the log and each card's Ingest Progress record what was done.
~~~~

- [ ] **IN-23** · Safe · saves ~53 · lines 131–132

Now:
~~~~
- **At the end of every ingest that takes a batch from the queue,** the agent deletes the batch once it is fully ingested, and notes that in the operation's log entry. If part of it is deferred to a later batch, the agent keeps only that part, marks it `[~]` (partly ingested), and links its source card.
- **Whether the pages are verified doesn't matter to Triage.** There are no done marks and no Done section: a batch is either still on the page or gone.
~~~~
Proposed:
~~~~
- **At the end of an ingest of a queued batch,** delete the batch once fully ingested, verified or not (no done marks or Done section), and note it in the log entry. If part is deferred, keep only that part, marked `[~]`, linking its source card.
~~~~

## SCHEMA - Review

- [ ] **RV-1** · Safe · saves ~25 · line 8

Now:
~~~~
How a page goes from draft to verified, what happens when the agent changes a verified page, and how much I review at once. Applies to every page in `Wiki/`, every source card, every perspective, and the rule files in `SCHEMAS/`.
~~~~
Proposed:
~~~~
Draft to verified, changes to verified pages, and review size. Applies to wiki pages, source cards, perspectives, and `SCHEMAS/`.
~~~~

- [ ] **RV-2** · **Judgment** · saves ~54 · lines 13–14

You lose the reason drafts go straight into the vault (links render, citations are clickable).

Now:
~~~~
2. **The agent only ever creates drafts.** It writes new pages directly into the vault with `status: draft`, so I can review them in Obsidian, where the links and formatting render and I can click through to check each citation.
3. **Only I make a page verified.** I either change the property myself, or tell the agent explicitly, for that specific page, "mark it verified." The agent then sets `status: verified` and `verified_on`, and logs it. Clicking the **Verify** button added by the Nicrosil plugin counts as me making that change ([[Nicrosil]]).
~~~~
Proposed:
~~~~
2. **The agent only creates drafts,** written directly into the vault so I can review them in Obsidian.
3. **Only I make a page verified:** by changing the property, clicking Nicrosil's **Verify** button ([[Nicrosil]]), or telling the agent "mark it verified" for that page (it then sets `status: verified` and `verified_on`, and logs it).
~~~~

- [ ] **RV-3** · Safe · saves ~37 · line 16

Now:
~~~~
5. **If the agent changes the content of a verified page, the page goes back to `draft`** and the change is logged. It also records what changed in the page's `changes_since_verified` property (rule 8). Purely mechanical fixes, like updating a link after a page is renamed, don't reset the status but are still logged.
~~~~
Proposed:
~~~~
5. **Changing a verified page's content sets it back to `draft`**, logged, with a note (rule 8). Mechanical fixes (a link after a rename) keep the status but are logged.
~~~~

- [ ] **RV-4** · Safe · saves ~50 · lines 22–23

Now:
~~~~
8. **A verified page the agent changed carries a note of what changed.** The agent only changes a verified page when I tell it to. In that same edit it sets `status: draft`, keeps the old `verified_on`, and adds one line per change to `changes_since_verified`, written as `YYYY-MM-DD: what changed (why)`.
   - When the change is in one place, the line ends with a link to that section, written `[[#Heading]]` (the heading's own words), so clicking the line in Nicrosil goes to that spot in the page. A change that touches the whole page needs no link.
~~~~
Proposed:
~~~~
8. **The agent changes a verified page only when I tell it to,** and in the same edit sets `status: draft`, keeps `verified_on`, and adds one `changes_since_verified` line per change: `YYYY-MM-DD: what changed (why)`.
   - A one-place change ends with `[[#Heading]]` (the heading's own words) so Nicrosil can jump there; a page-wide change needs no link.
~~~~

## SCHEMA - Query

- [ ] **QU-1** · Safe · saves ~11 · line 26

Now:
~~~~
I name the depth when I ask ("quick: what is X?", "deep: how do X and Y relate?"). The page counts are a guide to effort, not a quota. If the agent reaches the cap with more it should have read, it says so in the answer.
~~~~
Proposed:
~~~~
I name the depth when I ask ("deep: how do X and Y relate?"). Page counts guide effort; they aren't a quota. If the agent hits the cap with more it should have read, it says so.
~~~~

- [ ] **QU-2** · Safe · saves ~35 · lines 30–31

"Every answer" already says quick and standard leave out the two deep-only parts.

Now:
~~~~
| **Quick** | Aliases, Glossary, and the one or two most likely pages. About 3 pages at most. | A few sentences, citations, and the confidence line. No counter-evidence or Perspectives part. Not filed back unless I ask. |
| **Standard** (default) | Searches names, aliases, and page text; reads what the answer needs, about 8 pages at most. | A concise answer in the shape of its type, with the parts of [[#Every answer]] kept brief (see Length below). No counter-evidence or Perspectives part. |
~~~~
Proposed:
~~~~
| **Quick** | Aliases, Glossary, and the one or two most likely pages. About 3 pages at most. | A few sentences, citations, and the confidence line. Not filed back unless I ask. |
| **Standard** (default) | Searches names, aliases, and page text; reads what the answer needs, about 8 pages at most. | Concise, in the shape of its type (see Length below). |
~~~~

- [ ] **QU-3** · Safe · saves ~48 · line 34

Now:
~~~~
**Length.** Depth sets how long the answer is as well as how far the agent looks. A standard answer is concise: the bottom line, then only what the question needs, with each part of [[#Every answer]] kept to a line or two, and tables and themes limited to the points that matter most. A deep answer is the one that runs long, with every part written out and all the counter-evidence. If a standard answer leaves out something that deserved more room, the agent says so in one line and offers to go deep instead of expanding it.
~~~~
Proposed:
~~~~
**Length** follows depth. Standard: the bottom line, then only what the question needs, each part of [[#Every answer]] in a line or two, tables and themes cut to what matters most; if something deserved more room, say so in one line and offer to go deep instead of expanding. Deep: every part written out, with all the counter-evidence.
~~~~

- [ ] **QU-4** · Safe · saves ~14 · line 51

Now:
~~~~
Every part below applies at every depth, except the two marked *deep only*, which quick and standard answers leave out.
~~~~
Proposed:
~~~~
All parts apply at every depth except the two marked *deep only*.
~~~~

- [ ] **QU-5** · Safe · saves ~17 · line 56

Now:
~~~~
- **Sources and my views stay apart.** What the wiki's sources say goes in the body, and my views are never presented as fact, at any depth.
~~~~
Proposed:
~~~~
- **Never present my views as fact;** what sources say goes in the body.
~~~~

- [ ] **QU-6** · Safe · saves ~21 · line 64

Now:
~~~~
The agent suggests filing an answer back when it **synthesizes three or more pages**, is **likely to be asked again**, or **exposes a gap or a disagreement** worth keeping. A lookup that one page already answers isn't worth filing. The agent suggests; I decide, and a quick answer is filed only if I ask.
~~~~
Proposed:
~~~~
Suggest filing when an answer **synthesizes three or more pages**, is **likely to be asked again**, or **exposes a gap or disagreement**; not a lookup one page answers. I decide, and a quick answer is filed only if I ask.
~~~~

- [ ] **QU-7** · Safe · saves ~24 · line 69

Now:
~~~~
- **Stale analyses.** An analysis may be out of date when a page it cites changed, or when a later ingest added pages on its topic, after its `asked_on` date. When the agent opens an analysis for any reason and sees this, or `re_ask_if` applies, it says so and offers to re-ask the question. It doesn't update the analysis on its own.
~~~~
Proposed:
~~~~
- **Stale analyses.** One may be stale if, after its `asked_on` date, a cited page changed or an ingest added pages on its topic. If you open one and see this, or `re_ask_if` applies, say so and offer to re-ask; don't update it unprompted.
~~~~

## SCHEMA - Index and Log

- [ ] **IL-1** · Safe · saves ~21 · line 8

Now:
~~~~
How the index, the log, and git work. The everyday parts (the index rule and the log entry format) are in `_AGENTS.md`; this file has the rest.
~~~~
Proposed:
~~~~
The index, log and git rules beyond those in `_AGENTS.md`.
~~~~

- [ ] **IL-2** · **Judgment** · saves ~145 · lines 14–16

You lose the notes on adding and removing letter headings, updating Jump-to counts, and what the CSS snippet styles. Nicrosil does the first two itself.

Now:
~~~~
- **Concepts and Glossary, the two long types, are split by first letter** under `### A`, `### B` ... headings (`### 0–9` for names that start with a digit). Pages stay alphabetical, and there is a heading only for a letter that has pages: add one when a page brings a new letter, remove one that empties. Other types stay one plain list.
- **A Jump to line** under the total links to each type's heading, as `**Jump to:** [[#Concepts (94)|Concepts]] ...`. A link has to match its heading's count, so update it whenever a count changes. A stale one shows in a health check as a broken heading link.
- **Looks:** `_index.md` has `cssclasses: coppermind-index`, which the `coppermind.css` snippet styles (columns, bold names, quieter summaries, letter tabs, jump chips). It changes only how the page looks; the line format above stays exactly as is. Nicrosil keeps the letter headings and the Jump to line right.
~~~~
Proposed:
~~~~
- **Concepts and Glossary are split by first letter** (`### A`, `### B` ...; `### 0–9`), only for letters that have pages.
- **A Jump to line** under the total links each type's heading, counts included (`[[#Concepts (94)|Concepts]]`).
- `cssclasses: coppermind-index` (styled by the `coppermind.css` snippet) affects looks only.
~~~~

- [ ] **IL-3** · **Judgment** · saves ~125 · line 17

You lose the list of what Nicrosil does to entries. I did not find the 20/100 safety limit in the Nicrosil guide, so it stays here.

Now:
~~~~
- **Nicrosil keeps the index up to date; the agent doesn't edit it.** It adds a page when one is created, removes the entry when one is deleted or rejected, keeps the entry when a page is renamed, moves it when the page changes folder, and fills in an empty summary, each time fixing the counts, the total and the Jump to line. It checks everything when Obsidian opens and a few seconds after each change, and the **Update the index now** command runs it on request. The setting **Keep the index up to date** turns the automatic part off. If one automatic run would remove more than 20 entries or add more than 100, it stops and shows a notice instead, so a bad sync can't wreck the index; the command lets me go ahead. A change of status doesn't change the index.
~~~~
Proposed:
~~~~
- **Nicrosil keeps the index up to date; the agent doesn't edit it.** It runs on open and after changes (setting **Keep the index up to date**), or by the **Update the index now** command. A run that would remove over 20 entries or add over 100 stops with a notice.
~~~~

- [ ] **IL-4** · Safe · saves ~6 · line 20

Now:
~~~~
- I check the index during each health check, and the check script still compares it to the pages.
~~~~
Proposed:
~~~~
- I check the index each health check; the script compares it to the pages.
~~~~

- [ ] **IL-5** · **Judgment** · saves ~342 · lines 24–33

Entry format, placement, operations and the ask-for-a-reason rule are in _AGENTS.md. You lose the reasons given (each extra line is paid for many times; corrections are evidence of your learning). Also removes an operations list that is missing `typing`.

Now:
~~~~
- **Newest first.** A new entry goes at the top, under the header's closing `---` line and above the newest entry. Past entries are never rewritten. Corrections go in a new entry.
- **Every ingest, query, health check, transcription, verification, schema change, and tool change gets an entry**, in the format in `_AGENTS.md`.
- **Entries are short.** **Think** and **Calculate** are one line each, about 40 words at most; **Verify** lists pages and decisions as the format shows. What was drafted, changed or found is in the pages, the ingest report, the health check report, a changelog or git, so the entry names it instead of retelling it. Every agent searches these entries, so each extra line is paid for many times.
- **Operations:** `setup`, `ingest`, `query`, `health-check`, `transcribe`, `verify`, `schema`, `tool`.
  - `transcribe` is for a batch of scans the agent turned into Tinmind notes ([[SCHEMA - Transcription]]): one entry per batch. The Verify part stays empty, because [[Nicrosil]]'s Transcription queue logs each transcription I verify (or discard) as its own `verify` entry.
  - `schema` is for changes to the rule files, `_AGENTS.md`, and the templates: one entry per session, for the session's version ([[SCHEMA - Changes#Changing the rules]]).
  - `tool` is for changes to anything in `Tools/` and to Nicrosil: one entry per session, naming the new version and what to check. The details belong in the tool's changelog ([[Nicrosil Changelog]]), its README, or git, not in the log.
- **A `health-check` entry links to its report** (`Health Check YYYY-MM-DD`) and gives the counts, instead of repeating each flag.
- **If I revise or reject something without saying why, the agent asks me for a one-sentence reason** and records it. Corrections are the best evidence of my learning, so they should be recorded well.
- Entries use `###` headings, so a folded log reads as a short list. Nicrosil folds them when the log opens in editing view.
~~~~
Proposed:
~~~~
- Placement, format, operations and the ask-for-a-reason rule are in `_AGENTS.md`.
- `transcribe`: one entry per batch of scans ([[SCHEMA - Transcription]]). Verify stays empty, because [[Nicrosil]]'s Transcription queue logs each verify or discard.
- `schema` (rule files, `_AGENTS.md`, templates) and `tool` (`Tools/`, Nicrosil): one entry per session. A `tool` entry names the new version and what to check ([[SCHEMA - Changes]]).
- **A `health-check` entry links its report** (`Health Check YYYY-MM-DD`) and gives the counts, not each flag.
- Entries use `###` headings (Nicrosil folds them).
~~~~

- [ ] **IL-6** · Safe · saves ~105 · lines 37–39

Now:
~~~~
- The log is in `_logs/`, **one file per month**, named `_log MM-YY` (for example `_logs/_log 11-26.md` for November 2026). New entries go in the current month's file, at the top.
- **Nicrosil starts each month's file** the first time Obsidian opens in a new month, and before it adds an entry in one, with the same header as the others. If an agent needs to add an entry and there is no file for the current month yet, it creates one by copying the header of the latest file.
- Earlier months' files are left as they are. They are records, like health check reports: no `status`, not in the index.
~~~~
Proposed:
~~~~
- `_logs/` has **one file per month**, `_log MM-YY`. Nicrosil starts each new one; if it is missing, copy the latest header. Earlier months are records: no `status`, not indexed.
~~~~

- [ ] **IL-7** · Safe · saves ~76 · line 43

Same text as _AGENTS.md (Saving tokens).

Now:
~~~~
- **Never read a log file whole.** To add an entry, read only the first 15 or so lines of the current month's file and insert it under the header's closing `---` line. To look something up, search the `### [YYYY-MM-DD] operation | Subject` headings across `_logs/` for the date, operation, or page you need, then read only those entries.
~~~~
Proposed:
~~~~
See `_AGENTS.md`, Saving tokens.
~~~~

## SCHEMA - Transcription

- [ ] **TR-1** · Safe · saves ~22 · line 8

Now:
~~~~
How scans of my handwritten notes become class notes in the Tinmind, and how I check them. Read this file for any task I say is about the Tinmind. The permissions are in `_AGENTS.md`; the review tool is [[Nicrosil]]'s **Transcription queue**.
~~~~
Proposed:
~~~~
How scans of my handwritten notes become Tinmind notes, and how I check them in [[Nicrosil]]'s **Transcription queue**. Permissions are in `_AGENTS.md`.
~~~~

- [ ] **TR-2** · Safe · saves ~41 · line 12

Now:
~~~~
A scan is only a way to get my handwriting into a note. Once I have checked the transcription against the scan and verified it, the scan has done its job and is deleted. The note is what stays. **I design, the AI drafts, I verify** applies here the same as everywhere: a transcription is a draft until I verify it.
~~~~
Proposed:
~~~~
A scan only gets my handwriting into a note: once I verify the transcription against it, the scan is deleted. Until then the transcription is a draft.
~~~~

- [ ] **TR-3** · Safe · saves ~44 · line 25

Now:
~~~~
Photos are 4–6 MB each, so they are shrunk before they go in the vault: turned upright (a page written sideways is turned a quarter turn so the writing reads normally), grayscale, long edge 2200 px, JPEG quality 78. That is about 0.4–0.6 MB a page, and handwriting stays easy to read. The tool for this is `Tools/shrink-scans/shrink_scans.py`. The agent runs it or an equivalent when I ask; it never replaces or deletes my originals.
~~~~
Proposed:
~~~~
Shrink photos (4–6 MB) before they go in the vault: upright (turn sideways pages), grayscale, long edge 2200 px, JPEG quality 78, about 0.5 MB a page. Use `Tools/shrink-scans/shrink_scans.py` or an equivalent, when I ask; never replace or delete my originals.
~~~~

- [ ] **TR-4** · Safe · saves ~4 · line 38

Now:
~~~~
The agent never verifies a transcription, never deletes a scan, and never edits a note after I verify it unless I ask.
~~~~
Proposed:
~~~~
The agent never verifies a transcription or deletes a scan, and edits a verified note only if I ask.
~~~~

- [ ] **TR-5** · **Judgment** · saves ~36 · line 58

You lose the other ways to open the queue (scan button, Dashboard card). I only found Alt+T in the Nicrosil guide.

Now:
~~~~
The **Transcription queue** (Alt+T, or the Tinmind's scan button, or the Transcriptions card on the Tinmind Dashboard) lists every note with `transcription: draft`. For each, it shows the scan pages on the left and the transcription, which I can edit, on the right.
~~~~
Proposed:
~~~~
The **Transcription queue** (Alt+T) lists notes with `transcription: draft`, scan on the left, editable text on the right.
~~~~

- [ ] **TR-6** · **Judgment** · saves ~41 · line 61

You lose the note about which trash folder (Obsidian or system) the scan goes to.

Now:
~~~~
- **Verifying** removes `transcription` and `scan_pages` from the note, moves the scan files to Obsidian's trash (unless another unverified note still lists the same page), and adds a `verify` entry to the log. The trash setting decides whether it is Obsidian's `.trash` or the system's, so a scan can be recovered from there.
~~~~
Proposed:
~~~~
- **Verifying** removes `transcription` and `scan_pages`, moves the scans to the trash (kept if another unverified note lists the page), and logs a `verify` entry.
~~~~

- [ ] **TR-7** · Safe · saves ~14 · line 67

Now:
~~~~
The Tinmind is still outside queries, ingests, health checks and the index. A transcribed note is not a source or a wiki page. If I later want it in the wiki, it goes through Ingest like any other source ([[SCHEMA - Ingest]]).
~~~~
Proposed:
~~~~
The Tinmind stays outside queries, ingests, health checks and the index; its notes are not sources or wiki pages. To get one into the wiki, ingest it ([[SCHEMA - Ingest]]).
~~~~

## SCHEMA - Health Check

- [ ] **HC-1** · Safe · saves ~34 · line 8

Now:
~~~~
A health check reviews the whole wiki (or one folder) and saves a short report I can decide from. One is due every 14 days, counted from the date of the newest report in `Health Checks/`. The Dashboard's health check card ([[Nicrosil]]) shows the days since the last one and turns red when the next is overdue. I can ask for one sooner at any time.
~~~~
Proposed:
~~~~
A health check reviews the whole wiki (or one folder) and saves a short report I decide from. Due every 14 days from the newest report (the Dashboard card in [[Nicrosil]] turns red when overdue), or whenever I ask.
~~~~

- [ ] **HC-2** · **Judgment** · saves ~121 · line 14

You lose the list of what the script checks (most of it is repeated under "The checks"). Also removes the old name "Ingest Queue".

Now:
~~~~
   1. **Run the script first:** `python Tools/health-check/coppermind_check.py` from the vault's top folder (add `--out <file>` to save its output). It needs only Python 3, and it reads files without changing any. It does every mechanical check: footnote problems and old parenthetical citations, cited sources missing from `sources`, broken links and heading links, orphan pages, the typed-link mix and relationships stored twice, open flag callouts, drafts older than 14 days, `changes_since_verified` problems, verified pages edited after their `verified_on` date, `?` placeholders and empty date headings in my notes, index mismatches, the Ingest Queue, and missing or malformed properties. It also lists the pages changed since the last report and a random sample of 20 others.
~~~~
Proposed:
~~~~
   1. **Run the script first:** `python Tools/health-check/coppermind_check.py` from the vault's top folder (`--out <file>` saves output). It needs only Python 3 and changes nothing. It does every mechanical check and lists the pages changed since the last report plus a random sample of 20 others.
~~~~

- [ ] **HC-3** · Safe · saves ~48 · line 19

Both other sentences repeat steps 2 and 3.

Now:
~~~~
4. **Commit and log.** The report keeps each flag and how I resolved it. The log entry (operation: `health-check`) links to the report (`Health Check YYYY-MM-DD`) and gives the counts, without repeating each flag. Mechanical fixes (index updates, broken links, formatting) can be approved as a batch.
~~~~
Proposed:
~~~~
4. **Commit and log.** The log entry (`health-check`) links to the report and gives the counts, not each flag.
~~~~

- [ ] **HC-4** · Safe · saves ~38 · lines 39–40

Same rule is in SCHEMA - Changes, read whenever this list is edited.

Now:
~~~~
If this list changes, the agent updates the Health Check Report template and the script to match, so the table's rows stay the same in every report.
~~~~
Proposed: **delete**

- [ ] **HC-5** · Safe · saves ~50 · line 43

Now:
~~~~
`Health Checks/` holds one report for each health check, so I can go back and see how the wiki's health has changed. Like Triage, it is not one of the six parts and not a wiki page: reports have no `status`, are not in `_index.md`, and I don't verify them. **The agent writes the reports; I decide each flag in them.**
~~~~
Proposed:
~~~~
`Health Checks/` holds one report per check. Reports aren't wiki pages. **The agent writes them; I decide each flag.**
~~~~

- [ ] **HC-6** · **Judgment** · saves ~44 · line 45

You lose the list of report sections here; the template defines them and step 2 of this file lists most.

Now:
~~~~
- **Reports are short.** About one screen, written from the `Health Check Report` template in `_templates/`: a summary callout, a table with one row per check (the same rows every time, so reports can be compared), the flags that need my decision, the mechanical fixes for batch approval, and what changed since the last check.
~~~~
Proposed:
~~~~
- **Reports are short** (about one screen), written from the `Health Check Report` template, with the same table rows every time so they can be compared.
~~~~

## SCHEMA

- [ ] **SC-1** · Safe · saves ~58 · lines 19–21

Now:
~~~~
This is the overview of the Coppermind's rules: what the wiki is for, how it is laid out, and which rule file covers what. It is the rulebook for my personal LLM wiki. The Coppermind follows the SAIL version of the LLM-wiki pattern, not Karpathy's original: **I design, the AI drafts, I verify.** Nothing becomes part of the wiki as final until I have reviewed and approved it.

An agent starts at `_AGENTS.md`, which holds the rules for every task and points to the rule files below. Where a rule file and an instruction in chat disagree, the agent asks me before acting.
~~~~
Proposed:
~~~~
Overview of the Coppermind's rules: purpose, layout, and which rule file covers what. The Coppermind follows the SAIL version of the LLM-wiki pattern, not Karpathy's original: **I design, the AI drafts, I verify.** Nothing is final until I approve it.

Agents start at `_AGENTS.md`. Where a rule file and chat disagree, the agent asks me.
~~~~

- [ ] **SC-2** · Safe · saves ~28 · line 27

Now:
~~~~
| `_AGENTS.md` (vault root) | Read by every agent, every time: scope, drafts only, permissions, voices, no unsourced claims, the index rule and log entry formats, and which rule files to read |
~~~~
Proposed:
~~~~
| `_AGENTS.md` (vault root) | Rules for every task, and which rule file to read |
~~~~

- [ ] **SC-3** · Safe · saves ~49 · line 103

The title rule is in _AGENTS.md.

Now:
~~~~
`_index.md`, `_topics.md`, the log, `Ingestion/Triage.md`, the reports in `Health Checks/`, everything in `Tools/`, everything in `The Tinmind/`, and the files in `_changelogs/` are not wiki pages: they have no `status`, are not in `_index.md`, and I don't verify them. Like every file here, they also carry no `# Title` line that repeats the file name, because Obsidian already shows the name at the top. The rule files in `SCHEMAS/` do have a `status`, and I verify them like pages, but they are not listed in the index either.
~~~~
Proposed:
~~~~
`_index.md`, `_topics.md`, the log, `Ingestion/Triage.md`, the reports in `Health Checks/`, everything in `Tools/` and `The Tinmind/`, and the files in `_changelogs/` are not wiki pages: no `status`, not in `_index.md`, not verified by me. The rule files in `SCHEMAS/` have a `status` and I verify them, but they aren't in the index.
~~~~

- [ ] **SC-4** · **Judgment** · saves ~29 · line 111

You lose the note about the Dashboard "Guides" card. I did not find it in the Nicrosil guide.

Now:
~~~~
- **The Dashboard's "Guides" card** opens this section of the index, and its description is "How the vault works."
~~~~
Proposed: **delete**

- [ ] **SC-5** · Safe · saves ~67 · line 115

Now:
~~~~
- **Topics:** `_topics.md` lists the wiki's major topics, each with a one-line description and its anchor pages (the pages at its center). The atlas in [[Nicrosil]] draws a circle for each and places every other page from its links, so pages carry no topic property. I own the list; the agent checks it at each ingest, may add a topic or an anchor, and proposes any other change ([[SCHEMA - Ingest#6. Check the topic list]]).
~~~~
Proposed:
~~~~
- **Topics:** `_topics.md` lists the major topics and anchor pages for [[Nicrosil]]'s atlas. I own the list. See [[SCHEMA - Ingest#6. Check the topic list]].
~~~~

- [ ] **SC-6** · Safe · saves ~10 · line 117

Now:
~~~~
- **Raw sources:** `Ingestion/Raw/` holds sources I haven't ingested yet. It isn't part of the wiki, and agents never look in it. See [[SCHEMA - Ingest#Raw sources]].
~~~~
Proposed:
~~~~
- **Raw sources:** `Ingestion/Raw/` is not part of the wiki, and agents never look in it. See [[SCHEMA - Ingest#Raw sources]].
~~~~

- [ ] **SC-7** · Safe · saves ~24 · line 120

Now:
~~~~
- **Changelogs:** `_changelogs/` holds the [[Schema Changelog]] and one file per tool (for now, [[Nicrosil Changelog]]), so the guides and rule files stay short. See [[SCHEMA - Changes#Nicrosil and other tools]].
~~~~
Proposed:
~~~~
- **Changelogs:** [[Schema Changelog]] and [[Nicrosil Changelog]]. See [[SCHEMA - Changes#Nicrosil and other tools]].
~~~~
