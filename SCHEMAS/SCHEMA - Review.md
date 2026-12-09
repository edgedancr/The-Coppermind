---
type: schema
status: verified
owner: Harrison Nickles
updated: 2026-12-08
verified_on: 2026-12-08
---
Draft to verified, changes to verified pages, and review size. Applies to wiki pages, source cards, perspectives, and `SCHEMAS/`.

## Draft vs. verified

1. **Every wiki page, source card, and perspective has a `status`**: `draft` (not yet reviewed by me) or `verified` (I reviewed and approved it).
2. **The agent only creates drafts,** written directly into the vault so I can review them in Obsidian.
3. **Only I make a page verified:** by changing the property, clicking Nicrosil's **Verify** button ([[Nicrosil]]), or telling the agent "mark it verified" for that page (it then sets `status: verified` and `verified_on`, and logs it).
4. **"Saved as final" means verified and committed to git.** A draft in the vault is a proposal, not part of the wiki's baseline.
5. **Changing a verified page's content sets it back to `draft`**, logged, with a note (rule 8). Mechanical fixes (a link after a rename) keep the status but are logged.
6. **A rejected draft is deleted, never kept,** and the rejection is recorded in the log with my reason. The **Reject** button does this, and also removes the page from the index.
7. **Drafts don't sit forever.** A health check flags any draft older than 14 days.

## Changing a verified page

8. **The agent changes a verified page only when I tell it to,** and in the same edit sets `status: draft`, keeps `verified_on`, and adds one `changes_since_verified` line per change: `YYYY-MM-DD: what changed (why)`.
   - A one-place change ends with `[[#Heading]]` (the heading's own words) so Nicrosil can jump there; a page-wide change needs no link.
   - Keep the line in quotes in the properties. A later edit adds another line.
   - The field lives in the properties, never in the page text.
   - When I verify the page, the field is deleted; the log keeps the history.
   - A draft with `verified_on` and this field is a re-review: I check only the listed changes. A draft without the field is new.
   - The rule files in `SCHEMAS/` follow this rule too; see [[SCHEMA - Changes#Changing the rules]].
   - **Exception, a typing pass:** a link I approve on its batch-review screen counts as my verification of that link, so the page stays `verified` with no note; see [[SCHEMA - Writing Pages#The typing pass]].

## Review size

- **Default: item by item.** I review each page and each proposed link.
- **Batch approval is allowed for mechanical changes only**: index updates, broken-link fixes, formatting, and typo fixes found in a health check. I read the whole batch before approving it.
- **Always item by item** for anything that touches a verified page, a source card's reliability rating, or attribution.
- I can switch to item by item at any time, and should whenever something looks off.
