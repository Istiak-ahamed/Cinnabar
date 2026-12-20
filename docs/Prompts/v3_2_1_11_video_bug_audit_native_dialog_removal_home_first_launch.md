# PHASE 11 (POST-VIDEO AUDIT) — EVERY BUG SPOTTED IN v3.0.0 RECORDING & HOME-FIRST LAUNCH

> **Release Target Override:** **`v3.2.1`** *(supersedes `v3.1.8` across all configs, tags, installers, and reports)*  
> **Source Evidence:** Full `02:43` live walkthrough video of `Cinnabar Studio v3.0.0` (`cinnabar.exe`) + `image_a94a18.jpg` + `image_a9613f.jpg`.  
> **Execution Rule:** Every single item below MUST be fixed and re-verified before tagging **`v3.2.1`**. Do NOT leave any native `window.prompt()` / `window.confirm()` / `window.alert()`, hardcoded placeholder subtitle, or unverified visual bug behind.

---

## 0. MANDATORY STARTUP REQUIREMENT (USER DIRECTIVE)

**Cinnabar Studio MUST always open to the Home Dashboard on cold launch** (after first-run onboarding is finished or skipped):
- Default setting: **`startupBehavior = "home"`** (*"Always open Home Dashboard on launch"*).
- Even if a user previously opened a novel, closing and reopening `cinnabar.exe` **always lands cleanly on `HomeDashboard.tsx`** so the author chooses whether to continue a Recent Project, create a New Project, import a Markdown/Obsidian vault, or launch the Guided Demo.
- Keep an optional toggle inside **`Themes & Settings -> General -> Startup Behavior`**: `Always open Home Dashboard (Default)` vs. `Reopen last project automatically`.
- **Home Dashboard State Hygiene (`02:24–02:43` bug):**
  - When on Home Dashboard with no vault actively focused (or before clicking `Return to Active Vault`):
    - **TopMenuBar center bar** MUST display **`Cinnabar Studio — Home`** (or `"Search projects & commands (Ctrl+P)"`) — **NEVER** a stale project/template name like `"Web Serial / Light Novel — Search (Ctrl+P)"`.
    - **TopMenuBar workspace pills** (`Drafting | Worldbuilding | Plotting | Editing | Overview`) MUST be hidden or clearly disabled until a project is actually open.
    - Move **`Return to Active Vault`** (only shown when a vault is loaded in memory) into a sleek compact top-right chip or clear Home rail button labeled **`Resume: <Actual Project Title>`**.

---

## 1. CRITICAL BUGS (P0 — Must Fix Immediately)

### Bug P0-1: Ugly Browser Native Popups (`tauri.localhost says`) Everywhere
Observed 4 separate times in the video:
- **`00:09–00:10`** — `MapsView` (`Drop Pin`): `tauri.localhost says: Pin label`
- **`01:14–01:16`** — `PlotBoardView` (`+ Add Beat`): `tauri.localhost says: Beat card title`
- **`01:53–01:55`** — `SpatialCanvasView` (`+ Sticky Note`): `tauri.localhost says: Sticky note text`
- **`02:06–02:09`** — `WorldBibleView` (`+ Character`): `tauri.localhost says: New character name`

**Required Fix:**
- Grep the entire `src/` directory for `window.prompt`, `prompt(`, `window.confirm`, `confirm(`, `window.alert`, and `alert(`.
- Replace **100% of occurrences** with the themed in-app modal kit defined in `v3_2_1_12_modal_kit_settings_and_v321_release.md` (with `Enter` submit, `Escape` cancel, autofocus, inline validation, keyboard trap, and domain-specific fields — e.g., Pin category + label + linked card; Beat title + column + linked scene; Lore Card name + role + template!).
- Confirm with grep before closing Phase 11: **0** calls to native `prompt/confirm/alert` remain in `src/`.

### Bug P0-2: Project Title Overwritten With Template Label (`"Web Serial / Light Novel"`)
- **`01:28`** (`Story Architecture`), **`02:24–02:43`** (`TopMenuBar` center pill), and `image_a94a18.jpg`:
  - The actual novel (`Sunken Ink`) displays `"Web Serial / Light Novel"` as its `title` in `ArchitectureView` and `TopMenuBar`.
