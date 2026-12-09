---
type: schema
status: verified
owner: Harrison Nickles
updated: 2026-12-08
verified_on: 2026-12-08
---
How the rules, templates, and tools change, and how each change is recorded.

## Changing the rules

The rules are `_AGENTS.md` and the files in `SCHEMAS/`. Together they are one rulebook with one version number, kept in the `version` property of [[SCHEMA]].

- **The agent may suggest changes in chat; only I approve them.** It edits a rule file only when I ask for a specific change.
- **One rule, one file** ([[SCHEMA#The rule files]]): point to it, don't repeat it. Rules every task needs go in `_AGENTS.md`, which stays short.
- **Version numbers:** small clarifications bump the decimal (1.0 → 1.1); changes to structure or workflow bump the whole number.
- **One version per session** for all its rule changes, numbered by the largest, with one changelog line and one `schema` log entry; each changed rule still gets its own change-note line. The agent proposes several suggestions as one list, and I approve them item by item before any is made.
- **Every change gets three records, written in the same edit:**
  1. **A change note on each rule file changed:** set it to `draft`, keep `verified_on`, and add one `changes_since_verified` line per rule changed ([[SCHEMA - Review#Changing a verified page]]). Changes to `_AGENTS.md`, which has no properties, are noted on [[SCHEMA]].
  2. **A line in [[Schema Changelog]]** with version, date, files and sections, and what changed and why, in **about 60 words**, without restating rules. [[Nicrosil]]'s **Log a schema change** button adds it and updates the version in [[SCHEMA]].
  3. **A `schema` entry in the log.**

  A changelog line never stands in for the change note.
- **If the list of health checks changes,** the agent updates the Health Check Report template and the check script to match ([[SCHEMA - Health Check#The checks]]).
- **If a page type's properties or sections change,** the agent updates its template in `_templates/` in the same edit.
- **Keep rule edits tight:** change the existing sentence rather than adding one, and add no reason or example unless the rule would be misread without it. Then cut anything the edit made redundant.

## Tools

`Tools/` holds my working tools (extensions, scripts), each a single file, folder, or zip. They aren't sources or wiki pages: no `status`, no index entry, no verification.

- **I add and update the tools.** The agent may read them, and may build or revise one only when I ask.
- **A tool that helps feed the wiki** (such as the YouTube transcript extension) does not change the rules for sources: whatever it produces still goes through Ingest like any other source.
- **A tool that helps check the wiki** (the health check script) reads files and never changes them.
- **Naming:** a plain descriptive name, with the version in a zip's name only when I keep more than one (`yt-to-coppermind.zip`).
- **Plain files only,** so the folder stays portable ([[SCHEMA - Export]]).

## Nicrosil and other tools

- **Nicrosil** lives in `.obsidian/plugins/nicrosil/`. The agent changes it only when I ask.
- **Edit the parts, then build.** `main.js` and `styles.css` are built from `src/js/` and `src/css/`. Find the part by searching `src/` (table in `src/README.md`), read only the lines needed, edit in place (never rewrite a whole part when that will do), then run `python build.py` in the plugin folder; `python build.py --check` confirms they match. Never edit or read the built files whole.
- **Every change counts, even a one-line style tweak:** do everything below without being asked.
- **One version per session:** bump `manifest.json` once, at the first change (patch for fixes and looks, minor for a new feature). Keep one line at the top of [[Nicrosil Changelog]] and one `tool` log entry, updating both as changes land. Never rewrite a committed version's line.
- **Update the [[Nicrosil]] guide only when what Nicrosil does changes** (not for fixes or looks; it carries no version number). It is a verified page, so editing it sets `draft` with a change note ([[SCHEMA - Review#Changing a verified page]]).
- **A Nicrosil changelog line is at most two sentences:** what changed, as I would see it. No function names, CSS selectors, colors, sizes or other code details: git keeps the exact change.
- **Coppermind / Tinmind Gradient Style (CGS / TGS)** are defined at the top of `src/css/01-base-gradient-styles-queue-dialogs.css` (variables `--cm-gradient`, `--cm-tin-gradient`; classes `cm-gradient-style`, `cm-tin-gradient-style`); read those lines, not the guide. **For a menu, button, card, popup or dialog** (not a title), they also mean the menu style, described in the comment under those classes: build with its `--cm-menu-*` and `--cm-tin-menu-*` variables, never hard-coded colors, so the Tinmind follows.
- **Changelogs** (`_changelogs/`) are newest first (in the Schema Changelog, directly under `## Changelog`); past lines are never rewritten, and an agent reads one only to add a line or when asked. Describe looks there in a few words, not in the guide.
