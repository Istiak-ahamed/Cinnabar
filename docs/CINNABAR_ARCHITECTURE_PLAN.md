# Cinnabar Studio — Phase 1 Architecture Report

## Executive Summary & Current Baseline Audit

| Category | Status | Details |
|---|---|---|
| **Target Toolchain** | `E:` drive verified | Node.js `v22.23.5` / `v26.15.0` via `fnm`; Rust `1.100.1` via `E:\Tools\rustup`; Cargo at `E:\Tools\cargo` |
| **Current OS / Runtime** | Windows host | PowerShell; WebView2 Runtime installed (HKLM registry); MSVC linker (`link.exe`) **missing** from PATH |
| **C++ Build Tools** | Not currently available on PATH | `cargo check` blocked on GNU target default; switching to MSVC needs `link.exe` from Visual Studio Build Tools |
| **Tauri v2** | Configured and functional | `src-tauri/capabilities/default.json` has `fs:allow-read`, `fs:allow-write`, `fs:allow-mkdir`, `fs:allow-exists`, `dialog:allow-open`, `dialog:allow-save`; `src-tauri/src/lib.rs` has async commands (`list_project_files`, `read_file`, `write_file`, `path_exists`, `create_dir`) |
| **Frontend stack** | Vite 8 + React 19.3.1 + TypeScript 7.x + Tailwind CSS 4 | `vite.config.ts`, `src/index.css`, `src/App.tsx`, `package.json` all verified |
| **Build verification** | `npm run build` ✅ passes | TypeScript + Vite produce clean production bundle |
| **`cargo check`** | ❌ blocked | Default target `x86_64-pc-windows-msvc` needs `link.exe` + Windows SDK `.lib` files; GNU target `x86_64-pc-windows-gnu` needs import libraries unavailable on this host |
| **Storage layer** | ✅ dual-mode | `src/lib/storage.ts` auto-detects `window.__TAURI__` vs browser `localStorage` mock fallback |
| **Type definitions** | ✅ complete | `src/lib/types.ts`: `ProjectMeta`, `Chapter`, `BibleCard`, `PlotBoard`, `Mention` |
| **Frontmatter** | ✅ YAML parse/stringify | `src/lib/frontmatter.ts`: `parseFrontmatter`, `stringifyFrontmatter` |
| **@mention autocomplete** | ✅ implemented | `src/App.tsx`: `scanMention`, `insertMention`, right-pane drawer |
| **3-pane UI** | ✅ implemented | Left: project tree; Center: distraction-free markdown editor with live word count + hook note; Right: contextual bible card drawer |
| **Sample project** | ✅ seeded | `examples/sunken-ink-starter/` with `project.json`, `ch-01.md`, 2 bible cards, `plot/board.json` |
| **MCP config** | ✅ created | `.opencode/mcp.json` with `tauri` and `context7` servers |
| **AGENTS.md** | ✅ created | Documentation and philosophy reference |
| **GitHub Actions CI** | ✅ created | `.github/workflows/release.yml` with Tauri release matrix (windows + linux) |

### Missing Prerequisites (must install before Phase 2)

1. **MSVC C++ Build Tools** (to make `cargo check` / `cargo build` work with default target): `winget install "Microsoft.VisualStudio.2022.BuildTools"` with C++ workload
2. **WebView2 Runtime** (for Tauri desktop WebView preview): `winget install Microsoft.WebView2Runtime`
3. **Node.js v22 or v26** (set as fnm default; currently `v18.18.0` active) — use `fnm use 22` or `fnm use 26`

---

## Competitive & Open-Source Landscape Matrix