- **Required Fix:** Separate `project.title` from `project.templateId` / `project.projectMode` / `project.genre`. Add automatic migration on vault load so `"Web Serial / Light Novel"` reverts to the real folder/vault title (e.g., `"Sunken Ink"`).

### Bug P0-3: Cryptic `"LN"` Recent Project Card on Home Dashboard (`02:25`)
- On `HomeDashboard -> Home`, the only recent project renders as a bare card titled **`LN`** with **`2026-12-21`** and **`VAULT`** — no real novel title, no disk path, no word count, no mode badge (`Chapter` / `Manuscript` / `Both`), no cover monogram, no search/filter, and no `⋯` menu (`Open`, `Reveal Folder`, `Duplicate`, `Remove from Recents`).
- **Required Fix:** Pull real metadata (`title`, `genre`, `projectMode`, `wordCount`, `targetWordCount`, `lastOpened`, `path`) into every Recent Project card; if folder name is short (`LN`), still display the full `project.json.title` prominently with truncated muted disk path underneath.

### Bug P0-4: Wrong Template Subtitle on `HomeDashboard -> Templates` (`02:28`)
- Look directly at **`02:28`**: The **`Audiobook / Script`** starter template literally displays **`Sci-Fi / Space Opera`** underneath it!
- **Required Fix:** Audit all 5+ starter templates so every template has an accurate subtitle, `projectMode` badge (`Chapter` / `Manuscript` / `Both`), recommended genre, included starter folders summary, and target word count preset.

### Bug P0-5: `Hex Tactical` Map Grid Rendering Artifacts (`00:46–00:48`)
- Switching from `Square Grid` (`00:44`, clean) to **`Hex Tactical`** (`00:46–00:48`) produces broken, overlapping, uneven/clipped hex geometry with stray double lines across `Azure Ink Marches`.
- **Required Fix:** Replace the buggy SVG `<pattern>` hex definition with mathematically exact flat-top (or pointy-top) seamless tessellation `<pattern>` math (`width = 3 * r`, `height = Math.sqrt(3) * r`, exact closed path vertices inside `viewBox` with `patternUnits="userSpaceOnUse"` and clean `strokeWidth="1" vector-effect="non-scaling-stroke"`). Test at `100%`, `50%`, `200%` zoom and both `1280×720` and `1920×1080`!

### Bug P0-6: Light / Sepia Theme Contrast Breakdown (`02:32–02:43`)
- When switching to **`Editorial Sepia`**, **`Cinnabar Light`**, or **`Rice Paper`**:
  - Left-rail active button (`Themes & Settings`) renders as ultra-faint pale salmon/pink fill with washed-out low-contrast orange text.
  - Secondary hero buttons (`Open Folder`, `Launch Guided Demo`) and Recent Project cards (`LN`) blend weakly into the cream/white background due to insufficient `--color-border` contrast.
- **Required Fix:** Enforce explicit WCAG AA (`>= 4.5:1`) contrast checks across **ALL 8+ themes** for active nav items, buttons, borders, badges, dropdown menus, and native `<input type="date">` / `<select>` controls.

### Bug P0-7: Missing Actual Settings in `Themes & Settings` (`02:29–02:35`)
- The page titled `"Themes & Settings"` only renders 8 theme cards — and **all 8 theme cards repeat the exact same lazy placeholder subtitle `"Warm ink & cinnabar"`**!
- **Required Fix:** Give every theme an authentic 1-line description + crisp mini 3-bar UI preview swatch (bg, surface, ink, cinnabar), AND turn the page into a real tabbed **Themes & Settings Studio** (`Appearance & Themes`, `Startup & General`, `Fonts & Typography`, `Editor & Writing`, `Backups & Vault`, `Shortcuts & Macros`).

---

## 2. HIGH-PRIORITY UX & FUNCTIONAL BUGS (P1 — Per Studio View)

