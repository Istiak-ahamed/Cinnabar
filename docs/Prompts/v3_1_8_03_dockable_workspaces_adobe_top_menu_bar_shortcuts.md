# PHASE 03 — TRUE DOCKABLE WORKSPACES, ADOBE TOP MENU BAR, DENSITY & SHORTCUT REMAPPER

> **Primary Focus:** Turn `workspaces.ts` from simple view-switcher presets into **genuine Adobe-style resizable, collapsible, dockable, saveable workspaces**, wire every single item in `TopMenuBar.tsx` to real working logic, add **Compact vs. Cozy density**, **Global Command Macros**, and a **Custom Keyboard Shortcut Remapper**.

---

## 1. Real Resizable & Dockable Panel Layout Engine

Create **`src/components/workspace/WorkspaceShell.tsx`** + upgrade **`src/lib/v3/workspaces.ts`**:
- **Interactive Drag Dividers:**
  - Drag smoothly between **Left Sidebar** (`180px–420px`), **Center Workspace** (`min 420px`), and **Right Drawer** (`240px–520px`).
  - Double-click any divider to reset to default width.
  - Optional **Bottom Dock Panel** (resizable `140px–380px`, toggleable) hosting **Timeline Strip**, **Story Grid / Outline**, **Diagnostics**, or **Scratchpad** right beneath the editor!
- **Collapsible Icon Rail Mode:**
  - Clicking collapse (or `Ctrl+B`) collapses Left Sidebar down to a sleek `44px` icon rail with hover tooltips instead of disappearing completely (with full hide reserved for Focus Mode `F11`).
- **Swappable Panel Docking:**
  - Right-click (or panel header `⋯`) menu: **`Move to Left Dock`**, **`Move to Right Dock`**, **`Move to Bottom Dock`**, **`Hide Panel`**, **`Reset Layout`**.
- **5 Built-In Workspaces (All 5 Shown in TopBar Quick-Switch!):**
  Fix `image_a94a18.jpg` where `Overview` was missing from the top-bar pills:
  1. **`Drafting`** *(Left compact tree + Center CM6 Editor + slim Scene Inspector)*
  2. **`Worldbuilding`** *(Left Bible module tree + Center World Bible Studio + Right Lore/Links + optional Bottom Relationship strip)*
  3. **`Plotting`** *(Left Manuscript outline + Center Plot Board/Canvas + Bottom Multi-Track Timeline)*
  4. **`Editing`** *(Left tree + Center Editor with diagnostics highlights + Right Crutch/Echo/Readability & Snapshots)*
  5. **`Overview`** *(Full dashboard: KPI Analytics + Force Lore Graph + Chapter Progress & Release Queue)*
- **Full Custom Workspaces CRUD:**
  - **`+ Save Current Workspace as…`** (captures exact pane sizes, dock positions, active view, open bottom panel, sidebar rail state, density, and tab layout).
  - Rename, duplicate, update/overwrite active preset, **`Reset Active Workspace to Default`**, and delete custom workspaces — persisted in app config (`localStorage` + optional `.cinnabar/workspace.json`).

---

## 2. Professional Adobe-Style Frameless Top Menu Bar (`src/components/TopMenuBar.tsx`)

Audit EVERY menu item so **zero dead buttons exist**:
- **Window Behavior (`src-tauri/tauri.conf.json` + window state persistence):**
  - Launches **maximized** cleanly (plus remembers last size/monitor/maximized state on subsequent launches).
  - Double-click empty top-bar drag region toggles Maximize/Restore.
  - Proper native-feeling drag region (`data-tauri-drag-region`) ensuring menu buttons/search/pills stay clickable and never block window dragging.