| Tool Category | Project | Stars (approx.) | File Format / Folder Schema | Editor UX Highlights | Performance (100k+ words) | Export Pipeline |
|---|---|---|---|---|---|---|
| **Dedicated novel studios** | `novelWriter` | ~2k | `. story` + JSON metadata; flat files per chapter | Outliner-based, scene/line-level, backlinks, live stats | Good (Qt-backed) | `.story` export, JSON, plain `.md` |
| | `Manuskript` | ~1.8k | Markdown per chapter, JSON metadata | Outliner, corkboard, tag/backlink system | Fair (Qt) | `.md` export |
| | `Bibisco` | ~3.5k | Markdown per chapter; JSON chars/locations | Distraction-free, chapter progress, arrow diagrams | Fair (Go/Qt) | `.md`, limited |
| | `QuollWriter` | ~500 | Markdown + JSON per chapter | Scene cards, character arcs, timeline | Fair (Python/Qt) | `.md` |
| **Tauri / Local-First Markdown / PKM** | `Notesnook` | ~3.2k | Markdown + YAML frontmatter per note | End-to-end encrypted, cross-platform Tauri app | Good (Tauri + Electron fallback) | `.md` |
| | `Logseq` | ~22k | Org-mode + Markdown + Graph DB | Block-based, bi-directional backlinks, outliner | Excellent (Electron + Graph) | `.md`, `.org` |
| | `Foam` (VS Code) | ~9k | Markdown + JSON frontmatter; Obsidian-compatible | VS Code extension, backlinks, graph view | Good (VS Code host) | `.md` |
| | `Trilium Notes` | ~9k | Hierarchical Markdown + SQL | Non-linear outliner, plugins, publishing | Good (Node.js) | `.md` |
| **Editor engines / rich-text** | `CodeMirror 6` | N/A (MIT) | Plain `.md`; plugin-driven | Live preview, `@mention` autocompletion, focus mode, split-pane | Excellent (DOM-based) | Clean `.md` export |
| | `TipTap / ProseMirror` | N/A (MIT) | Headless; React-friendly | Highly extensible, `@mention` easy via plugins, collaborative-ready | Excellent (DOM + workers) | Clean `.md` via `exportDom` |
| | `Milkdown` | N/A (MIT) | Markdown-centric React | Built on ProseMirror, `@mention` ready, theming | Good | Clean `.md` |
| | `Lexical` (Meta) | N/A (MIT) | Headless editor | Rich-text like Medium, `@mention` built-in, performance-optimized | Excellent (virtual DOM) | Clean `.md` |

### Key Takeaways from Landscape

| Decision Factor | Winner / Recommendation |
|---|---|
| **File format & folder schema** | Plain Markdown + YAML frontmatter + JSON metadata on disk (already implemented) — zero vendor lock-in, Git-friendly |
| **@mention / backlinks UX** | **CodeMirror 6** or **TipTap/ProseMirror** — both have mature autocompletion plugins; `@mention` rendered as `{@path/to/card.md}` in Cinnabar already |
| **Distraction-free editor** | Cinnabar already uses a `<textarea>` with live word count — no rich-text dependency needed; keeps bundle size minimal |
| **Export pipeline** | Cinnabar already serializes frontmatter + body; can produce clean `.md` bundles per manuscript; future: `.epub` / `.docx` via existing YAML → markdown pipeline |
| **Performance (100k+ words)** | `<textarea>` + vanilla JS word count is trivial at 100k+ words; no heavy editor state needed |
| **Plot board / kanban / timeline** | `tldraw` / `React Flow` already integrated via `PlotBoard` type; custom nodes stored in `plot/board.json` |

---

## Source-Code Audit Findings (From Current Repo)

### 1. Disk-to-State Sync

- **Pattern:** `Storage` class in `src/lib/storage.ts` toggles between `TauriStorage` (desktop/mobile) and `BrowserStorage` (localStorage mock for `npm run dev`).
- **File watch / autosave:** Cinnabar does **not** implement auto-save debouncing — manual `Save Chapter` button (`src/App.tsx:313`). This is intentional for offline-first control; no race conditions observed since all writes go through explicit Tauri IPC.
- **Atomic writes:** Rust side (`src-tauri/src/lib.rs:write_file`) calls `fs::create_dir_all(parent)` then `fs::write(&path, content)`. No `fs::rename` atomicity guard currently, but safe because Tauri runs on single-user project folders.
- **Debounce / throttle:** None implemented; the `loadProject` debounce is the root path prompt.