| Timestamp | Studio View | Exact Bug / Gap Seen in Video | Required Fix |
|---|---|---|---|
| `00:00–00:05` | **Lore Graph** | Shows only `11 nodes · 24 links` while sidebar shows `13 lore cards` + `8 scenes`; text labels collide while dragging; no search, entity-type filter, legend, orphan toggle, local/global toggle, or zoom reset. | Index ALL lore cards + scenes (show orphan toggle), add filter chips, search bar, warm color legend, zoom-to-fit button, and label collision damping/fade during fast drag. |
| `00:12–00:25` | **World Maps** | Newly dropped pin defaults silently to `Sect Strongholds` (red) with no category picker; hiding a layer (`00:20`, `00:22`) hides the pin on canvas while leaving its **inspector panel still open**; `home` pin is lowercase; opacity slider lacks numeric `%` readout. | Add pin category picker on drop; clear selection when its layer hides (or show subtle `"Hidden by layer"` banner); add `%` label beside slider; fix starter seed `home` → capitalized lore-linked pin or remove junk test pin from seed; add full Phase 05 Layer Studio. |
| `00:26–00:36` | **Right Drawer (`Scene`)** | `TRY-FAIL CYCLE` clipped at bottom; `In-World Date` input tight. *(Positive verified: typing `424` in `Payoff` live-flipped `Foreshadowing` to `PAID` at `00:59` — preserve this live reactivity!)* | Use `<AutoResizeTextarea />` + full vertical scroll container (`flex-1 min-h-0 overflow-y-auto pb-8`). |
| `00:37–00:41` | **Right Drawer (`Lore` / `Links` / `History`)** | Opening `History` shows active bright orange `Save` button even when `Snapshot label...` is empty; `Lore`/`Links` can stay stuck showing `Elder Shen` unrelated to current map/scene selection. | Auto-default empty snapshot label to timestamp (e.g., `Snapshot 04:45`) or show subtle placeholder hint + confirmation toast when saved; sync `Lore`/`Links` selection clearly with active pin/entity/scene with a `"Showing: <Entity>"` header pill. |
| `00:54–01:00` | **Analytics** | `14-Day Writing Velocity` displays suspiciously full orange bars across days `08`–`21` in a freshly seeded vault with no Y-axis ticks or hover tooltips; **`Launch date: mm/dd/yyyy`** renders bright white native date icon against dark UI; `Character Relationship Density Matrix` cells are cramped with zero gridlines/tooltips; scroll position isn't reset on view switch. | Compute velocity strictly from real `.cinnabar/stats.json` (zero fake spikes unless explicitly marked *Sample history* inside Demo Sandbox!); add Y-axis + hover tooltips; apply `color-scheme: dark` / `color-scheme: light` synced to active theme on root `html` element so native date/select/scrollbar chrome always matches!; pad & add tooltips to Density Matrix; make `Foreshadowing` rows click-to-jump-to-scene; reset scroll on view change. |
| `01:17–01:27` | **Plot Board** | Added beat `"test"` has faint unlabeled delete icon and no edit modal; `Story Grid` is read-only with cramped tall rows and missing Strands/Tension columns; `+ Beat Template...` lacks replace-vs-append confirmation modal. | Add Edit Beat modal, clear hover delete icon with confirm/undo, inline editable cells in Story Grid + Strands & Tension (`1–10`) columns + click-to-open scene, and confirmation modal on Beat Templates. |
| `01:28–01:31` | **Story Architecture** | `Title` shows `"Web Serial / Light Novel"`; `Author` blank; `Genre` is plain free text input instead of 17+ preset dropdown + `Other (Custom...)`. | Fix `title` binding, sync `author` with Project Settings, reuse shared `<GenreSelector />` (17+ presets + `Other`). |
| `01:33` | **Manuscript Editor** | `:::secret` shows raw fence lines in `Live` mode; `[[Elder Shen]]` / `[[Cinnabar Seal]]` show literal double brackets even when cursor isn't on the line; check footer crowding on `1280×720`. | Hide `:::secret` / `:::` fences in `Live` mode behind a sleek collapsible sealed Author Secret widget (reveal source only when cursor enters or in `Source` mode); style `[[WikiLinks]]` cleanly as clickable chips hiding brackets off-cursor; ensure responsive footer wrapping at `1280×720`. |
| `01:34–02:01` | **Spatial Canvas** | Sticky note `"test"` spawns **tiny/squished** with awkward top/bottom protruding ports outside viewport center; dragging `Wei Lin` out of `Act I — Jade Mountain` leaves rigid box; wire `"setup"` cuts underneath `Foreshadowing reminder` card; no edit/delete/color/minimap; manual-only `Save Canvas` button risks losing edits! | Set sensible min-width/height (`200×120`) + spawn at viewport center with inline autofocus editor, node color picker, delete button + undo, smart edge routing + `z-index` layering so labels stay legible, visible `<MiniMap />`, and **debounced autosave (650ms)** while keeping `Saved` indicator! |
| `02:03–02:18` | **World Bible** | `Disposition Sliders` show no numeric value (`-100..+100` or `0–100`) and no save indicator; `Wei Lin` has no Portrait upload control in Studio Edit mode; `Crimson Court` (`Faction`) lacks faction stats/template picker; `Author-Only Secrets` lacks delete button and spoiler-chapter field; `+ Field` row slightly tight. | Add numeric readouts + autosave pill on sliders; add Portrait upload/crop preview; add Faction Territory Stats panel & Card Template selector; add secret delete + `revealChapter` input; widen `+ Field` row nicely. |
| `02:19–02:22` | **Export & Git** | Missing volume/chapter subset selection, output path preview, inline success/error toast with `"Open Exports Folder"` button, and custom CSS/preview frame. | Add chapter/volume checklist, output path preview, real completion toast + reveal-in-Explorer action, plus Phase 08 specialized exports & visual Git history. |
| `02:26–02:27` | **New Project Form** | Missing `Target Word Count`, `Starting Template` selector, `Cover Accent/Monogram`, and `Save Folder` preview inside the form. | Complete New Project form cleanly with shared `<GenreSelector />`, `projectMode` cards, target words, and folder preview. |
| `02:38–02:41` | **TopMenuBar Menus** | `Window` only has 3 items (missing `Split Editor Right/Down`, `New Tab`, `Pin Tab`); `Export` only has 1 item (`Export Compiler`); top-right Workspace pills only show **4** (`Overview` missing!). | Wire every menu item specified in Phase 03 (`TopMenuBar`), expose direct quick-export items inside `Export`, and display all **5** Workspace pills (responsive compact menu on narrow windows). |

