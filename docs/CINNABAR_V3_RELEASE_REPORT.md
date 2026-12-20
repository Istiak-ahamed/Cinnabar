# Cinnabar Studio v3.0.0 — Release Report

**Date:** 2026-12-21  
**Repository:** `https://github.com/Istiak-ahamed/Cinnabar`  
**Release Tags:** `v1.0.0` · `v1.1.0` · `v2.0.0` · `v3.0.0`

## Highlights Shipped in v3.0.0
1. **8 Studio Themes (4 → 8):**
   - `Obsidian Dark`, `Cinnabar Light`, `Editorial Sepia`, `High Contrast`
   - **NEW:** `Bamboo Night`, `Warm Slate`, `Rice Paper`, `Crimson Archive`
   - All strictly aligned to Obsidian & Cinnabar identity (**0 cyan/purple violations**).
2. **Frameless Maximized Launch + Adobe-Style Top Menu Bar (`TopMenuBar.tsx`):**
   - Starts maximized with custom decorations disabled (`tauri.conf.json`).
   - Structured menus: `File`, `Edit`, `View`, `Workspace`, `Export`, `Window`, `Help`.
   - Center project quick-search (`Ctrl+P`), Workspace quick-switch pills, autosave indicator, and native Minimize / Maximize / Close controls (`core:window:allow-*`).
3. **Adobe-Style Home Dashboard (`HomeDashboard.tsx`):**
   - Left rail (`Home`, `New Project`, `Templates`, `Themes & Settings`), quick hero actions, Recent Projects grid, Starter Templates (`Blank Novel`, `Web Serial / Light Novel`, `Xianxia / Progression Epic`, `Short Story Collection`, `Audiobook / Script`), and 8-theme gallery.
4. **Upgraded First-Launch Flow (`WelcomeWizard.tsx`):**
   - Clean 2-card choice: **`I'm New — Show Me Around`** vs. **`Veteran — Skip Tour`**.
   - Fixed Guided Demo flow: seeds & opens the vault immediately, closes wizard, switches to editor, then starts the spotlight tour.
   - Live 8-theme swatch preview + **16 genre presets + `Other (Custom...)` inline input**.
5. **5 Built-In Workspaces + Custom Saved Workspaces (`src/lib/v3/workspaces.ts`):**
   - `Drafting`, `Worldbuilding`, `Plotting`, `Editing`, `Overview` + `+ Save Current Workspace…` persisted in `localStorage`.
6. **Dual Project Format Modes:**
   - `Chapter-Based Release`, `Manuscript`, and `Both (Hybrid)`.
7. **Node-Based Relationship Web (`RelationshipsView.tsx`):**
   - DaVinci-style drag-a-wire socket-to-socket linking, side Entity Palette, minimap, wire type/label selection, arc filtering.
8. **Upgraded 2D Map Studio (`MapsView.tsx`):**
   - **Square & Hex Tactical Grid overlay** with opacity slider.
   - **Multi-leg Route Ruler** (2, 3+ points summing total km & travel days).
9. **Audiobook Narration Timer (`CodeEditorPane.tsx`):**
   - Live audiobook duration estimate (~150 WPM) in the editor footer.

## Verification
- **`npx vitest run`:** **17/17 passed** (4 test files in `302ms`)
- **`npm run build`:** **passed** (`cinnabar@3.0.0`, `✓ built in 1.45s`)
- **Color Audit:** **0** cyan/sky/purple/violet/indigo/fuchsia violations
- **Windows Installers:** `cinnabar.exe`, `Cinnabar Studio_3.0.0_x64_en-US.msi`, `Cinnabar Studio_3.0.0_x64-setup.exe`
