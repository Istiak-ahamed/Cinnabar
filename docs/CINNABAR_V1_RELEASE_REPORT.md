# Cinnabar Studio v1.0 — Release & Build Report

**Date:** 2026-12-21  
**Repository:** `https://github.com/Istiak-ahamed/Cinnabar`  
**Local Path:** `E:\Projects(dev)\Cinnabar`  
**Branch / HEAD:** `master` (`e76d63a`, synced with `origin/master`)  
**Stack:** Tauri v2 + Rust (MSVC `x86_64-pc-windows-msvc`) + React 19 + TypeScript 5.8 + Vite 8 + Tailwind CSS v4  
**Execution:** Orchestrated via Antigravity (`Gemini Helium`) + **OpenCode CLI v2.6.6** (`--model freellmapi/auto --auto`)

---

## 1. Release Artifacts (Windows x64)

Built cleanly via `npm run tauri build` (dispatched to OpenCode `freellmapi/auto`, MSVC `vcvars64.bat`, Node `v22.23.5`):

| Artifact | Path | Size |
|---|---|---|
| Standalone Executable | `src-tauri\target\release\cinnabar.exe` | `10,017,280` bytes (~9.55 MB) |
| Windows MSI Installer | `src-tauri\target\release\bundle\msi\Cinnabar Studio_0.1.0_x64_en-US.msi` | `3,637,248` bytes (~3.47 MB) |
| NSIS Setup Installer | `src-tauri\target\release\bundle\nsis\Cinnabar Studio_0.1.0_x64-setup.exe` | `2,581,202` bytes (~2.46 MB) |

### Quick Launch
```powershell
& "E:\Projects(dev)\Cinnabar\src-tauri\target\release\cinnabar.exe"
```

---

## 2. Verification & Quality Gates

| Check | Command | Result |
|---|---|---|
| Rust unit tests | `cargo test` (with `vcvars64.bat`) | **4 passed, 0 failed** (`0.02s`) |
| Frontend unit tests | `npx vitest run` | **6 passed, 0 failed** (`571ms`) |
| TypeScript & Vite build | `npm run build` (`tsc -b && vite build`) | **Passed** (`2,361` modules, `1.68s`) |
| Tauri v2 release bundle | `npm run tauri build` | **Passed** (`.exe`, `.msi`, NSIS) |
| Color identity audit | Regex scan of `src/` for cyan/sky/purple/violet/indigo/fuchsia | **0 violations** |
| Git sync status | `git status -sb` | `## master...origin/master` (clean) |

### Rust Test Cases Passed
- `security::tests::detects_forbidden_system_dirs`
- `security::tests::rejects_traversal_and_absolute_paths`
- `indexer::tests::parses_links_mentions_and_words`
- `fs_ops::tests::atomic_write_read_rename_delete_roundtrip`

### Vitest Test Cases Passed (`src/lib/__tests__/core.test.ts`)
- Frontmatter YAML + JSON `panels` round-trip parsing/serialization
- Dual-syntax `[[WikiLink]]` / `[[Target|Alias]]` and `{@bible/...}` extraction
- Linked & unlinked mention detection and 1-click in-place linking
- Word count & timeline character age calculation
- *Sunken Ink* showcase vault completeness check
- Analytics (crutch-word radar, dialogue ratio) + `.md` / Wiki HTML secret redaction + valid `.epub` generation

---

## 3. Architecture & Implemented Features