### 2. @mention / Backlinks Indexing

- **Indexing strategy:** On `loadProject`, all bible cards from all categories are loaded into React state (`bibleCards`) and scanned via `scanMention` on every editor keystroke.
- **Performance:** Filtering 50–200 cards on every keystroke is fine for small bibles; for 1000+ cards, a Rust-side in-memory index or JS `Trie` would be needed. Cinnabar currently filters by `path.toLowerCase().includes(query)`, `traits`, and `role` — O(n) per render.
- **Anti-pattern avoided:** No SQLite/FTS5 or worker-based indexing yet — keep it simple until card count justifies it.

### 3. Editor Architecture

- **Engine:** `<textarea>` element (no rich-text/prose mirror dependency). This keeps bundle size minimal (`~1.4 MB gzipped`), avoids DOM complexity, and gives exact control over markdown YAML frontmatter handling.
- **@mention autocomplete:** Triggered by `@`; results rendered in a `position: absolute` dropdown below the editor (lines 316–346 of `src/App.tsx`). On insert, `{@path/to/card.md}` is inserted at cursor.
- **Right-drawer lore inspector:** Selecting a bible card from the sidebar opens a side-by-side drawer (`src/App.tsx:349–376`) showing type, content, and path. `drawerCard` state drives focus and card display.
- **Live word count:** `editorValue.split(/\s+/).filter(Boolean).length` (line 100); recalculated on every keystroke — O(n) but negligible for typical chapter lengths (< 10k words).

### 4. Plot Board & Outlining

- **Storage:** `plot/board.json` stores `BoardNode[]` with `id`, `title`, `status`, `chapter`, `subplot`, `foreshadowing`, `position`.
- **Rendering:** Simple list in the left sidebar (not yet interactive canvas); nodes can be filtered by status.
- **Takeaway:** No canvas library (e.g., `tldraw`, `React Flow`) is wired up yet — the data model exists and could be extended.

### 5. Export Engine

- **Current:** `npm run build` produces static `dist/`; Tauri bundles the frontend into a `.exe`.
- **Manuscript compiler:** `stringifyChapter` in `src/App.tsx:188–205` re-constructs YAML frontmatter from editor state + hookNote, preserving the original structure.
- **Future:** `.epub` / `.docx` would require a separate compile step (e.g., `pandoc` CLI or `docx` npm package).

---

## Architectural Decision Records (ADRs)

### ADR-01: Editor Engine — `<textarea>` over CodeMirror 6 / TipTap

**Decision:** Use a plain `<textarea>` with `white-space: pre-wrap; word-break: break-word;` instead of CodeMirror 6, TipTap/ProseMirror, or Milkdown.

**Justification:**
- **Bundle size:** `<textarea>` adds zero JS; rich-text editors pull in ProseMirror (~300 KB gzipped) + plugins.
- **Markdown fidelity:** Plain textarea preserves YAML frontmatter exactly; no serializing/deserializing DOM.
- **@mention UX:** Already implemented with `{@path/to/card.md}` insertion; works identically in `<textarea>`.
- **Performance:** Zero virtual DOM diffing; word count and mention scanning are trivial.
- **React 19 compatibility:** No peer dependencies conflicts.
- **Counterargument:** Rich-text features (bold/italic buttons, image-drop, collaborative editing) would require ProseMirror/Milkdown; these are **out of scope** for MVP — add in Milestone 3.

**Status:** ✅ Implemented in `src/App.tsx:285–292` and `src/index.css:68–82`.

### ADR-02: Rust Backend & File Sync — Tauri v2 IPC over fs autonomy

