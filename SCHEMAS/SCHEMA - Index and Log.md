---
type: schema
status: verified
owner: Harrison Nickles
updated: 2026-12-08
verified_on: 2026-12-08
---
The index, log and git rules beyond those in `_AGENTS.md`.

## The index

- `_index.md` lists **every page** in `Wiki/`, `Perspectives/`, and `Sources/Source Cards/`, grouped by type, with a count per group and a total at the top.
- Under each type, pages are listed alphabetically in one list, with no split by status. Each entry is one line: `- [[Page Name]] — one-line summary`. The index does not show whether a page is draft or verified; the review queue and the page's own `status` do.
- **Concepts and Glossary are split by first letter** (`### A`, `### B` ...; `### 0–9`), only for letters that have pages.
- **A Jump to line** under the total links each type's heading, counts included (`[[#Concepts (94)|Concepts]]`).
- `cssclasses: coppermind-index` (styled by the `coppermind.css` snippet) affects looks only.
- **Nicrosil keeps the index up to date; the agent doesn't edit it.** It runs on open and after changes (setting **Keep the index up to date**), or by the **Update the index now** command. A run that would remove over 20 entries or add over 100 stops with a notice.
- Not in the index: the rule files in `SCHEMAS/`, Triage (a plan), `Ingestion/Raw/` (sources not yet ingested), the log and the reports in `Health Checks/` (records), and `Tools/`.
- **The summary comes from the page.** The text after the dash is the first sentence or two of the page's `> [!summary]` callout, cut to about 150 characters. To change an entry, change the callout, not the index. I can still edit a line by hand, and Nicrosil leaves a line that has a summary alone.
- I check the index each health check; the script compares it to the pages.

## The log

- Placement, format, operations and the ask-for-a-reason rule are in `_AGENTS.md`.
- `transcribe`: one entry per batch of scans ([[SCHEMA - Transcription]]). Verify stays empty, because [[Nicrosil]]'s Transcription queue logs each verify or discard.
- `schema` (rule files, `_AGENTS.md`, templates) and `tool` (`Tools/`, Nicrosil): one entry per session. A `tool` entry names the new version and what to check ([[SCHEMA - Changes]]).
- **A `health-check` entry links its report** (`Health Check YYYY-MM-DD`) and gives the counts, not each flag.
- Entries use `###` headings (Nicrosil folds them).

### One file per month

- `_logs/` has **one file per month**, `_log MM-YY`. Nicrosil starts each new one; if it is missing, copy the latest header. Earlier months are records: no `status`, not indexed.

### Reading the log

See `_AGENTS.md`, Saving tokens.

## Version control (git)

- The vault is a git repository. **A commit marks the end of the verify step:** it is the moment changes become part of the baseline.
- I make the commit (see [[Setting Up Git for the Coppermind]]).
