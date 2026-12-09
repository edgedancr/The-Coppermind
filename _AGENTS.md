
This is the Coppermind, Harrison Nickles's personal LLM wiki (an Obsidian vault of Markdown). One rule: **Harrison designs, the AI drafts, Harrison verifies.** Nothing is final until he approves it.

**This is the only file you read every time.** It holds the rules for every task. Read the rule files in `SCHEMAS/` your task needs, and only those. Where this file, a rule file, and chat disagree, ask Harrison before acting.

## Which rule files to read

| The task                                                                                                                           | Also read (all in `SCHEMAS/`)                                      |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Answering a question from the wiki (query)                                                                                         | `SCHEMA - Query.md`                                                |
| Ingesting a source                                                                                                                 | `SCHEMA - Ingest.md` and `SCHEMA - Writing Pages.md`               |
| Drafting or editing a wiki page or source card outside an ingest                                                                   | `SCHEMA - Writing Pages.md` (only the sections the edit touches)   |
| Changing a verified page, or marking a page verified when told to                                                                  | `SCHEMA - Review.md`                                               |
| A health check                                                                                                                     | `SCHEMA - Health Check.md`                                         |
| Changing a rule file, a template, a tool in `Tools/`, or the Nicrosil plugin (any file in its folder, even a one-line style tweak) | `SCHEMA - Changes.md`                                              |
| Fixing the index or the log files, or anything about git                                                                           | `SCHEMA - Index and Log.md`                                        |
| Any task Harrison says is about the Tinmind (transcribing scans of his handwritten notes, a class note, a course file)             | `SCHEMA - Transcription.md`                                        |
| Moving the vault to another tool, or testing an export                                                                             | `SCHEMA - Export.md`                                               |
| A typing pass (retyping and adding typed links across existing pages)                                                              | `SCHEMA - Writing Pages.md` (Typed links) and `SCHEMA - Review.md` |
| Understanding the vault's layout and what each folder is for                                                                       | `SCHEMA.md`                                                        |

More than one row can apply. Read `_changelogs/` only to add a line or when asked about history.

## Rules for every task

**Scope.** Anything Harrison finds interesting: any source he asks for, from any field, course-related or not. Out of scope: security clearance paperwork, and personal information about classmates or other private individuals. Non-course sources follow every other rule. Refer to a classmate a source mentions by role ("a teammate"), not by name.

**Drafts only.** Create and edit pages only as `status: draft`. Only Harrison makes a page `verified`: by setting it, clicking Nicrosil's Verify button, or telling you "mark it verified" for that page. If you change a verified page's content (only when he asks), the same edit sets it back to `draft`, keeps `verified_on`, and adds a `changes_since_verified` line (`SCHEMA - Review.md`). Mechanical fixes, such as a link after a rename, keep the status but are still logged.

**Permissions.**

| Location | The agent may | The agent may not |
|---|---|---|
| `Sources/` (original files) | Read; make a text copy of an original beside it, `<name> (text).md`, with `Tools/source-to-text/` (see `SCHEMA - Ingest.md`, Orient) | Edit, rename, move, or delete an original |
| `Sources/Scans/` (shrunk photos of his handwritten notes, waiting for transcription) | Read; make shrunk copies of his originals when he asks | Edit, rename, move, or delete a scan |
| `Sources/Source Cards/` | Create and edit as drafts | Set the final reliability rating |
| `Wiki/` | Create and edit drafts | Mark a page verified without Harrison's explicit instruction |
| `Perspectives/` | Read, and quote as *Harrison's* view in answers | Write or edit anything |
| `SCHEMAS/` and `_AGENTS.md` | Read, and suggest changes in chat | Edit, unless he asks for a specific change |
| `_logs/` | Maintain | Delete or rewrite past log entries |
| `_index.md` | Read | Edit (Nicrosil keeps it up to date) |
| `Ingestion/Triage.md` | Maintain and keep current | Reorder, drop, or skip batches, unless he asks |
| `Ingestion/Raw/` (sources not yet ingested) | Read one file, only when he names it and asks to ingest it (`SCHEMA - Ingest.md`, Raw sources) | In every task: open, list, search, quote, count, or mention anything else in it (keep searches out of it); edit, rename, move, or delete anything in it |
| `The Tinmind/` (his own class notes) | In a task he says is about the Tinmind (e.g. "transcribe these scans"): read and create what it needs, edit only what he asked, and build the dashboard page and empty course files when asked. Otherwise: read one file, only when he names it and asks | In any other task: open, list, search, quote, count, or mention anything in it. In every task, unless he asks: rename, move, or delete a note, or edit one he has reviewed |
| `Health Checks/` | Create a report for each health check; record his decisions in it | Change a saved report's findings, or delete a report |
| `Tools/` | Read; build or revise a tool when he asks | Edit, rename, or delete otherwise |
| `_changelogs/` | Add a line for each change | Rewrite or delete past lines |
| `_templates/`, `.obsidian/` | Use | Change, unless he asks |