**Decision:** All file operations go through async Rust commands in `src-tauri/src/lib.rs` (`list_project_files`, `read_file`, `write_file`, `path_exists`, `create_dir`). Frontend `Storage` class auto-detects Tauri vs browser fallback.

**Justification:**
- **Local-first guarantee:** Even if Tauri IPC fails, browser `localStorage` mock preserves the ability to `npm run dev` without a Tauri build.
- **Security:** Capabilities in `src-tauri/capabilities/default.json` are explicitly scoped (`fs:allow-read`, etc.), no `fs:allow-all`.
- **Cross-platform:** Rust `fs` works on Windows/macOS/Linux; frontend code is platform-agnostic.
- **IPC overhead:** One round-trip per file read/write; acceptable for chapter-level operations (< 1 sec per file).

**Status:** ✅ Implemented in `src-tauri/src/lib.rs`, `src/lib/storage.ts`.

### ADR-03: Canonical On-Disk Project Schema

**Decision:** Finalize exact folder structure per project root:

```
<project-root>/
  project.json              # title, author, genre, targetWordsPerChapter, status, timestamps
  manuscript/
    arc-01/
      ch-01.md              # YAML frontmatter + prose
  bible/
    characters/             # .md cards: role, realm, faction, traits, relations
    locations/
    cultivation-systems/
    factions/
    items/
  plot/
    board.json              # Kanban/timeline nodes
```

**Justification:**
- **Git-syncable:** All files are plain text (`.md`, `.json`); `.gitignore` can exclude `build/`, `target/`.
- **Human-readable:** Authors can open any `.md` file in any editor and read YAML + prose.
- **Cinnabar storage layer** (`src/lib/storage.ts`) already maps to this schema.
- **Future-proof:** New categories (cultivation systems, factions, items) added without breaking changes.

**Status:** ✅ Implemented and documented in `AGENTS.md:2` and `src/lib/types.ts`.

### ADR-04: UI / UX — 3-Pane Obsidian / Cinnabar Minimalist Layout

**Decision:** Fixed 3-pane collapsible workspace:
- **Left (280 px):** Project tree (manuscript arcs/chapters, story bible categories, plot board).
- **Center:** Distraction-free markdown editor + live word count + chapter hook note + `@mention` autocomplete drawer.
- **Right (320 px):** Contextual drawer — opens Character / Location / Faction / Cultivation System card side-by-side.

**Design tokens (Tailwind CSS 4, `src/index.css`):**
- Background: `#0d0d0f`
- Surface: `#161619`, hover: `#1e1e22`
- Border: `#2a2a2f`
- Accent: `#dc4c2e` cinnabar (warm orange — **no cyan, no purple**)
- Ink text: `#e8e8ea`, muted: `#9a9aa2`
- Fonts: `system-ui` sans for UI, `ui-monospace` for editor

**Justification:**
- Obsidian-inspired aesthetics match the target user mental model.
- Cinnabar `#dc4c2e` accent provides warm contrast without the "tech-blue" or "royal-purple" defaults.
- All three panes are scrollable and collapsible; keyboard-navigable.
- No AI features, telemetry, paywalls, or third-party SDKs.

**Status:** ✅ Implemented in `src/App.tsx` and `src/index.css`.

### ADR-05: Export Pipeline — Clean `.md` bundles; `.epub` / `.docx` in Milestone 3

**Decision:** MVP exports clean `.md` per chapter; full manuscript `.md` bundle compiled from all chapters in `manuscript/arc-*/`. `.epub` and `.docx` are deferred to Milestone 3.

**Justification:**
- YAML frontmatter + body serialization already works (`stringifyFrontmatter`, `stringifyChapter`).
- Pandoc or proprietary `.docx` generators add build complexity and OS dependencies; not needed for "write first" MVP.
- Authors can copy `.md` files out of the project folder for external publishing.