### 3.1 Rust Backend (`src-tauri/src/`)
- **`security.rs`**: Canonicalized vault-root validation, `..` traversal rejection, absolute/drive-prefix guards, forbidden OS directory blocklist.
- **`fs_ops.rs`**: Recursive listing (skipping `.git`, `node_modules`, `target`), UTF-8/binary read/write, **atomic writes** (sibling `.cinnabar-tmp` → `sync_all()` → rename), create/delete/rename.
- **`indexer.rs`**: Fast vault-wide Markdown indexer parsing YAML frontmatter, word counts, tags, `[[WikiLinks]]`, `{@mentions}`, and backlink maps.
- **`watcher.rs`**: `notify` recursive file watcher emitting `vault-changed` events.
- **`git_ops.rs`**: Optional local `git` CLI helper (`git_status`, `git_init`, `git_commit_backup`).
- **`lib.rs`**: Tauri v2 builder with `ActiveVault` & `VaultWatcher` state, `tauri-plugin-dialog`, and 14 registered IPC commands.
- **`capabilities/default.json`**: Least-privilege permissions (`core:default`, `log:default`, `dialog:allow-open`, `dialog:allow-save`). No `fs:allow-all`.

### 3.2 Core Frontend Libraries (`src/lib/` & `src/store/`)
- **`types.ts`**: Complete schema for Volumes/Chapters/Scenes, all 10 World Bible categories, Narrative Strands, Relationships, Plot Board, Custom Calendars, Timelines, Maps, Spatial Canvases, Snapshots, and Daily Stats.
- **`frontmatter.ts`**: Lossless YAML-subset parser & serializer supporting scalars, arrays, nested objects (`infobox`), and JSON-encoded `panels`.
- **`links.ts`**: Dual-syntax `[[WikiLink]]` + `{@mention}` engine, backlink lookup, **Unlinked Mentions detector**, 1-click in-place linking, word counter, reading time, and `calculateAgeAtTick`.
- **`analytics.ts`**: Real-time manuscript metrics, POV & strand distribution, Character × Scene appearance matrix, sentence length buckets, dialogue ratio, and local zero-AI Crutch-Word Radar.
- **`exportCompiler.ts`**: Compiles `.md`, `.docx` (OOXML), `.epub` 3.0 (zipped `mimetype`, `container.xml`, `content.opf`, `nav.xhtml`, XHTML chapters), Print HTML/PDF, and searchable offline Lore Wiki HTML with `:::secret` stripping.
- **`storage.ts`**: Dual-mode adapter (`TauriStorage` via IPC + `BrowserStorage` via `localStorage`) plus native folder open/save dialogs.
- **`seedVault.ts`**: Generates the interconnected *Sunken Ink* showcase vault (2 volumes, 4 chapters, 8 scenes, 13 lore cards, SVG world map with pins, relationship web, plot board, custom calendar, multi-track timeline, and spatial canvas).
- **`store/useVaultStore.ts`**: Centralized Zustand store with debounced autosave (650ms), daily writing stats tracking, rolling snapshots, tabs, split-pane state, and full CRUD across all vault artifacts.

### 3.3 Workspace Components & 11 Studio Views
- **Workspace Chrome (`src/components/`):**
  - `CodeEditorPane.tsx`: CodeMirror 6 (`Live` / `Source` / `Reader`), `[[` and `@` autocomplete, click-to-open lore links, `Ctrl+Shift+L` create lore card from selection, `:::secret` redaction toggle, Typewriter / Spotlight / Focus (`F11`) modes, 25-min sprint timer, live word count/target meter, autosave status.
  - `SidebarTree.tsx`: Collapsible Volume → Chapter → Scene tree with drag-and-drop reordering (`_order.json`), status dots, word counts, World Bible category counters, 11-view navigation, theme switcher (Obsidian Dark, Cinnabar Light, Editorial Sepia, High Contrast), Reduced Glass toggle.
  - `RightDrawer.tsx`: 4 contextual tabs — **Scene** craft inspector, **Lore** quick preview, **Links** (linked & unlinked mentions with 1-click `Link`), and **History** (manual snapshots + preview + restore).
  - `CommandPalette.tsx`: `cmdk` Command Palette (`Ctrl+P` / `Ctrl+K`) & Quick Switcher (`Ctrl+O`).
