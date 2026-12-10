---
type: guide
status: draft
aliases:
  - Nicrosil
  - Nicrosil Guide
  - Review Buttons
  - Review Queue Guide
  - Dashboard Guide
courses:
  - SAIL
sources: []
related:
  - "[[SCHEMA]]"
drafted_by: Claude (claude-sonnet-5-5, claude-opus-5-5)
drafted_on: 2026-11-11
verified_on: 2026-12-08
changes_since_verified:
  - "2026-12-09: a dated class note shows buttons to the note before and after it (Nicrosil 4.18.0) [[#The Tinmind]]"
  - "2026-12-10: those buttons now appear on every class note and follow the course's file list, not the dates (Nicrosil 4.19.0) [[#The Tinmind]]"
---
> [!summary]
> **Nicrosil** is the plugin that does the Coppermind's bookkeeping: the review loop for drafts, the [[_dashboard|Dashboard]], search, query mode, ingesting from Raw, keeping [[_index|index]] and log in step, the atlas and Connections, schema-change logging, and the Tinmind (my class notes). ==It does the bookkeeping, but the checking is still mine.==[^1]

Folder: `.obsidian/plugins/nicrosil/`. Version: `manifest.json` and [[Nicrosil Changelog]].

## Turn it on (once per computer)
**Settings → Community plugins** → switch on **Nicrosil**. After an update, switch it off and on. The files sync through git; the on/off setting doesn't.

## Review tools
For pages with a `status` in `Wiki/`, `Perspectives/`, `Sources/Source Cards/`, `SCHEMAS/` and the vault root.
- **Review queue** (`Alt+Q`): the open page's flags and **Verify / Skip / Reject**, then every draft with flag badges (**A** accuracy, **G** gap, **Q** whose view, **W** unsourced, **✓** none).
- **Sort menu** (in the Review queue): **By topic** groups drafts under the [[_topics|topics]] in the order listed there, using each page's topic on the atlas; pages without one, source cards and rule files included, come last under **No topic yet**.
- **Changed since verified** (**R**): verified pages the AI changed, with their `changes_since_verified` lines; a line ending in `[[#Heading]]` jumps there.
- **Resolve** a flag: the button on the callout (Reading view), the sidebar card, or `Alt+F`.

### A review session
1. Pull, then **Open next draft** (`Alt+N`).
2. Check the page against its sources.
3. Resolve each flag (fix the text first if needed) and note what I decided.
4. **Verify** (`Alt+V`): sets `verified`, clears `changes_since_verified`,[^2] and logs it with resolved flags; open flags need a tick to override. **Skip** (`Alt+S`): end of the queue for this session. **Reject** (`Alt+R`, reason required): logs, removes from the index, deletes.[^1]
5. Commit and push: "final" means verified **and** committed.