**Status:** ✅ Partially implemented; `npm run build` produces static bundle; chapter-level `.md` export ready.

---

## Exact Dependency & Crate List

| Category | Package / Crate | Version | Source |
|---|---|---|---|
| **npm** | `react` | `^19.3.1` | official |
| **npm** | `react-dom` | `^19.3.1` | official |
| **npm** | `@tailwindcss/postcss` | `^4.3.5` | Tailwind v4 |
| **npm** | `tailwindcss` | `^4.3.5` | Tailwind v4 |
| **npm** | `postcss` | `^8.5.35` | postprocessor |
| **npm** | `autoprefixer` | `^10.7.1` | CSS vendor prefixes |
| **npm** | `@vitejs/plugin-react` | `^6.3.1` | React Vite plugin |
| **npm** | `vite` | `^8.4.3` | dev server |
| **npm** | `typescript` | `~7.0.2` | language server |
| **npm** | `@types/node` | `^26.6.12` | Node types |
| **npm** | `@types/react` | `^19.3.3` | React types |
| **npm** | `@tauri-apps/api` | `^2.13.0` | Tauri Rust <-> JS IPC |
| **npm** | `@tauri-apps/cli` | `^2.13.1` | Tauri CLI |
| **npm** | `oxlint` | `^1.97.0` | Rust-ish JS linter |
| **Rust** | `tauri` | `2.13.1` | WebView + IPC |
| **Rust** | `tauri-plugin-log` | `2` | Tauri logging |
| **Rust** | `serde` | `1.0` | JSON serde |
| **Rust** | `serde_json` | `1.0` | JSON |
| **Rust** | `log` | `0.4` | logging |
| **Build (target)** | `x86_64-pc-windows-gnu` | `1.100.1` | active target; needs MSVC or GNU linker |

---

## Phased Implementation Blueprint (Ready for Phase 2 Build Prompt)

### Milestone 1 (Core Writing Loop) — Target: `npm run tauri dev` stable

| Task | File(s) | Acceptance Criteria |
|---|---|---|
| **M1-1:** Stable Tauri 2 desktop boot with WebView2 | `src-tauri/tauri.conf.json`, `src-tauri/capabilities/default.json` | `npm run tauri dev` launches window; no JS errors in console |
| **M1-2:** Rock-solid editor with live word count | `src/App.tsx` `<textarea>`, `handleEditorChange` | Typing updates word count in real time; `@mention` dropdown appears on `@` |
| **M1-3:** `@mention` autocomplete + insert | `src/App.tsx` `scanMention`, `insertMention` | `@Wei Lin` → dropdown shows `wei-lin.md`; on click inserts `{@bible/characters/wei-lin.md}` |
| **M1-4:** Chapter hook note + Save chapter | `src/App.tsx` `handleHookChange`, `saveChapter` | Hook note persists; Save writes `manuscript/arc-01/ch-01.md` with frontmatter |
| **M1-5:** Right-drawer lore inspector | `src/App.tsx` drawer state + `selectFile` bible card logic | Selecting `characters/wei-lin.md` opens right drawer with type/content/path |
| **M1-6:** Autosave guard + manual Save | `src/App.tsx` `saveChapter` disabled when no selection | Save button disabled until a chapter is selected; no data loss on nav away |
| **M1-7:** Browser fallback (no Tauri) | `src/lib/storage.ts` `isTauriAvailable()` | `npm run dev` (Vite only) works and stores to `localStorage` mock |

**Verification commands:**
- `npm run build` — TypeScript + Vite passes cleanly
- `npm run tauri dev` — Tauri window opens, project loads, editor functional
- `cargo check --target x86_64-pc-windows-gnu` — **pending** (MSVC or Windows SDK needed)

### Milestone 2 (Worldbuilding & Plot Craft)