---

## 3. ACCEPTANCE CHECKLIST (Verify Every Single Video Bug Is Dead)
- [ ] Cold launch of `cinnabar.exe` **always** opens `HomeDashboard` first (unless user explicitly opts into *"Reopen last project"*).
- [ ] On Home Dashboard, TopMenuBar displays `Cinnabar Studio — Home` and disables/hides stale project name & workspace pills.
- [ ] `grep` across `src/` returns **0** calls to native `window.prompt`, `window.confirm`, `window.alert`.
- [ ] `Hex Tactical` grid renders cleanly with zero overlapping/broken hexagons at 50%, 100%, 200% zoom.
- [ ] `Audiobook / Script` template has accurate subtitle (NO `"Sci-Fi / Space Opera"` mismatch!).
- [ ] All 8+ theme cards have unique descriptions, mini swatches, AND crisp WCAG AA contrast on `Editorial Sepia`, `Cinnabar Light`, `Rice Paper`, and dark themes.
- [ ] `color-scheme` syncs to active theme so `<input type="date">`, `<select>`, and scrollbars match dark/light modes seamlessly.
- [ ] `Spatial Canvas` sticky notes spawn properly sized at viewport center, autosave cleanly, and wires route visibly without ugly clipping.
- [ ] `Lore Graph` renders all entities (with orphan toggle, legend, filters, search, and non-overlapping labels).
- [ ] `World Bible` sliders show numeric values, Portrait uploader works, Factions have stats, and Secrets can be deleted/spoiler-tagged.
- [ ] `Manuscript` Live mode collapses `:::secret` and hides raw `[[ ]]` off-cursor.
- [ ] `Recent Projects` card renders real `project.title` (never cryptic `"LN"` or `"Web Serial / Light Novel"`).
- [ ] All 5 workspace pills (including `Overview`) show cleanly in `TopMenuBar`.
- [ ] `Themes & Settings` includes real tabbed settings sections (not just 8 cards).
- [ ] Zero regressions; commit `fix(v3.2.1-p11): resolve all v3.0 video audit bugs and enforce home-first launch`.