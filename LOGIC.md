# Operate Help Book: how the HTML works

This document explains the whole Operate Help Book: what is on the page, what each click sets off, the logic behind each feature, and why it helps an L2 support team in a bank.

Function and variable names are given in `code` so you can find them with **Ctrl+F** in `index.html`. Line numbers change with every edit, so they are not used.

---

## 1. What it is, in one paragraph

The Operate Help Book is **one HTML page that works with no server, no internet and no installation**. Double-click it and it opens in the browser. Everything it does (searching replies, building SQL, reading logs, thread dumps and query reports, formatting JSON, cleaning files) happens **inside the browser on your PC**. No file you open is uploaded, nothing is sent anywhere, and no AI is used: every result comes from fixed rules written in the page. That is why it can be used on a bank PC with customer data.

**Rules the code follows everywhere**
- **Offline only.** There are no `fetch`, XHR or network calls. The spreadsheet library (SheetJS) is inside the page.
- **Locked by the browser.** A Content-Security-Policy at the top of the page makes the browser refuse every connection to a server, every outside script, style, font or image, frames, form posts and background workers. Even if code ever tried, the browser itself would block it (section 1.1).
- **Your files are never changed.** Logs, dumps and Excel files are read into memory and analysed; results are new downloads.
- **Masking** hides customer data (cards, accounts, PAN, Aadhaar, mobile, email, passwords) on screen, in copies and in reports when switched on (`laMask`). Reports are masked by default.
- **Text from files is never run as code.** Everything shown on screen goes through `escapeHtml` / `laEsc` first.
- **The browser only remembers small preferences** (theme, last Excel loaded, report details). Row IDs, log lines and config values are never stored.

### 1.1 The security lock (fully local)

These three lines are at the top of `<head>`, so they are in force before any code runs:

```
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline' file:;
      style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; media-src 'none';
      object-src 'none'; frame-src 'none'; child-src 'none'; worker-src 'none'; manifest-src 'none';
      form-action 'none'; base-uri 'none'">
<meta name="referrer" content="no-referrer">
<meta http-equiv="x-dns-prefetch-control" content="off">
```

| Way out of the PC | What the browser does |
|---|---|
| fetch, XMLHttpRequest, WebSocket, sendBeacon, EventSource (`connect-src 'none'`) | refused |
| Scripts from anywhere else (`script-src`): only the page itself and the `.js` files next to it | refused |
| Styles, fonts, images, audio / video from outside (`style-src`, `font-src`, `img-src`, `media-src`) | refused; only what is inside the page |
| Embedded pages, plug-ins, background workers (`frame-src`, `object-src`, `worker-src`) | refused |
| Form posts (`form-action 'none'`), changing the base address (`base-uri 'none'`) | refused |
| DNS look-ahead for link addresses; sending the page address to another site | switched off |

**What is still allowed, and why it is safe:**
- Reading the files you choose, on this PC.
- Downloads you click (Excel, HTML, .sql, .log). These are made in the browser as `blob:` files and saved on this PC.
- Copying to the clipboard.
- Storing small preferences in this browser (section 12).

**The only way anything opens outside the page** is a link you click yourself in **DB Queries → Project URLs**: your own UAT / PROD / DR addresses, opened in a new tab without sending this page's address (`rel="noopener noreferrer"`). If those rows are left empty, nothing can be opened at all.

**Save as HTML keeps the lock:** the saved copy is made from the page itself, so it carries the same three lines.

**How it is proven:** the security test opens the page and records every request it makes while every feature is used:
- replies, all four DB tabs and Excel load / download;
- the Log Analyser with a zip of logs, dumps and query reports, the incident report and the reader;
- Formatter, Compare, config compare and the Sanitizer;
- Save as HTML.

The result must be **0 requests** to any server. The test then deliberately tries fetch, XHR, WebSocket, beacon, an outside image, script, stylesheet, an iframe and a form post. All are refused by the browser's policy, and none reaches the network.

---

## 2. Two versions of the same page

