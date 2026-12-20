# Cinnabar Studio v2.0.0 — Release & Upgrade Report

**Date:** 2026-12-21  
**Repository:** `https://github.com/Istiak-ahamed/Cinnabar`  
**Release Tags:** `v1.0.0` (`46800d1`) · `v1.1.0` (`565b3cd`) · `v2.0.0` (current)  
**Stack:** Tauri v2 + Rust (MSVC x64) + React 19 + TypeScript 5.8 + Vite 8 + Tailwind CSS v4 + Zustand + CodeMirror 6

---

## 1. Release Tag Timeline

| Tag | Commit | Summary |
|---|---|---|
| `v1.0.0` | `46800d1` | Core desktop app, modular Rust vault engine, CodeMirror 6, 11 Studio views, *Sunken Ink* showcase vault |
| `v1.1.0` | `565b3cd` | First-run `WelcomeWizard`, 8-step `SpotlightTour`, `HelpShortcutsModal`, `CoachmarkBanner`, live theme preview |
| `v2.0.0` | `HEAD` | v2 Core Libs (`IndexedDB`, diagnostics, search/replace, KDP, Royal Road, backup zip, templates, power calculator, foreshadowing, scratchpad) |

---

## 2. Verification Summary

- **Frontend Unit Tests (`npx vitest run`):** **14/14 passed** (3 files in `358ms`)
  - `src/lib/__tests__/core.test.ts` (6 tests)
  - `src/components/onboarding/__tests__/onboarding.test.ts` (4 tests)
  - `src/lib/v2/__tests__/v2.test.ts` (4 tests)
- **Rust Backend Tests (`cargo test`):** **4/4 passed** (no Rust logic changes in v2; version bumped to `2.0.0`)
- **Production Build (`npm run build`):** **Passed** (`cinnabar@2.0.0`, `✓ built in 1.31s`)
- **Color Audit:** **0** cyan/sky/purple/violet/indigo/fuchsia utility classes

---

## 3. v2.0.0 Features Shipped in This Release

- **Versioning (`#1`):** Synced `2.0.0` across `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, and `APP_VERSION`.
- **IndexedDB Storage Adapter (`#2`):** `src/lib/v2/indexedDb.ts` providing quota-free browser persistence.
- **Vault-Wide Find & Replace with Regex (`#19`):** `VaultSearchModal.tsx` (`Ctrl+Shift+F`) with match case, whole word, regex, snippet previews, and safe Replace All.
- **Pinned Scratchpad Drawer (`#20`):** `ScratchpadDrawer.tsx` (`Alt+N`) autosaved to `notes/scratchpad.md`.
- **1-Click "Link All" Unlinked Mentions (`#24`):** Added to `RightDrawer.tsx` (replaces end-to-start so offsets stay exact).
- **Lore Completion Score (`#28`):** Percentage badge on every card in `WorldBibleView.tsx`.
- **Custom Lore Card Templates (`#29`):** `LORE_TEMPLATES` picker (Cultivator, Spirit Beast, Technique, Alchemy Pill, Sect/Empire).
- **Cultivation / Power-Scaling Calculator (`#26`):** `PowerCalculatorWidget` inside System cards in `WorldBibleView.tsx`.
- **Timeline Conflict Detector (`#36`):** Flags characters placed in multiple locations on the same `timeline_tick` in `AnalyticsView.tsx`.
- **Foreshadowing & Chekhov's Gun Tracker (`#38`):** `ForeshadowingPanel` in `AnalyticsView.tsx` tracking open `promise` vs `payoff` scenes.
- **Readability & Style Metrics (`#42`, `#45`):** Flesch Reading Ease, Flesch-Kincaid Grade Level, adverb (`-ly`) count, and passive voice counter.
- **Echo-Word Detector (`#43`):** Paragraph-level repeated-word detector in `RightDrawer.tsx`.
- **Filter-Word Radar (`#44`):** Tracks *saw, heard, felt, noticed, wondered, seemed, realized, watched, knew* with jump-to-scene links.
- **Deadline & Daily Word Pace Planner (`#46`):** Launch date input computing required words/day.
- **Character Relationship Density Matrix (`#48`):** Co-appearance grid across scenes.
- **Kindle / KDP Trim Export (`#49`):** `5×8"`, `5.5×8.5"`, and `6×9"` HTML print layouts with mirror margins and drop caps.
- **Royal Road / Web Serial HTML Export (`#50`):** Copy-ready HTML with spoiler boxes, author notes, and dividers.
- **Full Vault Backup Archive (`#53`):** Timestamped `.cinnabar-backup.zip` export with manifest.
- **Smart Typography & Dividers (`#15`, `#16`):** `src/lib/v2/smartTypography.ts`.

---

## 4. Roadmap Items Deferred for Future Releases (Honest Scope Note)

Larger multi-sprint items from the 55-point wishlist remain clean candidates for `v2.1+`:
- Custom frameless titlebar (`#5`), external-edit conflict diff modal (`#6`), crash-recovery journal (`#7`), global structural undo (`#8`), Playwright E2E (`#3`), 150k-word benchmark (`#4`)
- Inline CM6 hover preview popovers (`#11`), Hunspell spellcheck (`#12`), offline ambient soundscape (`#18`), dual-language scroll sync (`#17`)
- Multi-image gallery (`#21`), drag-reorder panels (`#22`), conlang highlighter (`#23`), genealogical SVG tree (`#27`), spoiler-gated map scrubbing (`#31`), multi-leg route planner (`#32`), territory polygons (`#33`), character travel paths (`#34`)
- Direct Rust/Typst PDF (`#51`), Scrivener/Obsidian importer UI (`#52`), visual Git history UI (`#54`), local plugin loader (`#55`)

---

## 5. Build Artifacts

```text
src-tauri\target\release\cinnabar.exe
src-tauri\target\release\bundle\msi\Cinnabar Studio_2.0.0_x64_en-US.msi
src-tauri\target\release\bundle\nsis\Cinnabar Studio_2.0.0_x64-setup.exe
```

Launch command:
```powershell
& "E:\Projects(dev)\Cinnabar\src-tauri\target\release\cinnabar.exe"
```
