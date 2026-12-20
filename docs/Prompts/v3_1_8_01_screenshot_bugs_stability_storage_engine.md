# PHASE 01 — SCREENSHOT BUG FIXES, CRASH RECOVERY & CORE STABILITY

> **Depends on:** `v3.0.0` baseline  
> **Primary Focus:** Fix every concrete UI/data bug visible in `image_a94a18.jpg`, finish deferred v2.1+ reliability foundations (crash-recovery journal, external-edit conflict diff, global structural undo/redo, real IndexedDB fallback wiring), and eliminate silent data-loss risks before building major new surfaces.

---

## 1. Visual & Data Bugs Audited from `image_a94a18.jpg`

1. **Bug 1A — Project Title Displays Template Name (`"Web Serial / Light Novel"` instead of `"Sunken Ink"`):**
   - Inspect `src/lib/seedVault.ts`, `src/store/useVaultStore.ts`, `src/components/SidebarTree.tsx`, and `src/components/TopMenuBar.tsx`.
   - Ensure `project.json` stores `title` separately from `templateId` / `projectMode` (`"chapter" | "manuscript" | "both"`).
   - Sidebar header and TopMenuBar center pill MUST show the actual `project.title` (e.g., `"Sunken Ink"`), with a subtle badge below/beside for `projectMode` (`Chapter` / `Manuscript` / `Hybrid`) and genre.
   - Add inline double-click or Project Settings editing for `title`, `subtitle`, `author`, `genre`, and `projectMode`.
   - Add a migration guard when loading an existing vault whose `title` accidentally matches a template label.

2. **Bug 1B — Right Drawer (`Scene` Tab) Clipped Textareas:**
   - Inspect `src/components/RightDrawer.tsx`.
   - In `image_a94a18.jpg`, `CONFLICT` truncates mid-sentence and `TRY-FAIL CYCLE` is clipped off the bottom.
   - Build a reusable `<AutoResizeTextarea />` component (`src/components/ui/AutoResizeTextarea.tsx`) that auto-grows cleanly with content (min 2 rows, smooth max/no clipping) and preserves `Ctrl+Z` text undo.
   - Give the Right Drawer scrollable inner tab body (`flex-1 min-h-0 overflow-y-auto pb-8`) with sticky tab header so **every** craft field (`Title`, `Status`, `Word Target`, `POV`, `Location`, `In-World Date`, `Narrative Strands`, `Hook/Cliffhanger`, `Goal`, `Conflict`, `Outcome`, `Promise`, `Progress`, `Payoff`, `Try-Fail Cycle`, `Episode Release Status`, `Author Notes`) is fully readable and editable without cramped inner scrollbars.

3. **Bug 1C — Redundant Sidebar Footer Theme Dropdown:**
   - Remove the cramped duplicate theme `<select>` from the bottom-left of `SidebarTree.tsx` (now handled properly in `TopMenuBar -> View -> Themes` + Home Dashboard/Settings), replacing the footer cleanly with compact utility buttons: **Project Settings gear**, **Vault Status / Disk indicator**, **Reduced Glass icon toggle**, and **Help `?` button**.

4. **Bug 1D — Right-Drawer Tab Styling & Scroll Container Hygiene:**
   - Ensure all 4 drawer tabs (`Scene`, `Lore`, `Links`, `History`) handle `1280×720` and `1920×1080` cleanly with zero clipped badges or horizontal overflow.

---

## 2. Reliability & Persistence Upgrades (Deferred v2.1+ Core)

### 2.1 Wire `IndexedDB` Storage Adapter as Real Browser Fallback
- Verify `src/lib/v2/indexedDb.ts` and integrate it directly inside `src/lib/storage.ts` so `BrowserStorage` persists large vaults (100k+ words, map images, moodboard assets) in **IndexedDB** instead of hitting the 5MB `localStorage` quota.
- Keep automatic one-time migration from legacy `localStorage` vaults into IndexedDB if found, without data loss.
- Add unit tests confirming round-trip binary/UTF-8 read/write/delete/list.