| File | What it is | When to use |
|---|---|---|
| `index.html` + `xlsx.core.min.js` + `faq-data.js` + `db-data.js` + `wf-data.js` | The source. The page loads the four `.js` files next to it. | Development; editing the built-in data. |
| `operate-help-book-standalone.html` | The same page with the four `.js` files built in (made by the build script). | **What users get.** One file to copy, email or put on a shared drive. |

The built-in data scripts keep the marker `data-ohb-data="…"`. **Save as HTML** uses that marker to swap in the current data (section 9.3).

---

## 3. Anatomy of the file

```
<head>
  <style> … </style>              ← all design: colours as variables (light and dark), layout, every component
<body>
  Top bar                          ← Load File · Excel ▾ · Save ▾ · dark / light
  Hero                             ← badge, big title, one-line description (changes per section)
  Section tabs                     ← Ticket Replies · DB Queries · Log Analyser · Formatter & Tools · Data Sanitizer
  Search box                       ← one box, searches whatever section is open
  <main> five views, one shown at a time:
     #view-tickets   #view-db   #view-log   #view-tools   #view-sanitize
  Overlays (hidden until needed):
     reply editor (modal) · Ctrl+K search everything (spotlight) · Excel load window (.xl-ov)
     full log reader (#fvOverlay) · toast message (#toast)
<script src="xlsx.core.min.js">    ← SheetJS: reads / writes Excel, CSV, Numbers, ODS
<script src="faq-data.js">         ← FAQ_DATA: built-in ticket replies
<script src="db-data.js">          ← DB_DATA: built-in saved queries
<script src="wf-data.js">          ← WF_DATA, WF_META: Home Loan queries by workflow
<script> … main program … </script>
```

The main program is one script, in this order:

1. **Start-up helpers.** `OHB_PAGE` (a clean copy of the page for Save as HTML), `RX` (search patterns that still work on older Safari), Mac shortcut labels (`macKeys`).
2. **Section config and state.** `SECTION_CONFIGS` holds each section's title, text and search placeholder. `currentSection` and the `state` / `dbState` / `logState` objects hold what is selected.
3. **Ticket Replies and DB Queries.** Filtering, rendering, favourites, copying.
4. **Excel in / out** (`xl…`), **Ctrl+K search** (`openSpotlight`), keyboard shortcuts, the reply editor (`openModal`).
5. **Save as HTML / Save data**, then **boot** (the start-up that decides which data to use).
6. **Log Analyser** (`la…`): reading, parsing, analysis, the report, the full-file reader (`fv…`), memory of earlier logs, **Search in files** (`fs…`), **Trace an ID** (`tr…`).
7. **Queries by workflow** (`wf…`) and **Project URLs** (`ur…`).
8. **Formatter & Tools** (`tt…`), **Column to SQL list** (`ct…`).
9. **Data Sanitizer** (`ds…`).
10. **Application journey and ticket note** (`laJourney…`, `laNote…`), **Data-fix script** (`fx…`), **Script check** (`sk…`), **Config compare** (`cf…`).
11. **Formatted Excel writer** (`xw…`), **Thread dumps** (`td…`), **Slow queries** (`sq…`).
12. **One upload, one report** (`rp…`): file recognition, overview, findings, the Excel incident report.

---

## 4. What happens when the page opens

```
page opens
 │
 ├─ OHB_PAGE = copy of the page as opened             (kept for "Save as HTML")
 ├─ RX_FULL = does this browser support lookbehind?   (older Safari: simpler patterns)
 ├─ theme restored from localStorage "faq-theme"
 ├─ categories built from FAQ_DATA
 │
 └─ boot()
     ├─ try to load operate-data.js from the same folder
     │     found      → compare its OHB_SAVED_AT with the page's OHB_EMBED_AT and the browser's "ohb-loaded-at"
     │     not found  → compare the page's data with the browser's
     │   the NEWEST of the three wins:
     │     page built-in data   (OHB_EMBED_AT, set by Save as HTML)
     │     operate-data.js      (OHB_SAVED_AT, set by Save data)
     │     last Excel loaded in this browser (localStorage "ohb-faq", "ohb-db", "ohb-wf", "ohb-urls", time "ohb-loaded-at")
     │
     ├─ render(): favourites, copy counts, categories, replies, DB view
     ├─ DB Queries view restored ("ohb-wf-ui": saved / workflow / URLs / data fix)
     └─ macKeysPage(): on a Mac, every "Ctrl+" label becomes "⌘"
```