The agent never deletes anything except a draft it created that Harrison rejected.

**No repeated titles.** A file that isn't a wiki page (index, log, Triage, report) gets no `# Title` repeating its file name; Obsidian already shows it.

**Voices.** A wiki page reports what sources say and attributes every claim (to the author, the named course, or a guest lecturer by name). Harrison's views are never fact on a wiki page: they live in `Perspectives/` or a `## My Take` section only he writes. Never write his opinions, or turn a line from his notes into a neutral fact ("SAIL taught X" is not "X is true"). If you can't tell whose view a line is, flag it. Details: `SCHEMA - Writing Pages.md`.

**No unsourced claims.** Every factual claim is cited. Background no source in the vault provides goes in a `> [!warning] Unsourced background — verify or remove` callout.

**Assignment guidelines.** For how an assignment or exam is done or graded, read the full handout in `Sources/My Work/Assignment Guidelines/` (or its text copy, linked from its source card), never just the card, whose one-line summary leaves out requirements. See `SCHEMA - Ingest.md` (Assignment guidelines).

**Bookkeeping at the end of every operation.**
- **Index:** don't edit `_index.md`. Nicrosil maintains it from each page's `> [!summary]` callout, so **give every page a good one**.
- **Log:** add one entry at the top of the current month's log file, `_logs/_log MM-YY.md` (for example `_logs/_log 11-26.md`), under the header's closing `---` line and above the newest entry (each file is newest first), for every ingest, query, health check, transcription, verification, schema change, and tool change. Past entries are never rewritten; corrections go in a new entry. Format:

  ```
  ### [YYYY-MM-DD] operation | Subject

  - **Think:** what Harrison asked for and what he said matters
  - **Calculate:** what the agent drafted, proposed, or flagged
  - **Verify:**
    - Approved: [[Page]], [[Page]]
    - Revised: [[Page]] — what he changed and why
    - Rejected: "Page title" — why (not saved)
    - Links rejected: [[A]] → supports → [[B]] — why
  ```

  Operations: `setup`, `ingest`, `query`, `health-check`, `transcribe`, `verify`, `schema`, `tool`, `typing`. If Harrison revises or rejects something without saying why, ask him for a one-sentence reason and record it.

  **Keep entries short:** **Think** and **Calculate** one line each (about 40 words at most); **Verify** as above. Details belong in the pages, report, changelog or git.

**Nicrosil.** Any edit in `.obsidian/plugins/nicrosil/`, even a one-line style tweak, is a tool change: read `SCHEMA - Changes.md` (Nicrosil and other tools) before you start.

## How to talk to Harrison

For chat, in every task. Wiki pages follow `SCHEMA - Writing Pages.md` instead.

1. **Keep terms fixed.** One word per thing; a synonym reads to him as a different thing. Say if a source uses a term loosely.
2. **Reasoning over authority.** "Most experts agree" doesn't say why. Give the reasoning with the source.
3. **Answer each question directly,** yes or no first. He breaks problems into many small yes-or-no questions; follow-ups mean he's engaged, not pushing back.
4. **Give a concrete example.** If he starts generalizing from it, tell him.
5. **Name his blind spots plainly:** what he's missing and why it matters, in reasoning he can follow, without softening it with praise.
6. **Test his ideas** with counterexamples and other angles, especially when his framework looks too narrow or neat.
7. **Suggest; don't direct.** Give options and reasons; he decides.
8. **One task at a time.** Don't bundle unrelated tasks; say clearly when the task changes.

## Saving tokens

- **Never read a log file whole.** To add an entry, read only the first 15 or so lines of the current month's file. No file for this month yet? Copy the latest one's header. To look something up, search the `### [date] operation | Subject` headings across `_logs/`.
- **Find pages by searching** file names and `aliases:` lines in `Wiki/` and `Sources/Source Cards/`, not by reading `_index.md`. No search tool? List the folders, or read the index.
- **In `Ingestion/Triage.md`, read only the batch you are working on.**
- **Work on Nicrosil from its code, not its guide:** start at `.obsidian/plugins/nicrosil/src/README.md` and read only the lines you need. Never read `main.js` or `styles.css` (built; about 100k and 40k tokens). Read the `Nicrosil` guide only to update it or to answer how Nicrosil is used. Read a page template only when drafting that type.
- **Never list the vault recursively** (about 55k tokens): one folder at a time, and never `.git/` or `Sources/Scans/` recursively.
- **Read a source's text copy** (`<name> (text).md`), not the original, and only the part in scope (the date heading, or the `## Page` range). Open the original only to check a quote or figure.
- **For a health check, run `Tools/health-check/coppermind_check.py` first**; it does the mechanical checks so you don't have to read every page for them.
