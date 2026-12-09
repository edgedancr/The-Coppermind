---
type: schema
status: verified
owner: Harrison Nickles
updated: 2026-12-08
verified_on: 2026-12-08
---
How to write a wiki page, source card, or (for me) a perspective. Read only the sections your edit touches.

## Naming

- **The file name is the page title.** Use Title Case and plain words: `Automation Bias.md`, not `automation-bias.md`.
- **Use the singular** for concepts: `Hallucination`, not `Hallucinations`.
- **Spell out acronyms in titles** and put the acronym in `aliases`: `Analysis of Competing Hypotheses` with alias `ACH`.
- **Every file name is unique across the whole vault**, because links resolve by name.
- **Add a disambiguator in parentheses only when two pages would collide**, and make it readable to an outsider: `Leak (Intelligence)`, not `Leak (SI)`.
- **People:** first and last name: `Dalinar Kholin`.
- **Case studies:** the common name of the case, with the year when helpful: `Mata v. Avianca (2023)`.
- **Analyses:** a short descriptive title of the question answered: `Frameworks for Assessing AI Risk`.
- **Source cards:** `SRC - ` plus the source title: `SRC - SAIL Class Notes (Fall 2026)`.
- **Original source files** keep a descriptive name: `SAIL Class Notes (Fall 2026).md`. My own assignments keep the course's submission name (e.g., `Nickles_HW1_Unverified_GenAI_Information`).
- **Assignment guidelines** (handouts on how an assignment is done or graded) are named `<Course> - <Handout title>`; see [[SCHEMA - Ingest#Assignment guidelines]].
- **No dates in wiki page names.** Dates belong in sources, properties, and the log.
- **Exception:** records, which aren't wiki pages: `Health Check 2026-11-17`, `_log 11-26`.

## Page properties

Every page in `Wiki/`, `Perspectives/`, and `Sources/Source Cards/` starts with YAML properties. The templates in `_templates/` show the exact set for each type.

| Property | Values | Notes |
| --- | --- | --- |
| `type` | concept, glossary, framework, case-study, person, summary, prompt, workflow, guide, analysis, perspective, source | Required |
| `status` | `draft` or `verified` | Required. See [[SCHEMA - Review]] |
| `aliases` | list | Acronyms and other names |
| `courses` | SAIL, Intro to Intelligence, Freedom's Foundations | Which course(s) the content comes from |
| `sources` | list of source-card links | Every source the page draws on |
| `type_of`, `part_of`, `example_of`, `causes`, `counters`, `threatens`, `applies_to`, `requires`, `supports`, `contradicts`, `developed_by`, `summarizes`, `related` | lists of links | Typed links. See [[#Typed links]] |
| `drafted_by` | e.g. `Claude (claude-opus-5-5)` | The agent and model that wrote the draft |
| `drafted_on` | YYYY-MM-DD | |
| `verified_on` | YYYY-MM-DD | Set only when I verify the page |
| `changes_since_verified` | list of one-line notes | Only on a verified page the agent changed at my request. Not in the templates. See [[SCHEMA - Review#Changing a verified page]] |

Rules:
- Dates are always `YYYY-MM-DD`.
- Links in properties are written in quotes: `supports: ["[[Automation Bias]]"]`.

## Typed links

### Relationship types

Read each as "this page ___ the target." Table order is the order to try them (rule 4).

| Property       | Meaning: "This page ___ the target"                      | Example                                                                     |
| -------------- | -------------------------------------------------------- | --------------------------------------------------------------------------- |
| `type_of`      | is a kind of                                             | Large Language Model → type_of → Generative AI                              |
| `part_of`      | is a component or stage of                               | Attention Head → part_of → Self-Attention                                   |
| `example_of`   | is a specific case or instance of                        | Mata v. Avianca (2023) → example_of → Hallucination                         |
| `causes`       | leads to, enables, or makes more likely                  | Deepfake → causes → Liar's Dividend                                         |
| `counters`     | is a safeguard against, or mitigates                     | Analysis of Competing Hypotheses → counters → Confirmation Bias             |
| `threatens`    | undermines, erodes, or makes the target harder to achieve | Automation Bias → threatens → Human Decision Point                         |
| `applies_to`   | is a method, tool, or rule used on or governing          | Executive Order 12333 → applies_to → United States Intelligence Community   |
| `requires`     | is a framework, rule, or method that calls for the target practice | ODNI AI Ethics Framework → requires → Explainable AI              |
| `supports`     | gives evidence or argument for the target's main claim   | Mata v. Avianca (2023) → supports → Capability vs. Reliability              |
| `contradicts`  | argues against, or is in tension with, the target's main claim | Any "Sources disagree" callout that sets this page's claim against another page's |
| `developed_by` | was created, proposed, or argued by (the target is a person or organization page) | Bitter Lesson → developed_by → Richard Sutton        |
| `summarizes`   | is the summary of the source behind the target (summary pages only) | Summary - ICD 203, Analytic Standards → summarizes → ICD 203 Analytic Standards |
| `related`      | is connected, but none of the above fit                  | The last resort. Its reason must say why the closest type doesn't fit       |

`counters` and `threatens` are opposites: a safeguard counters a risk; a risk threatens what it undermines. A rule `applies_to` who or what it governs and `requires` the practices it calls for. A summary page uses `summarizes` for the one or two pages its source centers on, never `related`. `developed_by` may target an organization page only if one exists; otherwise name it in the text.

### Linking rules

1. **Store a relationship once, on the page the sentence starts with** ("ACH counters Confirmation Bias" goes on ACH). Never also store the reverse, as any type; backlinks show it.
2. **If that page is verified,** still add it there: in an ingest by the standing edit ([[SCHEMA - Ingest#4. Reconcile with what's there]]), in a typing pass once I approve it ([[#The typing pass]]), otherwise as a proposed before/after ([[SCHEMA - Review]]). Never put a `related` link on the other page instead.
3. **Typed links say how two ideas relate; plain links say "see also."** A link that only means "see also" ("Used in:", "See", "Compare") stays in the page text, not in `related`.
4. **Choose the type in table order.** Try each type from the top, and use `related` only when none fits. Every proposed `related` link names the closest type and says why it doesn't fit.
5. **When a "Sources disagree" callout sets a claim on one page against a claim on another page,** the agent also proposes a `contradicts` link between the two pages.
6. **Link the first mention of every page that exists,** of any type, on every type of page: wherever a page first names one by title or alias (plurals and short forms included). The summary callout counts as text; footnote definitions don't; a page never links to itself.
   - **Link the words as they are written.** Use display text when they differ from the title, so the sentence doesn't change: `[[Large Language Model|LLMs]]`, `[[Usama Bin Ladin|Bin Ladin]]`.
   - **Later mentions on the same page stay plain.**
   - **Same words, different thing: leave it plain.** "The Wall Street Journal" is not [[The Wall (FBI)]].
   - **A glossary term's "Used in:" line still names the concept and framework pages where it matters.**
   - These are "see also" links (rule 3). Add a typed link only when a type fits, and only on one of the two pages (rule 1).
   - Pages created before a link target existed get the link from the ingest that creates the target ([[SCHEMA - Ingest#5. Backfill links to the new pages]]).
7. **Link to a page that doesn't exist yet only if the agent is proposing to create it** in the same operation. Otherwise use plain text.
8. **Links inside original source files are left alone**, even if they point to notes outside this vault.
9. **A typed link is stated or inferred.** *Stated:* the source says the relation outright ("X mitigates Y"). *Inferred:* it follows from what the pages say, such as a definition naming its kind ("Narrow AI: AI built for one task" → type_of → Artificial Intelligence) or a principle a framework lists. Add both under the same rules; the report marks each inferred link with the words it rests on. Never infer from outside knowledge.
10. **Assignment guidelines take no typed links,** to or from them, except `applies_to` from a handout's source card to the source card of the assignment it governs ([[SCHEMA - Ingest#Assignment guidelines]]).

### The typing pass
Goes over existing pages one atlas topic at a time: retype `related` links (and check older ones), add typed links for pages already linked in text or a property, and link connected pages never linked.

- **Candidates come from the script.** `python Tools/health-check/coppermind_check.py --untyped "<topic>"` lists them with the sentence each rests on. The agent judges about 25 to 50 in a batch and reads only the pages in that batch.
- **The linking rules apply unchanged.** Mark every link stated or inferred (rule 9) with the exact sentence it rests on; "Used in:", "See" and "Compare" links stay plain unless a type clearly fits.
- **Every link, stated ones too, is proposed and written only once I approve it.**
- **A new connection needs the strongest evidence:** both pages must say enough to show the relation without outside knowledge. At most **3** new connections per page per pass.
- **Verified pages: my approval is the verification.** Change only typed-link properties, never text, and only for links I approved (on [[Nicrosil]]'s batch-review screen or from your list). The page stays `verified`, with no `changes_since_verified` line.
- **Never touched:** `Ingestion/Raw/`, `The Tinmind/`, `Perspectives/`, `_index.md`, assignment-guideline source cards (rule 10), and any page text.
- **Records:** one log entry per batch (operation: `typing`), with links I reject listed under **Verify** as usual. The health-check counts are compared before and after each batch.

## Citations

1. **Cite every factual claim (or group of claims from one source) with a footnote right after it,** linking the original source and a location, with readable display text:
   - Class notes, by date heading: `[^1]: [[SAIL Class Notes (Fall 2026)#10/20/26|SAIL notes, 10/20/26]]`
   - Classical texts, by Stephanus or Bekker number, plus where I took the note: `[^2]: Republic 425, via [[Freedom's Foundations 1 Class Notes (Fall 2026)#9/9/26|FF1 notes, 9/9/26]]`
   - PDFs, by page: `[^3]: [[ODNI Principles of AI Ethics.pdf#page=2|ODNI, p. 2]]`
   - Other sources: a link to the source card plus a page, section, or timestamp.
   - **Class-notes display text is always `<Course> notes, M/D/YY`** (`Intro notes, 10/20/26`).
   - Web pages used only for a guide about the Coppermind's own tools (not course content) may be cited by URL directly in the footnote, without a source card.
   - **Cite the original, never its `(text).md` copy:** the copy's `## Page N` is PDF page N, so cite `[[<name>.pdf#page=N|...]]`.
2. **How footnotes are written.**
   - **IDs are numbers,** in order of first use. When adding to a page, take the next unused number; never renumber.
   - **Definitions go in a `## Footnotes` section, the last section of the page**, one per line: `[^1]: <citation>`.
   - **One footnote per source and location.** A second claim from the same place reuses its number. A claim with two sources gets two markers side by side: `[^2][^3]`.
   - **The marker goes after punctuation** (`.`, `,`, `;`, `:`, a closing quote), but before a dash.
   - **Markers can go in callouts and tables; definitions never do.** In a table, write the link in the definition with a plain `|`, not the table's `\|`.
   - **A source named as part of the sentence stays an inline link,** with no footnote: `All from [[Intro to Intelligence Class Notes (Fall 2026)#9/29/26|Intro notes, 9/29/26]] unless noted.` Links to wiki pages are not citations.
3. **Every source a page cites is also listed in its `sources` property.**
4. **Unsourced-background callouts** (`_AGENTS.md`) must be sourced or deleted by me before I verify; a verified page has none.
5. **Direct quotes** use quotation marks or a blockquote and name the speaker; the footnote gives the location.

## Attribution: whose voice is this?

My class notes mix four voices, and the wiki keeps them separate:

| Voice | How to write it |
|---|---|
| **A source or author** (a book, article, quoted person) | Name them: "Heuer developed ACH to counter confirmation bias…" |
| **The instructor / course** | Name the course in the text; the footnote gives the date: `SAIL presented the Three-Ps framework as…[^1]` |
| **A guest lecturer** | Name them, by the title and name my notes give, with the course in the text and the date in the footnote: `In an Intro to Intelligence guest lecture, CDR Blocker argued…[^2]` |
| **Me** | Never in a wiki page as fact. My views go in `Perspectives/`, or in a `## My Take` section that only I write |

Rules:
- **By default, content in my class notes is treated as what was taught in class**, unless it is quoted (then it belongs to the person quoted).
- **Guest-lecture content is the guest lecturer's,** not the course's; attribute it by name. The name is the only personal detail that goes in the wiki (no contact, residence or other information). No People page for a guest lecturer unless I ask.
- **If a line in my notes sounds like an opinion** and may be the instructor's or mine, don't guess. Flag it:
  ```
  > [!question] Whose view is this?
  > "<the line from my notes>"[^n]
  ```
  I resolve it before verifying: attribute it, move it to Perspectives, or cut it.

## Source reliability

Each source card rates the source with the Admiralty Code. The agent may propose a rating with a one-sentence reason; I set the final rating.

| Reliability of the source | Credibility of the information |
|---|---|
| A: Completely reliable | 1: Confirmed by other sources |
| B: Usually reliable | 2: Probably true |
| C: Fairly reliable | 3: Possibly true |
| D: Not usually reliable | 4: Doubtful |
| E: Unreliable | 5: Improbable |
| F: Cannot be judged | 6: Cannot be judged |

## Page style

- **Open with a `> [!summary]` callout:** two or three plain sentences explaining the idea to a smart reader who wasn't in the class (for a glossary term, its definition).
- **Then use nested bullets**, the way I take notes, for the details.
- **Use `==highlight==` for the key claim or two** on the page, as I do in my notes. Use **bold** for terms being defined. Don't overuse either.
- **Write for an outsider:** spell out acronyms on first use, and never say "in class" without naming the course and date.
- **Keep the tone neutral and plain**, in the spirit of ICD 203: report what sources say, attribute claims, and don't editorialize.
- **Length:** glossary terms are 1–3 sentences plus links. Concept and framework pages are usually 150–500 words. Split anything longer into linked pages.
- **Don't repeat the title as a heading at the top of the page**; Obsidian already shows it.
