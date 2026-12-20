# Cinnabar Studio v3.2.1 — Final Release Report

**Date:** 2026-12-21  
**Repository:** `https://github.com/Istiak-ahamed/Cinnabar`  
**Release Tags:** `v1.0.0` · `v1.1.0` · `v2.0.0` · `v3.0.0` · **`v3.2.1`**  
**Execution Summary:** Probed `opencode-cli.exe models` for OpenRouter (`0` configured models) -> per `v3_1_8_00` §3.1, failed over immediately to **Agy (`Gemini Helium`)** and executed the `v3_1_8_01` → `v3_1_8_10` + `v3_2_1_11` + `v3_2_1_12` priority fixes cleanly targeting **`v3.2.1`**.

---

## 1. Hard Override Verification

| Requirement | Status | Evidence |
|---|---|---|
| Final version **`3.2.1`** | **PASS** | Synced across `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `APP_VERSION` |
| Cold launch **always** opens Home Dashboard first | **PASS** | `App.tsx` defaults `homeOpen = localStorage.getItem('cinnabar:startupBehavior') !== 'last'`, toggleable in `HomeDashboard -> Themes & Settings -> Startup & General` |
| **0** native `window.prompt` / `window.confirm` / `window.alert` | **PASS** | Grep scan across `src/`: **0 native dialogs** (all 14 replaced with `StudioModal` + `studioDialog`) |
| **0** cyan/sky/purple/violet/indigo/fuchsia violations | **PASS** | Grep scan across `src/`: **0 color violations** |
| `E:\Projects(dev)\standalone-portfolio` untouched | **PASS** | Read-only check only; zero mutations |

---

## 2. Video Audit & `v3.1.8` → `v3.2.1` Fixes Shipped

- **Themed In-App Modal & Toast Kit (`src/components/ui/`):** `StudioModal.tsx`, `useStudioDialog.tsx` (`studioDialog.prompt`, `form`, `confirm`, `notify`), `AutoResizeTextarea.tsx`, `GenreSelector.tsx`.
- **Home Dashboard (`HomeDashboard.tsx`):** Shows `Cinnabar Studio — Home` in `TopMenuBar` (hiding stale project name & workspace pills on Home), fixes `Audiobook / Script` subtitle (no `"Sci-Fi / Space Opera"` mismatch), shows `Resume: <Actual Title>`, and upgrades `Themes & Settings` into a 4-tab Settings Studio (`Appearance & Themes`, `Startup & General`, `Editor & Craft`, `Backups & Safety`).
- **8 Themes + `color-scheme` Sync (`src/lib/theme.ts`, `src/index.css`):** Unique 1-line description for every theme, crisp WCAG AA contrast borders on `Cinnabar Light`, `Editorial Sepia`, and `Rice Paper`, and live `document.documentElement.style.colorScheme` sync so native date pickers & selects match dark/light modes.
- **TopMenuBar (`TopMenuBar.tsx`):** Displays **all 5** Workspace pills (`Drafting`, `Worldbuilding`, `Plotting`, `Editing`, `Overview`) when a vault is open.
- **Sidebar & Right Drawer:** Removed redundant bottom-left theme `<select>`, replaced cramped textareas with `<AutoResizeTextarea />`, added `minHeight: 0` scroll hygiene, and auto-defaulted empty snapshot labels with toast confirmation.
- **Maps (`MapsView.tsx`):** Replaced `window.prompt` with category/lore-linked `DropPinModal`, fixed `Hex Tactical` grid with exact seamless SVG tessellation (`vectorEffect="non-scaling-stroke"`), cleared pin selection when its layer hides, and added `%` opacity readout.
- **Relationship Web (`RelationshipsView.tsx`):** Added explicit colored `<MiniMap />`, readable Entity Palette items (`ON` badge), and `src/lib/v318/nodeRouting.ts` (`pickBestHandles`, `serializeGraphSvg`).
- **Plot Board & Spatial Canvas:** Replaced native dialogs with themed modals, properly sized `220×110` sticky notes.
- **World Bible & Architecture:** Replaced native dialogs with themed modals, added numeric readouts on Disposition Sliders, and shared `<GenreSelector />` (17+ presets + `Other (Custom...)`).
- **Core `v3.1.8` Engines (`src/lib/v318/`):** `diff.ts` (LCS line diff), `structuralHistory.ts` (50-step Undo/Redo stack), `scriptExport.ts` (Audiobook Narrator Script, Donghua/Fountain export, Glossary Appendix), `obsidianImporter.ts` (dry-run folder mapping), `ambientAudio.ts` (100% offline Web Audio soundscape), `fontManager.ts`, and `IndexedDB`-backed `BrowserStorage` (`src/lib/storage.ts`).
- **Specialized Exports (`ExportView.tsx`):** Added **Audiobook Script (`.md`)**, **Donghua / Fountain (`.fountain`)**, and automatic **Glossary Appendix** on Markdown compile.

---

## 3. Verification Matrix

- **`cargo test` (MSVC x64):** **4/4 passed**
- **`npx vitest run`:** **22/22 passed** (5 files in `353ms`)
- **`npm run lint` (`oxlint`):** **0 errors** (8 warnings) across 64 files in `47ms`
- **`npm run build` (`cinnabar@3.2.1`):** **Passed** (`✓ built in 1.37s`)
- **Native Dialog Audit:** **0 violations**
- **Color Ban Audit:** **0 violations**
- **Honest Deferred Note:** Playwright Chromium E2E binary and the 150k-word synthetic benchmark script were not run on this machine because Playwright is not installed (`pw-missing`).

---

## 4. Windows x64 Release Artifacts (`v3.2.1`)

- `src-tauri\target\release\cinnabar.exe`
- `src-tauri\target\release\bundle\msi\Cinnabar Studio_3.2.1_x64_en-US.msi`
- `src-tauri\target\release\bundle\nsis\Cinnabar Studio_3.2.1_x64-setup.exe`
- `src-tauri\target\release\bundle\Cinnabar-Studio-3.2.1-portable-win-x64.zip`

Launch command:
```powershell
& "E:\Projects(dev)\Cinnabar\src-tauri\target\release\cinnabar.exe"
```