### 2.2 Crash-Recovery Autosave Journal (`.cinnabar/recovery/`)
- Add Rust IPC commands (or extend `src-tauri/src/fs_ops.rs`):
  - `write_recovery_entry(rel_path, content, timestamp)` → atomic write to `.cinnabar/recovery/<hash>.json`.
  - `list_recovery_entries()` / `clear_recovery_entry(rel_path)`.
- Mirror recovery journal in IndexedDB for browser mode.
- Behavior: On keystroke debounce (`400ms`), write dirty buffer to recovery journal *before* main save (`650ms`–`800ms`). On clean save, clear that entry.
- On vault open: if any recovery entry has a newer timestamp or differing content hash vs. disk file, open a sleek **`CrashRecoveryModal.tsx`** offering side-by-side preview with **`Restore Draft`**, **`Discard Recovery`**, and **`Save as New Snapshot`**.

### 2.3 External-Edit Conflict Diff Modal
- Hook `vault-changed` events from `src-tauri/src/watcher.rs` directly into `useVaultStore.ts`.
- If a file changes externally on disk (e.g., VS Code / Git pull / Syncthing):
  - **If buffer is clean:** silently reload updated disk content + subtle toast (`Reloaded externally updated chapter`).
  - **If buffer has unsaved local edits:** DO NOT overwrite! Open **`ConflictDiffModal.tsx`** showing a crisp inline/side-by-side line diff (using a lightweight LCS diff helper in `src/lib/v318/diff.ts` — pure TS, zero cyan/purple, warm jade `+` / crimson `-` highlights) with **`Keep My Edits`**, **`Load Disk Version`**, and **`Save Both (Backup Disk Copy)`**.

### 2.4 Global Structural Undo/Redo Stack
- Create `src/lib/v318/structuralHistory.ts` (`maxStack = 50`).
- Support `Ctrl+Shift+Z` / `Ctrl+Z` (when editor is not focused) AND `Edit -> Undo Structural Action` / `Redo` for:
  - Manuscript drag-and-drop reorder (`_order.json`)
  - Scene/Chapter move to Archive/Graveyard or delete restore
  - Relationship node move, wire add/delete/edit
  - Map pin drop/move/delete & layer mutations
  - Lore Card modular panel reorder
- Show subtle non-blocking undo toast (`"Moved Scene 2 — Undo"`).

### 2.5 Clean Rust Safety Check & Icon/Branding Audit
- Confirm `src-tauri/capabilities/default.json` remains strictly least-privilege (`core:default`, `log:default`, `dialog:allow-open`, `dialog:allow-save`, explicit `core:window:allow-*` only).
- Ensure custom crisp **Cinnabar vermilion seal app icons** (`.ico`, `32x32.png`, `128x128.png`, `128x128@2x.png`) exist under `src-tauri/icons/` and render cleanly on taskbar, titlebar, and installer.

---

## 3. Acceptance Checklist (Must All Pass Before Commit)
- [ ] Sidebar & TopMenuBar display real `project.title` (never template name like `"Web Serial / Light Novel"`).
- [ ] All Right Drawer Scene fields auto-expand with zero text clipping at `1280×720`.
- [ ] Duplicate bottom-left theme `<select>` removed; footer cleanly streamlined.
- [ ] `BrowserStorage` actively uses IndexedDB with automated fallback & legacy migration.
- [ ] Crash-recovery journal saves/clears/prompts cleanly on simulated dirty reload.
- [ ] External disk modification while dirty opens `ConflictDiffModal` instead of silently clobbering.
- [ ] Structural Undo/Redo reverts reordering/deletion/node/pin actions cleanly.
- [ ] `cargo test`, `npx vitest run`, and `npm run build` pass cleanly; commit `feat(v3.1.8-p01): screenshot fixes, crash recovery, conflict diff, structural undo`.