**Why "newest wins":** a colleague may open an older shared HTML while their browser remembers a newer Excel, or the reverse. The rule makes sure nobody silently works on stale data.

---

## 5. Things that work on every page

| You do | What fires | What happens |
|---|---|---|
| Click a section tab | `switchSection(section)` | Shows that view; hero title and text from `SECTION_CONFIGS`; search placeholder; wide layout for tools and reports. |
| Type in the search box | `searchInput` input (debounced) | Routed by section: replies (`getFilteredData`), DB queries (`getDBFiltered` / `wfRender` / `urRender`), Log Analyser (`laRefresh` filters log lines). |
| Press **/** | keyboard handler | Focus the search box. |
| **Ctrl/⌘+K** | `openSpotlight` | Search everything: replies and SQL. **Enter** copies the first result. |
| **Esc** | keyboard handler | Closes the editor, search, reader or Excel window; clears search. |
| Dark / light button | theme toggle | Sets `data-theme` on the page; saved as `faq-theme`. |
| Any copy button | `writeClipboard(text, cb)` | Copies, with a fallback for browsers that block the clipboard; shows a toast. |
| Toast | `showToast(msg)` | Short message at the bottom; on a Mac "Ctrl+" reads "⌘". |

---

## 6. Ticket Replies

**Data:** `FAQ_DATA = [{ id, category, question, answer }]`.

| You do | What fires | Logic |
|---|---|---|
| Open the section | `renderFAQs` | Lists replies grouped by category; favourites pinned on top (`ohb-favs`); counts per category. |
| Click a category | category tabs → `renderFAQs` | Shows only that category. |
| Type a search | `getFilteredData` | Matches question, answer and category; highlights the words (`highlightText`). |
| Click a question | accordion toggle | Opens the answer. |
| **Copy** | `writeClipboard(answer)` | Copies **only the answer**, ready to paste in a ticket. Copy counts are stored (`ohb-cc`) to rank popular replies. |
| **Edit & Copy** | `openModal(item, …, "edit")` | Edit the text for this one ticket and copy it; the saved reply is not changed. |
| ☆ | favourites helpers | Pins the reply; remembered (`ohb-favs`). |

**How it helps:** consistent, approved wording in seconds, and no hunting through old tickets.

---

## 7. DB Queries (four tabs)

### 7.1 Saved queries
**Data:** `DB_DATA = [{ id, category, name, sql, … }]`. `renderDB` groups them; **Copy SQL** copies the query. Favourites are stored in `ohb-db-favs`.

### 7.2 Queries by workflow (Home Loan)
**Data:** `WF_DATA = [{ id, journey, stage, tab, section, subsection, name, sql, notes }]` and `WF_META[journey] = { idPrefix, idWidth, schema, schemas }`.

| You do | What fires | Logic |
|---|---|---|
| Type **Application ID**, e.g. `987` | parameter input → `wfRender` | Expands to the full ID with the journey's prefix and padding, e.g. `HLOS-0000000000000987`. |
| Type **F Key** / choose **Schema** | same | Placeholders in each query are filled: `{app_id}`, `{f_key}`, `{schema}.` (`wfResolve`). Schema can be candlp, candlp_uat, none, or typed. |
| Tabs and sections | `wfRender` | The tree from your photos: journey › tab › section › subsection. LEAD CAPTURE stage disabled. |
| **Copy**, copy section / tab | copy handlers | Copies one query or all of a section / tab with `-- path` comments. |
| **Edit** | inline editor | Change a query for this case only, or save it back to the tree (values turn back into placeholders). |
| Import text | `wfParseText` | Reads the Notepad++ layout ("HOME LOAN" › tabs › queries) and turns literal IDs into placeholders. |

Values typed are remembered per journey (`ohb-wf-vals`); the tree is stored in `ohb-wf`.

### 7.3 Project URLs
**Data:** `URL_DATA = [{ group, name, uat, prod, dr, notes }]`. The UAT / PROD / DR switch stays in one place; PROD shows a red warning. Links that are not http(s) are shown as text only (safety). Stored in `ohb-urls` / `ohb-url-ui`.

### 7.4 Data fix & script check (one page)

**Data-fix script** (`fxInit`, `fxGen` runs on every keystroke)

```
table, key column, "column = value" lines, pasted IDs (or Excel rows with a header)
   ↓ checks: names valid · at least one row ID (never a whole table) · repeated IDs removed
   ↓ values: text quoted ('O''Brien'), numbers / NULL left alone, "=sysdate" kept as SQL
   ↓ script:
     1. backup   create table bkp_<ticket>_<table> as select … where key in (…)
     2. change   inside begin … if sql%rowcount <> N then rollback; raise …; end; /
     3. check    select key, columns … where key in (…)
     4. commit   (commented out unless ticked)
     ROLLBACK    update … set (cols) = (select … from backup) / insert back for a delete
   IN lists over 1,000 IDs are split (Oracle limit).
```
The form is remembered (`ohb-fx`); **row IDs are never stored**. **Check this script ↓** sends the script to the checker below.

**Script check** (`skInit`, `skRun`): `skSplit` cuts the script into statements. It understands comments, quoted text, PL/SQL blocks that end with `/`, and SQL*Plus commands. Each statement is then checked:

| Must fix | To review |
|---|---|
| UPDATE / DELETE without WHERE · `WHERE 1=1` · DROP / TRUNCATE with no backup earlier · test schema (`_uat`, `_sit` …) in a PROD script · DROP COLUMN | no schema prefix · INSERT without a column list · INSERT … SELECT * · no COMMIT after changes · DDL that silently commits earlier changes · `&` prompts without `set define off` · unterminated statement · GRANT / REVOKE · DROP … PURGE |

Clicking a finding selects that line in the script.

---

## 8. Log Analyser: one upload, one report

### 8.1 The flow

```
Drop / choose files, or "Or paste text"
   │  handleLogFiles(list, onDone, append)
   ▼
rpExpand        opens .zip and .gz; skips Mac junk files (.DS_Store, ._x)
   ▼
rpClassify      per file, by CONTENT (not by name):
   ├─ spreadsheet (xlsx/xls/ods/numbers) with SQL + time columns  → "Slow-query report"
   ├─ text with "Full thread dump", 3XMTHREADINFO (IBM), or ≥3 thread headers → "Thread dump"
   │     (plus lots of normal log lines → also read as a log, e.g. Console.log)
   ├─ HTML with a query table (AWR), CSV / TSV / SQL*Plus with query columns → "Slow-query report"
   ├─ other text → "Log"
   └─ picture, heap dump, Word, our own report, empty → "Not used", with the reason and what to do
   ▼
rpAnalyse
   ├─ logs   → laParseFiles → laAnalyse                 (logA)
   ├─ dumps  → tdCompute → tdParseText / tdParseJavacore → tdAnalyse   (td.res)
   └─ reports→ sqCompute → sqBuild (+ sqCompare)        (sq.cur, sq.cmp)
   ▼
rpRender        Overview (rpOverviewHtml) + Logs (laRender) + Thread dumps (tdRender) + Slow queries (sqRender)
```

**Add files** appends to what is loaded (`rp.appendNext`). **Start again** clears everything.

### 8.2 The overview: status and findings

`rpFindings` collects findings from all three areas. Each finding has a **severity, area, finding, evidence, impact and recommended action**. They are sorted Critical → High → Medium → Low and numbered F-01, F-02 …

| Area | Turned into a finding when… | Recommended action (summary) |
|---|---|---|
| Logs | a known problem from the library (`LA_KB`) matches | the library's "what to check" |
| Logs | a FATAL / ERROR pattern repeats (duplicates of the same failure merged) | read the stack trace / root cause |
| Logs / data | `result==>[[]]` after a query (blank result) | run the query; create / sync the missing data |
| Logs / applications | applications (cases) with errors | Application journey + ticket note |
| Logs | long silence or start / stop activity | check monitoring / restarts |
| Threads | deadlock | restart the node; defect on lock order |
| Threads | pool ≥ 90% busy | fix what threads wait on before resizing the pool |
| Threads / DB | ≥ 3 threads waiting on the database | AWR top SQL, blocking sessions |
| Threads / integration | ≥ 3 threads waiting on another system | downstream health, timeouts |
| Threads / locks | ≥ 2 threads waiting for one lock | less work inside synchronized code |
| Threads | same line in every dump (stuck) | check what that line waits for |
| Threads / CPU | ≥ 1 s CPU used between dumps | look for a loop |
| Database | one query ≥ 20% of all time | execution plan / cache if called in a loop |
| Database | query slower than the "slow" threshold per run | fix access path (full scan hints) |
| Database | slower or new compared with an earlier report | compare plans, statistics, plan baseline |

**Status** (`rpStatus`): **Red** if any Critical or High finding, **Amber** if any Medium, otherwise **Green**. The period (`rpPeriod`) runs from the earliest to the latest time across logs and dumps.

### 8.3 Reading logs (`laParse`, `laParseFiles`, `laAnalyse`)

- **Decoding** (`laDecode`): UTF-8 / UTF-16 detected; colour codes and XML logs cleaned (`laPrep`).
- **Timestamps** (`laTs`, `LA_TS`): many formats (ISO, `[04 Dec 2026 10:47:03,669]`, Apache, syslog…). The format most lines use is taken as the line's time, so a date inside a message isn't mistaken for it.
- **Entries:** a line with a time starts an entry; lines without one (stack traces, JSON) belong to the entry above. The two-line format `[time] -` + message on the next line is joined into one entry.
- **Level** (`laLvl`): FATAL / ERROR / WARN / INFO / DEBUG. When a line has no level, errors are **inferred** from words like "Exception", "failed", "unable to" (`laInfer`).
- **Enrichment** (`laEnrich`): application / case ID at the start of the line (`LA_CASE_RE`, e.g. `LOS-0000…`), known-problem match (`laKbMatch`), API error codes, HTTP codes, root cause from the deepest "Caused by".
- **Grouping:** similar lines are merged by a signature (`laSig`) that ignores numbers and IDs, so 500 copies of one error become one pattern with a count.
- **Analysis** (`laAnalyse`): counts by level, groups, services, cases, APIs (failures linked to the last call in the same case), a timeline, plain-English key findings (`laInsights`), and blank query results (`laEmpties`; only SELECTs count, because an UPDATE that returns nothing is normal).

**In the Logs section you can also:**
- **Application journey** (`laJourneyOf`): for one application, the screens / controls in order (from `control : X` and `eventHandlingFunc::X::`), workflow activity (`Activity : Branch Maker`), a time strip of errors, blank results and waits over 5 s, and **where it stopped and why**.
- **Ticket note** (`laNoteText`): internal (L2 → L3) or branch wording, filled from the facts above. It adds the exact query that returned nothing, matching **Queries by workflow** entries with the ID and schema filled in, a matching **Ticket Replies** answer, and an optional log extract. It is a fixed template, not AI.
- **Full-file reader** (`fvOpen`): every line, virtual scrolling for big files, levels coloured, find, go to line.
  - **Mark** any selected text (up to 5 colours).
  - **Show only this** keeps only the entries of one application, each kept whole, between From / To times. Everything else collapses into "N lines hidden" bars that you can open.
  - **Copy shown lines** or **Save as .log** gives a clean extract for a ticket.
- **Memory of earlier logs** (`laMemSave`): compare with earlier runs (new, gone or more frequent errors). It is off by default; when switched on, only masked summaries are kept.
- **Exports:** CSV / JSON of issues, known problems, APIs, cases and blank results.

### 8.4 Thread dumps (`td…`)

- **HotSpot / OpenJDK** (`tdParseText`): thread header (`"name" #id prio tid nid state`), `java.lang.Thread.State`, frames, `locked`, `waiting to lock`, `parking to wait for`, ownable synchronizers. Dumps are split at "Full thread dump" and timed by the line above. `[stdout]` prefixes from JBoss Console.log are removed.
- **IBM javacore** (`tdParseJavacore`): `3XMTHREADINFO` threads, `4XESTACKTRACE` frames, `5XESTACKTRACE` entered locks, `3XMTHREADBLOCK` (blocked on X, owned by Y), CPU time, local date line.
- **Analysis** (`tdAnalyse`):
  - **Pool** = thread name without numbers (`default task-N`).
  - **What each thread is doing** (`tdDoing`): waiting on the database (oracle.jdbc…), waiting on another system (socket read, HTTP client), waiting for a lock, running code, idle in pool, JVM.
  - **Who blocks whom:** lock id → holder → waiters.
  - **Deadlocks:** cycles in "waits for the holder of" (reported once across dumps).
  - **Identical stacks grouped.** "Your code" is found automatically (the most common non-framework package) and can be set by hand.
  - **Stuck threads:** the same thread on the same line in every dump.
  - **CPU used between dumps** (`tdHot`).

### 8.5 Slow queries (`sq…`)

- **Reading** (`sqTables`): Excel / CSV / ODS / Numbers through SheetJS; pasted grids (tabs); CSV text; SQL*Plus fixed width (column widths from the `----` line); HTML tables (AWR). For a report this page made earlier, only its "All rows" sheet is read.
- **Columns by name** (`sqDetect`, `SQ_ROLES`): SQL_ID, SQL text, elapsed / duration, per run, worst run, executions, rows, buffer gets, disk reads, CPU, user / schema, module, time. The header row can be anywhere in the top 15 rows. Columns can be re-assigned by hand.
- **Units:** taken from the header (µs, ms, s, min, h). v$sql `ELAPSED_TIME` / `CPU_TIME` without a unit are microseconds. Values like `00:05:23` are read too.
- **Grouping** (`sqNormSql`): text quotes, numbers and binds become `?`, so the same query with different values counts once (all SQL_IDs kept). AWR full SQL text is taken from AWR's "SQL text" table.
- **Figures:** total, share %, runs, per run, worst run, rows / gets / reads / CPU (per run too). Load by table and by user / module.
- **Flags** (`sqFlags`): slow every time; run ≥ 1,000 times (loop?); > 10,000 reads per row; `SELECT *`; `LIKE '%…'`; function on a column in WHERE; no WHERE; `NOT IN (select)`.
- **Compare** (`sqCompare`): earlier report vs now gives new slow, slower (≥ 1.5× and +0.5 s), faster, and no longer present.
- **Copy plan query:** `dbms_xplan.display_cursor('<SQL_ID>')`.

### 8.6 The Excel incident report (`rpExcel` → `xwBook`)

The workbook is written **directly as Excel XML** (`xwSheetXml`, `XW_STYLES_XML`), because the built-in library can't write colours. That gives real formatting:

| Sheet | Contents |
|---|---|
| **Cover** | Ticket, environment, application, prepared by / on, period, **overall status** (coloured), customer-data note, executive summary (top findings + action), findings per severity, key figures, files analysed. |
| **Findings** | ID, Severity, Area, Finding, Evidence, Impact, Recommended action, **Owner, Due date, Status** (CAPA, for the team to fill), link to the evidence sheet. |
| **Timeline** | Errors / warnings / other per interval (empty intervals left out), when dumps were taken. |
| Evidence | Log issues, Known problems, Applications, No-row queries · Thread pools, Threads, Thread stacks, Blocking, Stuck threads, CPU by thread · Top SQL, SQL rows, SQL by table, SQL by user, SQL compare. |

Every sheet has a navy header row that stays in view and filters. Numbers are stored as numbers, and problem cells are red / amber / green. Pages print landscape at fit to width, with the header row repeated, **INTERNAL - CONFIDENTIAL** at the top and page numbers at the bottom. The file also carries document properties. **Customer data is masked by default** (report details → "Mask customer data in the report"). Report details are remembered (`ohb-rp`).

---

## 9. Excel in / out, sharing

### 9.1 Load File (top bar)
`mainExcelInput` change → `ohbReadBook` (Excel, Numbers, ODS, CSV / TSV / TXT in UTF-8 / UTF-16) → `xlReadWorkbook` → `xlParseSheet` recognises each sheet by its headers:

| Sheet kind | Needs columns | Matched by (Add mode) |
|---|---|---|
| Ticket replies | Question, Answer (Category optional) | question |
| DB queries | Name, SQL | name |
| Workflow queries | Tab, Section, SQL (+ Journey, Stage, Subsection, Name, Notes) | journey › tab › section › subsection › name |
| Workflow settings | Journey, ID prefix, ID width, Schema(s) | journey |
| Project URLs | Group, Name, UAT, PROD, DR (or Environment + URL rows) | group › name |

`xlOpenDialog` shows, per section, what is new, changed or the same. For each section you choose **Add to existing** or **Replace**. `xlApply` → `xlMerge` (only non-empty, non-default cells overwrite) → saved in the browser.

### 9.2 Excel ▾ (download)
`xlDownload(part)` writes everything or one section in the same layout, so it can be edited and loaded back.

### 9.3 Save ▾
- **Save as HTML** (`ohbSaveHtml`): takes `OHB_PAGE`, replaces the data scripts with one script holding today's data (`OHB_EMBED_AT`), and downloads one HTML. **Share just this file**: colleagues open it with no Excel needed.
- **Save data file** (`operate-data.js`, `OHB_SAVED_AT`): for the multi-file version kept in a shared folder.

---

## 10. Formatter & Tools (three tabs)

| Tab | What fires | Logic |
|---|---|---|
| **Format & edit** | `ttDetect` → `ttBeautify` | Detects JSON / XML / SQL / JWT. JSON uses its own parser (`ttJsonParse`) so long account numbers keep every digit; errors point to line and column. The editor has line numbers, find & replace, go to line, Notepad++ shortcuts (duplicate / move line), and tools (JWT decode, timestamps, hashes). Clicking a line highlights its whole JSON / XML block. |
| **Compare** → *Text* | `ttCompare` | Side-by-side line diff with next / previous difference. |
| **Compare** → *Config files* | `cfInit`, `cfRun` | `.properties`, `.env`, YAML, XML (`standalone.xml`) or JSON are turned into key → value (`cfProps`, `cfYaml`, `cfXml`, `cfJson`) and compared by key for UAT / PROD / DR. It flags missing keys, odd values, **PROD / DR pointing at a test system**, and **a reused UAT password**. Secrets are never shown and nothing is stored. |
| **Column to SQL list** | `ctBuild` | Pasted column → `('a', 'b')`, `WHERE col IN (…)` split per 1,000, "which IDs are missing" queries, own template; compare two lists. |

---

## 11. Data Sanitizer

`dsAddFiles` → `dsLoad` (type by content: Word / Excel / PowerPoint via their zip XML, Numbers / old .xls / .xlsb via SheetJS, text / CSV) → `dsDetect` finds sensitive values with the `DS_DET` rules:
- **Checksums:** card (Luhn), Aadhaar (Verhoeff).
- **Patterns:** PAN, IFSC, GSTIN, passport, mobile, email, UPI, IP.
- **Labelled values:** account, DOB, names, addresses, passwords / tokens.

For each kind of value you choose **Keep, Mask, Tag or Remove**. `dsBuild` writes a cleaned copy in the same format (Office files keep their formatting; metadata can be removed), then **checks the result again** (inside `dsBuild`, shown as the green or red "Checked" box). Several files come back as one zip.

---

## 12. Data the browser remembers (`localStorage`)

| Key | Holds |
|---|---|
| `faq-theme` | dark / light |
| `ohb-faq`, `ohb-db`, `ohb-wf`, `ohb-urls`, `ohb-loaded-at`, `ohb-file` | the last Excel loaded (and when) |
| `ohb-favs`, `ohb-db-favs`, `ohb-cc`, `ohb-db-cc` | favourites and copy counts |
| `ohb-wf-ui`, `ohb-wf-vals`, `ohb-url-ui` | DB view, typed IDs / schema, URL environment |
| `ohb-tt` | formatter preferences |
| `ohb-fx` | data-fix form (**no row IDs**) |
| `ohb-rp` | report details (ticket, environment, application, prepared by, mask setting) |
| `ohb-log-memory`, `ohb-log-memory-on` | masked summaries of earlier logs, only if switched on |

Clearing the browser's site data resets all of it. The page then uses its built-in data.

---

## 13. Compatibility

- **Browsers:** Chrome, Edge, Firefox and Safari. On Safari before 16.4, search patterns fall back to simpler versions (`RX`), and Office files in the sanitizer show an "update Safari" message. Zip files are still written, without compression.
- **Mac:** Numbers files load; shortcuts show ⌘; replace is ⌘⌥F; hidden Mac files are skipped.
- **Phones and tablets:** every view fits 390 px wide.
- **Large files:** the log reader scrolls virtually, so only visible lines are drawn. Analysis of about 100,000 lines takes 1–2 s.

---

## 14. How it helps, by role

| Role | Before | With the Help Book |
|---|---|---|
| **L2 support** | Search old tickets for wording; write SQL by hand with the right ID format; scroll 100,000-line logs; write the ticket update. | Copy approved replies; workflow SQL with the ID filled; one report with what failed, where it stopped, the blank query and the action; ticket note in one click. |
| **Developers** | Read raw stack traces and thread dumps; hand-write data fixes; rebuild failing calls. | Grouped stacks with your code highlighted; data-fix script with backup, guard and rollback; journey per application. |
| **DBA / DB support** | Sort long-running query lists in Excel by hand. | Grouped queries ranked by time, CPU, gets or reads; full-scan hints; before / after comparison; plan query per SQL_ID. |
| **DevOps / release** | Compare configs side by side; review scripts by eye. | Config compare by key with test-system / reused-secret flags; script check before CAB. |
| **Managers / CAB** | Collect information from several people. | Excel incident report: status, executive summary, findings with owners and due dates, evidence, print-ready, masked. |

**Typical incident in 3 minutes**
1. Drop the Console.log, three thread dumps and the AWR report on the Log Analyser together.
2. Read the status and top findings. Each has evidence and what to do.
3. Click **Application journey** for the affected application, then **Ticket note → Copy**.
4. Fill **Report details**, then **Download report (Excel)** for the incident record.

---

## 15. Where to change things

| To change… | Look for |
|---|---|
| Built-in replies / queries / workflow | `faq-data.js`, `db-data.js`, `wf-data.js` (or load an Excel and Save as HTML) |
| Section titles and texts | `SECTION_CONFIGS` |
| Known log problems (meaning + what to check) | `LA_KB` |
| Timestamp formats | `LA_TS` |
| Application ID pattern at line start | `LA_CASE_RE` |
| Blank-result detection | `LA_EMPTY_RE`, `laEmpties` |
| Finding rules, severities, actions | `rpFindings`, `rpStatus` |
| File recognition | `rpClassify`, `rpIsDump` |
| Thread "doing" categories, framework packages | `tdDoing`, `TD_FRAMEWORK`, `TD_DB_RE`, `TD_NET_RE`, `TD_IDLE_RE` |
| Query report column names | `SQ_ROLES` |
| Slow-query flags | `sqFlags` |
| Script-check rules | `skRun` |
| Sanitizer rules | `DS_DET` |
| Masking on screen / in reports | `laMask` |
| Excel report layout and styles | `rpExcel`, `XW_STYLE`, `XW_STYLES_XML` |
| Colours (light / dark) | the `:root` variables at the top of `<style>` |

After editing `index.html`, rebuild the single file (`operate-help-book-standalone.html`) with the build script.

---

## 16. How it is tested

The automated tests drive a real Chrome browser (Playwright): clicking, typing and dropping files on both versions. There are about 700 checks across these suites:
- **Every section:** ticket replies, DB / workflow / URLs, Excel load and download, Save as HTML, Mac and older Safari, Formatter, Sanitizer.
- **Log Analyser:** the reader, Search in files, Trace an ID, journey and ticket note, thread dumps and slow queries, and the one-upload report.

**Downloaded Excel files** are opened with a second library (openpyxl) and with LibreOffice to confirm they are valid. Layout is measured at phone and laptop widths. **Manual checks** for the bank PC (real files, Microsoft Excel, network off) are listed in *Operate Help Book – test plan and results.xlsx*.