## Recreating a picture
Right-click a picture on a wiki page or source card (computer only) and pick **Recreate in CGS**. Claude Code redraws it as a diagram or table in CGS; compare it with the original, then **Use this drawing**, **Redo** (with a note if you like) or **Discard**. Nothing is written until you accept.
- Accepting saves an SVG in `_attachments/CGS/`, puts it on the page with the original folded under **Original image**, and logs it. A verified page goes back to `draft` with a change note.
- Works on PNG, JPEG, WebP and GIF files in `_attachments/` (not the Tinmind's) that sit on a line of their own. Photographs, artworks and logos are refused.
- `Shift`+right-click gives Obsidian's own menu.

## The Dashboard
`Alt+D` or **The Coppermind** button. Search box; cards for Index, Log, Atlas, Schema, Triage and Agents; review progress with **Open next draft**; the health check card (days since the last check); changed-since-verified, flagged and stale-draft lists; recent log entries.

## Search
The Dashboard search box searches wiki pages, source cards and perspectives as I type. `Enter` opens, `Ctrl+Enter` opens in a new tab, `Esc` closes.

## Query mode
Flip the Dashboard bar to **Query** (computer only) to ask the wiki a question through Claude Code. Pick **Model**, **Effort** and **Depth** ([[SCHEMA - Query#Depth]]).
- **Ask** opens a tab; **Cancel query** stops it. Claude is read-only and can't open Raw, the Tinmind, `.obsidian/` or `.git/`.
- Every answer is logged as a `query` entry. **Save to Analyses** files it as a draft in `Wiki/Analyses/` and logs that. Follow-ups continue the same session.
- **Setup:** install Claude Code and run `claude` once to sign in. If `ANTHROPIC_API_KEY` is set, it bills the API instead of my plan.
- **Usage** button (in Query, Triage, ingest tabs and the transcription tray): shows my 5-hour and 7-day plan limits. It reads Claude Code's saved sign-in and sends it only to Anthropic. Anthropic doesn't document this, so it may break. Turn off under Settings.

## Triage and ingest
**Triage** (`Alt+I`, computer only) lists every source in `Ingestion/Raw/` with a status (text copy ready, needs text copy, image, empty, etc.). Nicrosil reads only names, types and sizes; Claude never sees the list.
- **Start:** tick sources, pick **Model**, **Effort**, **Mode** (**Plan first** or **Draft directly**) and an optional **What matters**. **Ingest as a batch** runs them one after another; **One at a time** waits for **Start next**.
- **The plan** comes back as cards. Untick drafts to leave them out, answer Claude's questions, then **Approve and draft** or **Adjust the plan**. A ticked update to a verified page counts as my request: Claude makes it, and the page goes back to draft with a change note. The plan shows where the original will move to.
- **The report** lists pages created and appended, verified pages changed, flags, and where the original went. If a change to a verified page was only proposed, an amber box says so with **Make these changes**, and **Close** asks twice, since that before/after exists only in the tab.
- **Typed links** in the report: each link Claude added (on verified pages too, which go back to draft), marked *stated* or *inferred*; hover for the reason. **Remove** asks why, takes the link off the page and logs it as rejected ([[SCHEMA - Ingest#4. Reconcile with what's there]]).
- **What Claude can do:** read a copy of the chosen file (staged in hidden `Ingestion/.selected/`), make its text copy, and write drafts, the source card and the log entry. It can't write rules, the index, Perspectives, the Tinmind, Ingestion, Tools, templates or changelogs, and can't move files.
- **The move:** once the drafts are written, Nicrosil moves and renames the original from Raw into the `Sources/` subfolder and name Claude chose (`Readings`, `Class Notes` or `My Work`), with its text copy. It never overwrites; if it can't move, it says why. A cancelled run leaves Raw alone.
- **Split into batches:** pick one long source and press **Split into batches**. Nicrosil makes its text copy (kept beside it in Raw until it moves), Claude reads only that copy's contents and chapter openings and proposes batches at chapter breaks, and I edit them before they go to a **Split sources** section of `Ingestion/Triage.md`. The batches show under the Raw list and are picked like sources; each runs as its own ingest with its scope. The first batch moves the source into `Sources/`, so pick one batch at a time while a source is still in Raw. Once a batch's drafts are written, Nicrosil deletes its line. If the source is short enough to review in one sitting, Claude says so and Nicrosil tells me no split is needed; I then ingest it whole.

## The Tinmind
My class notes in `The Tinmind/`, kept apart from the wiki. **The Tinmind** button (or `Alt+Shift+D`) switches mode; the review queue is off there.
- **Dashboard:** the semester's courses as cards. A course is a notes file (`type: class-notes`, `course`, `semester`, `current`, `order`, `code`) plus a same-named folder. Pick the semester from the title.
- **Course codes:** a course's note names start with its `code` property, as in `PHI 08-24-26`. Making a course, note or transcription asks for a missing code. Right-click a course → **Course code…** to set or change it; Nicrosil asks before renaming that course's notes, and the **Rename notes to course codes** command offers it again. The Notebook has no code.
- **Up and down the list:** every class note shows, above its title next to the course's back button, a button to the note above it and one to the note below it in the course's file list, counting the notes in folders. Each shows the note's name without the course code. Ctrl+click opens in a new tab. A course's first note has no button up, and its last none down.
- **Course tree** (file list in Tinmind mode): new note (named by code and date), a preview when hovering a note's name, rename, delete (to trash), new course, delete course, new semester, and **All Class Notes**.
- **Notebook:** for non-class notes; works like a course. **Quick note** makes one without asking for a name.
- **Search:** searches every Tinmind note by title, text and heading.
- **Send to Raw:** the inbox button in a note page's tab header copies that note, unchanged, into `Ingestion/Raw/`. The note stays; a file already in Raw is never overwritten (it asks before adding a copy under a new name). Course pages, the Notebook page, the Dashboard and All Class Notes don't have it.

### Transcription queue
`Alt+T`. The scan on the left, the note on the right, for every note with `transcription: draft` ([[SCHEMA - Transcription]]).
- **Transcribe with Claude:** tick new photos or unlisted scans in the tray, then **✦ Transcribe**; pick course, date, model and effort, and whether to shrink new photos first (runs `shrink_scans.py`, no tokens, originals untouched). Claude gets read-only access to the scans; Nicrosil writes the draft note and log entry.
- **Drawings** (`> [!drawing]`): **Keep screenshot**, **Recreate** (or **✦ Recreate with Claude**), or **Leave out**. A recreated drawing needs **Looks right**.
- **Unsure words** (`[?word?]`): **Next unsure word**, **Accept the guess**, or **✦ Look again**.
- **Verify** (only once drawings are settled): removes the transcription properties, trashes the scans, logs it. **Discard transcription** deletes the draft and keeps the scans.
- Needs Claude Code, and Python with Pillow for shrinking.

## On a phone
Nicrosil loads in Obsidian mobile, with everything that runs Claude Code switched off (Query, Triage, transcribing with Claude, the typing pass, Usage): each says it needs a computer.
- **Not done by itself on a phone:** updating [[_index|index]], starting a month's log, the startup renames and clean-ups, and asking for course codes. The computer does these and Sync carries the result. **Update the index now** still works on a phone, best run after Sync has finished.
- **Settings:** Nicrosil saves only what changed on that device, on top of `data.json` as it is then, so the other device's changes (the typing pass's progress, resolved flags) are kept.

## The index and the log
- **Index:** Verify checks the page is listed; Reject removes its line and fixes the counts. Otherwise Nicrosil keeps [[_index|index]] up to date itself.
- **Log:** verify and reject entries go at the top of the month's file in `_logs/` (`_log MM-YY`), which Nicrosil creates the first time Obsidian opens in a new month.[^5] The log opens folded (needs Obsidian's **Fold heading** option).

## Connections
`Alt+L` opens or folds it on every page. A folding section at the bottom of each wiki page, perspective and source card, just above its Footnotes heading, drawn by Nicrosil from the page's links; it changes no file. Folded, it shows the link counts and the page's two biggest typed-link groups. Open, it shows a small summary card (**Open map** opens the full map), then folded lists of pages two steps away that aren't linked yet (worth checking, not auto-adding), the pages it links to, and the pages linking to it, by type.[^3]

## The atlas
`Alt+M`. A map of the wiki by the topics in [[_topics]]; changes nothing. Each topic's anchors are pinned and other pages join the topic they link to most; unconnected pages sit in **No topic yet**. Click a topic or page to see its links; scroll zooms, drag pans, `Esc` goes up. **Edit topics** opens `_topics.md`. The topic list is mine; the agent checks it at each ingest ([[SCHEMA - Ingest#6. Check the topic list]]).

## The properties strip
Notes show a one-line strip of type, status and date instead of the Properties block; click it to open the real one. On `Wiki/` pages, **Add typed link** adds a typed link (pick the type and page). On a verified page that sets it back to draft with a change note.[^2][^3]

## Gradient styles
- **Coppermind Gradient Style (CGS):** copper to teal, for Coppermind titles and headings.
- **Tinmind Gradient Style (TGS):** grey to lilac, for the Tinmind; replaces the CGS in Tinmind mode.

New titles use the class `cm-gradient-style` or `cm-tin-gradient-style`.

## Logging a schema change
On a page in `SCHEMAS/`, click the pen button (or run **Log a schema change**), enter the new version and a description. Nicrosil adds the line to [[Schema Changelog]] and updates the version on [[SCHEMA]].[^4] Change notes on the rule files and the log entry are still mine (or the agent's) to add.

## Hotkeys and buttons
| Key | Action |
| --- | --- |
| `Alt+V` / `Alt+R` / `Alt+S` | Verify / Reject / Skip |
| `Alt+N` | Next draft |
| `Alt+F` | Resolve a flag |
| `Alt+Q` / `Alt+L` | Review queue / Open or fold Connections |
| `Alt+T` | Transcription queue |
| `Alt+I` | Triage |
| `Alt+M` | Atlas |
| `Alt+D` | Dashboard |
| `Alt+Shift+D` | Switch Coppermind / Tinmind |
| `Alt+E` | Show the file list |
| `Ctrl+click` | Open in a new tab |

Change them in **Settings → Hotkeys**. The left sidebar's tab bar also has: mode switch, show/hide `_` files, review queue (or the transcription queue in Tinmind mode), and **Commit-and-sync** / **Pull** buttons that run Obsidian Git. The status bar counts verified pages.

## Settings
**Settings → Nicrosil:** open the next draft after verifying; verify animation; close extra sidebar panels and other tabs on startup; which pages open in Reading view; days between health checks (14); queue order; Claude Code path; photos folder; Python path; live usage meter.

## What it will not do
- Verify anything without my click.
- Let Claude write to the Tinmind, or move files in an ingest.
- Delete a scan except when I verify its transcription.
- Run git except when I click a git button.
- Verify a source card with no `reliability` rating.[^1]
- Undo a verify or a resolved flag. To undo a verify, set `status: draft` by hand, fix the index line, and log a correction; restore a resolved flag from git.
- Keep skips past a restart.

## Troubleshooting
- **No buttons or sidebar:** the plugin is off, the page is outside the review folders, or you're in Tinmind mode.
- **No Resolve button:** use Reading view, the sidebar card, or `Alt+F`.
- **Resolved flags lost between computers:** they wait in `data.json`; push before verifying on the other computer.
- **"It wasn't in _index.md":** fix the page's line in [[_index|index]] by hand.
- **Merge conflict in the index or log:** pull before reviewing, push after.
- **Hotkey dead after an update:** switch Nicrosil off and on.

## Keeping this guide current
Code lives in the plugin's `src/` parts and is built with `python build.py` (see `src/README.md`). For every change, follow [[SCHEMA - Changes#Nicrosil and other tools]]: one version bump, one changelog line and one `tool` log entry per session. Update this guide only when what Nicrosil does changes. Looks and history go in [[Nicrosil Changelog]], not here.

## Footnotes
[^1]: [[SCHEMA - Review|Schema: Review]]
[^2]: [[SCHEMA - Review|Schema: Review]], rule 8
[^3]: [[SCHEMA - Writing Pages#Typed links|Schema: Typed links]]
[^4]: [[SCHEMA - Changes#Changing the rules|Schema: Changing the rules]]
[^5]: [[SCHEMA - Index and Log#One file per month|Schema: One file per month]]
