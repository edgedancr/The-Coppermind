---
type: schema
status: verified
owner: Harrison Nickles
updated: 2026-12-08
verified_on: 2026-12-08
---
How scans of my handwritten notes become Tinmind notes, and how I check them in [[Nicrosil]]'s **Transcription queue**. Permissions are in `_AGENTS.md`.

## The idea

A scan only gets my handwriting into a note: once I verify the transcription against it, the scan is deleted. Until then the transcription is a draft.

## Where things live

| What | Where | Notes |
|---|---|---|
| Scans waiting to be transcribed | `Sources/Scans/` | Shrunk copies (see below). The folder is kept in git (the shrunk scans are small enough to push); a scan leaves it when I verify its transcription. |
| My original photos | wherever I keep them (outside the vault) | The agent never changes them. They are my backup until I delete them. |
| The transcription | the course's folder in `The Tinmind/`, one note per class session | Same file name pattern, properties and layout as the other notes in that course. If the course has no note to copy, the agent asks me. |
| A drawing I keep as an image | `_attachments/Tinmind/` | A crop of the scan, saved by the queue when I choose **Keep screenshot**. |

## Shrinking scans

Shrink photos (4–6 MB) before they go in the vault: upright (turn sideways pages), grayscale, long edge 2200 px, JPEG quality 78, about 0.5 MB a page. Use `Tools/shrink-scans/shrink_scans.py` or an equivalent, when I ask; never replace or delete my originals.

## Transcribing (the agent's part)

Only when I tell the agent to transcribe, and only the pages I name.

1. **Work one class session at a time.** Read the pages in file-name order (the order I photographed them) and use what is written on them (course, date) to decide which session each line belongs to. A page that holds two sessions goes in two notes; a session that runs over several pages is one note listing all of them. If a course or date is missing or unclear, flag it in the note and say so in chat; don't guess.
2. **Write what I wrote.** Keep my words, order, spelling, abbreviations and structure (bullets, indents, arrows). Don't correct, summarize, reword, add facts, or tidy my reasoning, and don't turn a line of mine into a neutral statement about the world ([[SCHEMA - Writing Pages#Attribution: whose voice is this?]]). Show emphasis the way it looks: a star at the start of a line becomes ★, a circled or boxed word **bold**, a highlighted passage ==highlight==, underlining `<u>underline</u>`. A margin note goes on its own line, starting `(margin)`. These are defaults; I can change them at review.
3. **Mark what you can't read.** Never guess silently. A best guess is `[?word?]`; an unreadable stretch is `[??]`. The review queue counts these and steps through them.
4. **Flag every drawing** with a drawing callout, at the place it occurs on the page (see below). A ruled table of plain words is transcribed as a Markdown table instead; if its lines, arrows or shapes carry meaning, flag it as a drawing.
5. **Add two properties** to the note: `transcription: draft` and `scan_pages:` (a list of the scan file names it came from, such as `IMG_0805.jpg`).
6. **Log it:** one `transcribe` entry per batch, with the format in `_AGENTS.md`. Think: what I asked for. Calculate: scans read, notes made, how many drawings and unsure words are flagged. Leave Verify empty; the queue logs each verification as its own `verify` entry.

The agent never verifies a transcription or deletes a scan, and edits a verified note only if I ask.

## Drawing flags

A drawing is anything that isn't text: a graph, chart, diagram, map, sketch, symbol or doodle. The agent leaves this where it occurs:

```
> [!drawing] Short label
> One or two plain sentences on what it shows. No interpretation.
> scan: IMG_0805.jpg
```

In the queue I choose one of three things for each drawing flag:

- **Keep screenshot.** I drag a box over the scan (or take the whole page); the queue saves that crop to `_attachments/Tinmind/` and replaces the callout with `![[the image]]`.
- **Recreate.** The callout becomes `> [!recreate] ...` and the scan is kept, so I can't verify the note yet. When I ask, the agent replaces the callout with a Mermaid diagram, a Markdown table or similar, using only what the drawing shows and my labels, and puts `%% recreated: IMG_0805.jpg | Short label %%` on the line below. In the queue I compare it to the scan and click **Looks right**, which removes that line. If a drawing can't be recreated faithfully, the agent says so and leaves the callout for me to turn into a screenshot.
- **Leave out.** The callout is removed and nothing replaces it.

## Review (the queue)

The **Transcription queue** (Alt+T) lists notes with `transcription: draft`, scan on the left, editable text on the right.

- **Verify** is blocked while any drawing flag is open or waiting to be recreated or checked. If unsure words remain, I confirm that I want to verify anyway.
- **Verifying** removes `transcription` and `scan_pages`, moves the scans to the trash (kept if another unverified note lists the page), and logs a `verify` entry.
- **Discard transcription** deletes the draft note, keeps the scans so the agent can try again, and logs my reason, as for any rejected draft ([[SCHEMA - Review#Draft vs. verified]]).
- **Skip** leaves the note as it is.

## What stays the same

The Tinmind stays outside queries, ingests, health checks and the index; its notes are not sources or wiki pages. To get one into the wiki, ingest it ([[SCHEMA - Ingest]]).