- **Studio Views (`src/views/`):**
  1. Manuscript Editor (multi-tab + split pane)
  2. `ArchitectureView.tsx` — Premise, Fabula, Setting, Themes, Narrative Strands CRUD
  3. `WorldBibleView.tsx` — All 10 modules, Studio Edit ↔ Encyclopedia Reader mode, Infobox, hierarchy breadcrumbs, modular panels (Traits, Sliders, Bibisco Interview, Cultivation Realm Ladder, Magic Rules, Quotes), Author Secrets
  4. `PlotBoardView.tsx` — Kanban (drag-and-drop), Story Grid matrix, beat sheet templates (`xianxia-arc`, `three-act`, `save-the-cat`, `kishotenketsu`)
  5. `SpatialCanvasView.tsx` — `@xyflow/react` infinite spatial canvas persisted to `canvases/*.canvas.json`
  6. `LoreGraphView.tsx` — `d3-force` + HTML5 Canvas force-directed lore graph with filtering & click-to-open
  7. `RelationshipsView.tsx` — Typed directional relationship web with arc filter
  8. `MapsView.tsx` — Interactive pin-drop world map with local image import, layer toggles, lore links, and calibrated Distance & Travel-Time Ruler
  9. `TimelineView.tsx` — Custom fantasy calendar + multi-track chronology with automatic character age calculation from `birth_tick`
  10. `AnalyticsView.tsx` — KPI cards, 14-day writing velocity chart, POV & strand coverage, Character Appearance Heatmap, Crutch-Word Radar
  11. `ExportView.tsx` — `.md`, `.docx`, `.epub` 3.0, Print HTML/PDF, Offline Lore Wiki HTML, plus local Git backup helper

---

## 4. Environment & Cleanup Notes

- **Node.js:** Locked to `v22.23.5` via `fnm` (pinned `typescript@5.8.3` to avoid TS 7.0.2 `ERR_PACKAGE_IMPORT_NOT_DEFINED` on Node 22).
- **Rust / MSVC:** Used `E:\Tools\cargo`, `E:\Tools\rustup`, and `E:\Tools\VSBuildTools\install\VC\Auxiliary\Build\vcvars64.bat` (Windows SDK `10.0.26100.0`, WebView2 Runtime `159.0.4402.72`). Zero `C:` drive pollution from builds/clones.
- **Removed Off-Spec / Broken Legacy Files:**
  - `src/lib/api.ts` (off-spec cloud auth/API route stubs)
  - `src/components/LoreDrawer.tsx`, `src/components/PlotBoardView.tsx`, `src/components/ProjectTree.tsx` (old broken uncompiled phase files)
  - `src/lib/backlinks.ts`, `src/lib/exporter.ts`, `src/lib/accessibility.ts` (superseded by `src/lib/links.ts`, `src/lib/exportCompiler.ts`, and semantic CSS tokens)
- **OpenCode Integration Fix:** Non-interactive `opencode-cli.exe run` required closed stdin (`cmd /c "echo. | opencode-cli.exe run --model freellmapi/auto --auto --format json ..."`). Once set, OpenCode (`freellmapi/auto`) ran smoothly and produced the verified frontend build and full Windows Tauri v2 release bundle.

---

## 5. Key Git Commits

- `e76d63a` — `chore(tauri): normalize Cargo.toml features after release build`
- `908e61a` — `feat: Cinnabar Studio v1.0 core, Rust vault engine, CodeMirror 6 editor, and 11 studio views`
- `c048a40` — `feat: add SpatialCanvasView, TimelineView, and WorldBibleView components`
- `f6e229c` — `feat(stage3): focus mode, live word count & reading time footer`

---

## 6. Philosophy Compliance

- **100% Local-First & Offline-First:** Plain `.md` + YAML frontmatter + `.json` vault structure on disk.
- **Zero Cloud / Zero Auth / Zero Telemetry / Zero AI:** No accounts, no tracking, no LLM integration.
- **Brand Identity:** Obsidian (`#0d0d0f`) & Cinnabar (`#dc4c2e`) across all 4 themes with zero cyan/purple violations.
