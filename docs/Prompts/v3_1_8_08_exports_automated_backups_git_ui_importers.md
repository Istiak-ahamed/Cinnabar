# PHASE 08 — SPECIALIZED EXPORTS, CUSTOM CSS THEMES, AUTO BACKUPS, VISUAL GIT & IMPORTER

> **Primary Focus:** Ship every publishing, backup, version-control, and migration feature left deferred from v2.0/v3.0: **Audiobook Narrator Script export**, **Donghua / Screenplay Fountain export**, **Custom Export CSS editor**, **Spoiler-profiled Lore Wiki export**, **Auto-Generated Glossary Appendix**, **Royal Road top/bottom Author Notes**, **Automated Daily `.zip` Backups**, **Visual Git History & Diff Viewer**, and **Obsidian / Plain Markdown Folder Importer**.

---

## 1. Upgraded Export Compiler Studio (`src/lib/exportCompiler.ts` + `src/views/ExportView.tsx`)

Verify ALL existing exporters (`.md`, `.docx`, `.epub` 3.0, KDP `5×8" / 5.5×8.5" / 6×9"` HTML, Royal Road HTML, Offline Lore Wiki, Backup `.zip`) strip `%% marginalia %%` notes cleanly, then add:

1. **Auto-Generated Glossary Appendix (Toggle):**
   - Pull all `bible/languages/` cards (and optionally flagged terms), sort alphabetically with pronunciation + concise definitions, and append cleanly as a formatted **Back-Matter Glossary** in `.md`, `.docx`, `.epub`, KDP HTML, and Print HTML exports.
2. **Royal Road / Web Serial HTML Polish:**
   - Automatically wrap configured **Top Author Note** and **Bottom Author Note** boxes cleanly per chapter (toggleable), strip `%% marginalia %%` and `:::secret`, format clean ornamental dividers and spoiler boxes, and include a **`Copy Single Chapter HTML`** quick button right from the Editor too!
3. **Native Audiobook Narrator Script Export (`.md` / `.html` / `.txt`):**
   - Formats manuscript cleanly for voice actors:
     - Speaker cue tags inferred from dialogue/scene POV (e.g., `[WEI LIN]:`)
     - Configurable pause markers (`[PAUSE 1.5s]` on scene breaks, `[BEAT]` on double paragraph breaks)
     - Inline first-occurrence **Pronunciation Guide box** pulled automatically from Lore Cards (`Wei Lin (WAY-lin)`)
     - Estimated read time per chapter header (`~11 min 20 sec @ 150 WPM`)
4. **Donghua / Screenplay Beat & Fountain Export (`.fountain` / `.md`):**
   - Translates chapters/scenes cleanly into industry-readable **Fountain** screenplay treatment format: `INT./EXT. LOCATION - TIME` headings from scene `location`, concise action/beat summary (`goal / conflict / outcome`), dialogue blocks, and visual/hook notes — ready for adaptation planning or pitching!
5. **Spoiler-Profiled Offline Lore Wiki Export:**
   - Choose **`Author Edition (Reveal All Secrets)`**, **`Book 1 / Volume 1 Reader`**, or **`Up to Chapter N`** before generating the searchable static HTML wiki so you can safely publish spoiler-free fan/beta-reader wikis!
6. **Custom Export CSS / Theme Editor (No Coding Required):**
   - Provide live visual controls (**Font Family**, **Body Size**, **Line Height**, **Drop Caps toggle**, **Chapter Header Ornament style**, **Page Margins**, **Accent Color swatch** — obsidian/cinnabar/sepia/ink) PLUS an optional raw CSS textarea persisted in `.cinnabar/export-style.css` injected directly into `.epub`, Print/KDP HTML, and Wiki HTML outputs with a live **Split Preview Frame**!
7. **Direct PDF Print-Ready Output Enhancement:**
   - Verify crisp `@page` print CSS (running chapter headers, page numbers, widows/orphans control, clean chapter breaks) — and if `typst` happens to be installed on the user's machine, offer optional **1-click Rust/Typst native PDF** compilation; otherwise keep reliable zero-dependency HTML print-to-PDF clearly labeled.

---

## 2. Automated Daily Local Backup Archives (`.cinnabar-backup.zip`)
- Add **Auto-Backup Settings** inside Preferences / Export view:
  - Toggle `Enable Automated Local Backups`
  - Pick **Backup Destination Folder** (via native Tauri folder picker, e.g., `E:\Backups\Cinnabar\`)
  - Retention Policy: keep last **`N`** backups (`5` / `10` / `20` / `50`, auto-pruning oldest `.cinnabar-backup.zip` safely!)
  - Frequency: `On App Close`, `Daily`, or `Every N Hours`
  - Show **`Last Backup`** timestamp + **`Backup Now`** button + **Restore from `.zip`** helper (extracts safely into a user-chosen new folder so it never clobbers an active project!).
- Add a clean Rust helper (or reuse existing zip generator) ensuring vault root containment and never including `.cinnabar/recovery/` junk or recursive `exports/*.zip`.

---

## 3. Visual Local Git History & Diff Viewer
- Upgrade `src-tauri/src/git_ops.rs` + `ExportView -> Git Backup` tab:
  - Add safe read-only IPC commands: `git_log(limit)` (JSON array of hash, shortHash, author, date, message, changedFilesCount) and `git_show_diff(commit_hash, file_path?)`.
  - Render a sleek **Commit History Timeline**, clickable changed-file chips, crisp side-by-side/inline **Commit Diff Viewer** (jade `+` / crimson `-`), **`Create Backup Commit`** message input, **`Tag Milestone`** (e.g., `Book1-Draft1`), and **`Restore Single File to Commit`** (writes a safety snapshot first!).
  - Gracefully shows a clean calm note (`"Git not detected on PATH"`) if unavailable.

---

## 4. Obsidian / Plain Markdown Folder Importer (`src/lib/v318/obsidianImporter.ts`)
- Accessible from **Home Dashboard -> `Import Vault`**, **TopMenuBar -> `File -> Import`**, and Command Palette:
  - Pick any external folder of `.md` files (Obsidian vault, Logseq folder, Scrivener compiled Markdown, or plain novel drafts).
  - **Dry-Run Preview Screen:** Shows detected folders, file count, frontmatter keys, `[[WikiLinks]]`, and lets user **map folders** → `Manuscript Chapters`, `Characters`, `Locations`, `Factions`, `Magic/Systems`, `Glossary`, or `Notes` (default heuristic matching common folder names!).
  - Copies into a **brand-new Cinnabar Vault** (never mutates the source folder!), converts cleanly into Cinnabar frontmatter + `_order.json`, runs indexer, and opens immediately!

---

## 5. Acceptance Checklist
- [ ] Glossary Appendix, Audiobook Script, Donghua Fountain, Spoiler-Profiled Wiki, Royal Road Author Notes, and Custom Export CSS Preview all generate valid, non-empty, `%% marginalia %%`-free files.
- [ ] Automated backup `.zip` scheduler, retention pruning, manual `Backup Now`, and safe restore-to-new-folder work cleanly.
- [ ] Visual Git History Timeline, commit diff viewer, milestone tag, and single-file restore work cleanly on the repo vault.
- [ ] Obsidian / Markdown Folder Importer safely previews, maps, and imports without mutating source folders.
- [ ] Vitest tests covering Audiobook script formatting, Fountain export, spoiler-profile wiki stripping, glossary appendix, and Obsidian importer mapping + `cargo test` + `npm run build` green; commit `feat(v3.1.8-p08): specialized exports, auto backups, visual git, obsidian importer`.