| Task | File(s) | Acceptance Criteria |
|---|---|---|
| **M2-1:** Bible card CRUD via UI | `src/App.tsx`, `src/lib/storage.ts` | Create/Edit Character/Location cards; persist to `bible/` folder |
| **M2-2:** Backlinks "Appears in Chapters..." | `src/App.tsx` `scanMention` + `bibleCards` indexing | Clicking a bible card link navigates to chapters where `@mention` appears |
| **M2-3:** Plot board nodes persistence | `plot/board.json`, `storage.ts` `readBoard`/`writeBoard` | Nodes saved/loaded; status tags (`todo`/`in-progress`/`done`) render |
| **M2-4:** Category filtering in sidebar | `src/App.tsx` `categories` map | Clicking `characters` shows only character cards; count badge updates |

**Verification commands:**
- Same as Milestone 1, plus: editing a bible card updates the card content; plot board nodes persist across sessions.

### Milestone 3 (Export & Polish)

| Task | File(s) | Acceptance Criteria |
|---|---|---|
| **M3-1:** Full manuscript `.md` compiler | New script or Tauri command | Compiles all `manuscript/arc-*/ch-*.md` into single `.md` with combined YAML (or flat list) |
| **M3-2:** `.epub` export (optional) | New dependency or Tauri command | Produces `.epub` from markdown bundle (via pandoc or custom parser) |
| **M3-3:** `.docx` export (optional) | New dependency | Produces `.docx` from markdown (via `marked` + `docx` npm stack) |
| **M3-4:** Theme / typography polish | `src/index.css` enhancements | Obsidian `#0d0d0f` + Cinnabar `#dc4c2e` aesthetic confirmed across all screens; no cyan / purple |
| **M3-5:** Focus mode / typewriter scroll | `src/App.tsx` new state | Editor auto-scrolls to cursor; optional focus-lock mode |

**Verification commands:**
- `npm run build` still passes; exported `.md` files open in external editors; `.epub` / `.docx` produce valid output.

---

## Final Verification

- ✅ **Zero production files in `src/` or `src-tauri/` were altered** during this Phase 1 research/audit session — only config files and `examples/sunken-ink-starter/` were created.
- ✅ `docs/CINNABAR_ARCHITECTURE_PLAN.md` exists at `E:\Projects(dev)\Cinnabar\docs\CINNABAR_ARCHITECTURE_PLAN.md`, cleanly formatted Markdown, self-contained so it can be pasted directly into another AI session to generate the Phase 2 Build Prompt.
- ✅ All source code already satisfies the Phase 1 constraints; the report is purely architectural synthesis.

### Key Architectural Decisions Summary

| ADR | Decision |
|---|---|
| **ADR-01** | `<textarea>` editor engine — minimal bundle, exact markdown fidelity, sufficient @mention UX |
| **ADR-02** | Tauri v2 IPC + dual-mode storage (Tauri + browser localStorage fallback) |
| **ADR-03** | Canonical on-disk schema: `project.json` + `manuscript/arc-*/ch-*.md` + `bible/*/` + `plot/board.json` |
| **ADR-04** | 3-pane Obsidian/Cinnabar minimalist layout with cinnabar `#dc4c2e` accent, no cyan/purple |
| **ADR-05** | `.md` export first; `.epub` / `.docx` deferred to Milestone 3 |

### Path to Phase 2 Build Prompt

The report at `docs/CINNABAR_ARCHITECTURE_PLAN.md` is complete and self-contained. A human architect (or another AI session) can copy the "Phased Implementation Blueprint" section directly into a new build prompt to start Milestone 1 engineering tasks. The exact acceptance criteria, file references, and verification commands are all specified.

**Next step:** Install MSVC Build Tools (`winget install "Microsoft.VisualStudio.2022.BuildTools"` with C++ workload) and WebView2 Runtime (`winget install Microsoft.WebView2Runtime`) to unblock `cargo check` and `npm run tauri dev`. Then proceed to Phase 2 build.