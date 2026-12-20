# PHASE 07 — WORLDBUILDING, TIMELINES, PLOT SWIMLANES & SPATIAL CANVAS UPGRADES

> **Primary Focus:** Deepen `WorldBibleView`, `TimelineView`, `PlotBoardView`, `SpatialCanvasView`, and `AnalyticsView` with every high-value worldbuilding and visual planning upgrade so authors truly replace Campfire, Bibisco, and World Anvil inside one cohesive offline studio.

---

## 1. World Bible Studio Upgrades (`src/views/WorldBibleView.tsx`)
1. **Drag-and-Drop Modular Panel Reordering:**
   - Add drag handles (HTML5 drag or `@dnd-kit`/pointer drag) to reorder modular panels (`Infobox`, `Traits`, `Sliders`, `Bibisco Interview`, `Cultivation Realm Ladder`, `Magic Rules Matrix`, `Inventory`, `Quotes`, `Moodboard`, `Secrets`) inside any Lore Card, saving exact order in YAML `panels[]`.
2. **Rich Character / Location Moodboard Gallery:**
   - Attach multiple local images (`.png`, `.jpg`, `.webp`) stored inside `bible/assets/` with captions, reorder, lightbox fullscreen preview, and delete (supports IndexedDB blobs in browser mode!).
3. **Conlang / Glossary Auto-Highlighter Tooltips:**
   - Parse every entry in `bible/languages/` and add an optional subtle dotted underline + hover pronunciation & definition tooltip inside both **Editor Live/Reader Mode** and **Encyclopedia Wiki Reader Mode**.
4. **Pronunciation & Local Voice Memo Field:**
   - Add phonetic pronunciation text field (e.g., `Wei Lin` → `WAY-lin`) + optional local `.mp3`/`.wav` recording/file attach (`bible/audio/`) with inline mini playback button—built specifically for audiobook narrators and donghua directors!
5. **Power-Scaling / Cultivation Realm Comparison Chart:**
   - Add a **Compare Characters / Realms** modal/panel inside `Systems` cards rendering a crisp clean SVG **radar / bar comparison chart** comparing multiple characters' current realm tier, lifespan, and custom stat axes (*Attack, Defense, Qi Reserve, Comprehension, Speed* — styled strictly in warm cinnabar, amber, jade, antique gold).
6. **World Rule Hard-Constraint Checklist:**
   - Magic/Cultivation System cards let you mark specific rules as **Hard Constraints** (e.g., *"No spatial teleportation inside jade wards"*). Any Scene referencing that system automatically surfaces a collapsible **Active World Rules Checklist** inside the Right Scene Inspector so authors never break their own magic laws!
7. **Quick-Copy Lore Card Snippet:**
   - 1-click **`Copy Markdown Summary`** button on every card (clean formatted brief excluding `secrets` by default — ideal for commissioning artists, beta readers, or editors!).
8. **Auto-Updated Character Age in Profiles:**
   - Add a small `"At Scene / Chapter…"` picker on Character cards showing their exact computed age using `birth_tick` and the active scene's `timeline_tick`!
9. **Inline `:::secret` Spoiler-Chapter Tagging:**
   - Support `:::secret[ch:12] ... :::` (or optional `revealChapter` metadata on structured Secrets) and a **Reader Spoiler Profile Switcher** (`Author View (All)` | `Book 1 Reader` | `Up to Chapter N`) right inside World Bible Reader Mode and Wiki exports!

---

## 2. Timeline & Calendar Studio Upgrades (`src/views/TimelineView.tsx`)
1. **Era Folding / Collapsing:**
   - Group events inside named eras (*Ancient Sovereign Era*, *Three-Hundred-Year Silence*, *Current Arc*) and let authors **collapse** ancient eras into compact clickable summary pills so the active novel chronology stays spacious and easy to scan.
2. **Drag-to-Move Events Across Tracks & Dates:**
   - Smoothly drag event pills horizontally (updating `tick`) or vertically across parallel tracks (updating `trackId`), persisting immediately to `plot/timelines.json`.
3. **Inline Conflict Warning Badges (Upgraded from Analytics-only):**
   - Cross-check linked scene/event `location` + `timeline_tick` and show a crisp amber warning dot **directly on colliding timeline pills** with tooltip explaining *"Wei Lin appears at Jade Mountain AND Eastern Cliff Ruins on Year 412, Month 3, Day 14"*.
4. **Faction / Sect Territory Stats Panel:**
   - Ensure `bible/factions/` cards include structured editable stats: *Military Strength*, *Wealth*, *Territory Size*, *Disciple Count*, *Core Ancestor*, and *Diplomatic Stance* pills (`Allied`, `Neutral`, `Rival`, `Blood Feud`) feeding the Relationship Web.

---

## 3. Plot Board & Spatial Canvas Upgrades
- **`PlotBoardView.tsx` — Swimlanes + Tension/Pacing Curve:**
  - Add a **Swimlane Matrix toggle** cross-cutting **Acts/Arcs (columns)** × **POV Characters OR Narrative Strands (horizontal rows)** with full drag-and-drop updating scene frontmatter!
  - Add a manual **Scene Tension / Intensity (`1–10`)** rating on each scene card and plot a live **Pacing & Tension Curve Chart** (both inside Plot Board toggle and `AnalyticsView.tsx`) so sagging middles jump out instantly.
- **`SpatialCanvasView.tsx` — Presentation Mode & High-Res Export:**
  - Add **`Present Canvas`** button stepping smoothly (`←` / `→` / `Esc`) across pinned/ordered arc frames & nodes like a sleek slideshow (fitting each frame smoothly with animated camera pan) for plotting sessions or pitches!
  - Add **Minimap** (styled visibly with real node colors!), **Multi-Select & Snap-to-Grid**, and **Export Canvas as `.png` / `.svg`** into `exports/`.

---

## 4. Analytics Dashboard Finishing Touches (`src/views/AnalyticsView.tsx`)
- Add **Session Sprint History Log** (records completed timer sprints: date, duration, words written, WPM trend chart persisted in `.cinnabar/stats.json`).
- Add **Pacing & Tension Curve Chart** (SVG line chart of scene tension `1–10` across chapter order).
- Ensure **zero hardcoded mock numbers** — verify all charts dynamically update live as scenes change.

---

## 5. Acceptance Checklist
- [ ] Lore Card panels drag-reorder and persist exact order in YAML frontmatter.
- [ ] Moodboard multi-image gallery + lightbox, voice memo/pronunciation field, and Quick-Copy Markdown summary all work cleanly.
- [ ] Conlang/glossary terms show subtle hover definitions; hard magic rules appear as a live checklist inside Scene Inspector.
- [ ] Cultivation Realm comparison SVG radar/bar chart renders cleanly with real character stats.
- [ ] Spoiler-chapter tagging works inside Reader Mode (`Author` vs `Up to Ch N`).
- [ ] Timeline supports Era Folding, drag-between-tracks, and inline conflict dots; Plot Board supports Swimlanes + Tension curve; Spatial Canvas supports Presentation Mode + PNG/SVG export + visible Minimap.
- [ ] Vitest tests + `npm run build` green; commit `feat(v3.1.8-p07): modular lore polish, era timelines, swimlanes, canvas presenter`.