- **Structured Menu Definitions (accessible via click + keyboard arrows + `Alt` hover switch):**
  - **`File`**: New Project, Open Folder, Open Recent (submenu listing up to 8 recent novels), Quick Project Switcher (`Ctrl+Shift+O`), Save All (`Ctrl+Shift+S`), Create Manual Snapshot, Project Settings, Import Vault (`.md` / Obsidian), Export Backup `.zip`, Return to Home Dashboard, Exit
  - **`Edit`**: Undo, Redo, Structural Undo (`Ctrl+Shift+Z`), Cut/Copy/Paste, Find in File (`Ctrl+F`), Find & Replace in Vault (`Ctrl+Shift+F`), Smart Typography (toggle/run on chapter), Preferences
  - **`View`**: Focus Mode (`F11`), Typewriter Mode, Spotlight Dimming, Toggle Left Sidebar (`Ctrl+B`), Toggle Right Drawer, Toggle Bottom Dock (`Ctrl+J`), **Density** (`Cozy` / `Compact`), **Themes** (submenu of all 8+ themes with live checkmarks + Reduced Glass toggle), Zoom In/Out/Reset (`Ctrl+=` / `Ctrl+-` / `Ctrl+0`)
  - **`Workspace`**: `Drafting`, `Worldbuilding`, `Plotting`, `Editing`, `Overview`, divider, user custom workspaces, `Save Current Workspace…`, `Reset Active Workspace`
  - **`Export`**: Compile Markdown `.md`, Standard Manuscript `.docx`, EPUB 3.0 `.epub`, KDP Print HTML, Royal Road HTML, Audiobook Script, Donghua Beat Sheet, Offline Lore Wiki, Vault Backup `.zip`
  - **`Window`**: Split Editor Right, Split Editor Down, New Tab, Pin Active Tab, Color-Code Active Tab, Minimize, Maximize / Restore, Close
  - **`Help`**: Replay Spotlight Tour, Reopen Welcome Wizard, Launch Guided Demo, Keyboard Shortcuts & Markdown Guide, Vault Folder Map, What's New (`v3.1.8`), About Cinnabar
- **Center Area:** Active **`project.title`** (fixed!) + clickable Command Palette search trigger (`Ctrl+P`).
- **Right Area:** All 5 Workspace pills (cleanly condensed dropdown on narrow `<1280px` windows so nothing overflows!) + Autosave status dot + Minimize / Maximize / Close window controls.

---

## 3. Tab Pinning, Color-Coded Tabs & Quick Project Switcher

- **Tab Bar Polish:**
  - Right-click any open tab: `Pin Tab` (compact sticky pin icon), `Close`, `Close Others`, `Close to Right`, `Set Tab Accent` (`Default`, `Crimson`, `Amber`, `Jade`, `Slate` — no cyan/purple!), `Split Right`.
  - Hover preview tooltip shows full vault path and live word count.
- **Quick Project Switcher (`Ctrl+Shift+O`):**
  - Clean fuzzy modal switching directly between recent novels without leaving to the Home Dashboard (safely flushes autosave first!).

---

## 4. Custom Keyboard Shortcut Remapper, Command Macros & UI Density

- **Shortcut Remapper (`src/lib/v318/shortcuts.ts` + Preferences tab):**
  - Centralized command registry mapping action IDs → keybindings (e.g., `Ctrl+P`, `Ctrl+Shift+F`, `Alt+N`, `F11`, `Ctrl+B`, `Ctrl+J`, `Ctrl+Shift+L`, `Ctrl+Shift+O`).
  - Interactive `"Press new key combination..."` recorder with live **conflict warning** (showing which action already uses that key + 1-click swap/cancel) and `Reset All to Defaults`.
- **Global Command Macros (`src/lib/v318/macros.ts`):**
  - Let authors chain 2–6 studio actions into 1 clickable button / Command Palette entry (e.g., ship 2 built-in presets: **`Start Writing Sprint`** = *Switch to Drafting + Focus Mode + Typewriter + Start 25-min Timer*; **`Revision Pass`** = *Switch to Editing + Open Diagnostics + Highlight Filter Words*).
  - Allow `+ New Macro` creation and deletion in Preferences.
- **Compact vs. Cozy UI Density Toggle:**
  - Root class `.density-compact` vs. `.density-cozy` adjusting CSS variables for `--row-h`, `--panel-pad`, `--font-ui`, and card gaps — makes Cinnabar gorgeous on both 13" laptops and 4K displays.

---

## 5. Acceptance Checklist
- [ ] All 3 pane dividers + Bottom Dock resize smoothly and persist across reload & custom workspaces.
- [ ] Panels can swap left/right/bottom and sidebar collapses to a `44px` icon rail.
- [ ] All 5 default workspace pills (including `Overview`) show & switch accurately.
- [ ] Every single menu item in `TopMenuBar` executes a real action (verified 0 dead handlers).
- [ ] Tab pinning, tab color tints, and `Ctrl+Shift+O` project switcher work cleanly.
- [ ] Shortcut remapper detects conflicts and updates live bindings; Command Macros execute chained actions; Compact/Cozy density shifts layout cleanly.
- [ ] Tests + `npm run build` green; commit `feat(v3.1.8-p03): dockable workspaces, full adobe topbar, shortcut remapper, macros`.