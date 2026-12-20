# PHASE 05 — PHOTOSHOP / WONDERDRAFT-STYLE 2D MAP STUDIO

> **Primary Focus:** Upgrade `MapsView.tsx` from a basic SVG shape + pin drop + ruler into a **rich, layered, tactile 2D Worldbuilding Map Studio** with a Photoshop-style Layer Panel, drawing/painting tools, SVG icon stamp library, custom fantasy typography, era snapshots, spoiler-gated scrubbing, automatic character journey overlays, and high-res PNG/SVG export.

---

## 1. Data Schema Upgrade (`maps/*.map.json`)

Extend map schema in `src/lib/types.ts` cleanly while remaining 100% backward compatible with existing `v3.0` maps:
- **`layers: MapLayer[]`**: `{ id, name, kind: 'background' | 'terrain' | 'territories' | 'routes' | 'stamps' | 'labels' | 'pins' | 'journey' | 'custom', visible, locked, opacity (0..1), zIndex }`
- **`shapes: MapShape[]`**:
  - `brush` (freehand smoothed SVG polyline strokes for coastlines/cliffs/forest outlines; stroke color, width, dash, fill option)
  - `river` / `road` (multi-point smooth Catmull-Rom or quadratic Bezier polyline with tapered width or dashed cobblestone style)
  - `polygon` (closed **faction territory borders** with semi-transparent fill, customizable border style, linked `factionId`, and optional `spoilerChapter` / `eraId`)
- **`stamps: MapStamp[]`**: `{ id, layerId, stampKey, x, y, scale, rotation, color, opacity, label? }`
- **`labels: MapLabel[]`**: `{ id, layerId, text, x, y, fontSize, fontFamily, rotation, letterSpacing, color, halo, italic }`
- **`pins: MapPin[]`**: extended with `iconKey`, `color`, `linkedEntityPath`, `spoilerChapter?` (hidden before that chapter!), `destroyedAtChapter?` (renders ruin/crossed-out marker!), `layerId`.
- **`eras: MapEra[]`**: named historical map states (e.g., *"Before the Sect War"*, *"After the Fall"*) storing visibility/pin/territory diffs or full cloned snapshots so authors can switch eras effortlessly!
- **`grid`**: `{ mode: 'none' | 'square' | 'hex', size, opacity, color }`
- **`scale`**: `{ pixelsPerUnit, unit: 'km' | 'li' | 'miles', speeds: { foot, horse, ship, flyingSword } }`
- **Multiple Maps per Vault:** Add a sleek map selector bar (`+ New Map`, `Rename`, `Duplicate as Era`, `Import Base Image PNG/JPG/WebP`, `Delete Map`).

---

## 2. Photoshop-Style Studio UI Layout (`src/views/MapsView.tsx` + `src/components/map/`)

Split cleanly into focused modules (`MapLayerPanel.tsx`, `MapToolbar.tsx`, `MapStampPalette.tsx`, `MapPropertyInspector.tsx`, `mapStamps.ts`, `mapExport.ts`):
- **Left Floating Vertical Tool Rail (Photoshop style):**
  1. **`Select / Move` (`V`)** — select, drag, rotate, resize pins/stamps/labels/polygons.
  2. **`Pan Hand` (`H` / Space-drag)** — smooth zoom & pan (`10%–600%`).
  3. **`Terrain / Coastline Brush` (`B`)** — smooth freehand strokes with configurable size, color, hardness/fill, closed landmass toggle (fills ocean/parchment landmass!).
  4. **`River / Road Polyline` (`P`)** — click points to plot crisp winding rivers (jade/muted slate) or imperial roads (dashed ochre/cinnabar); double-click or Enter to finish.
  5. **`Territory Polygon` (`G`)** — click vertices to draw semi-transparent faction borders, auto-snap to close, link directly to a Faction Lore Card!
  6. **`Stamp Placer` (`S`)** — pick from the built-in **Crisp Vector Stamp Library** (`Mountain Peak`, `Mountain Range`, `Pine Forest`, `Bamboo Grove`, `Capital City`, `Town`, `Sect Pagoda`, `Citadel / Fortress`, `Ancient Ruins`, `Port / Harbor`, `Bridge`, `Cave / Dungeon`, `Volcano`, `Compass Rose`, `Sea Monster / Wave`, `Skull / Forbidden Zone`) — rotate & scale on canvas!
  7. **`Typography Label` (`T`)** — place curved/rotated fantasy labels (`Literata` serif, tracking slider, soft parchment/obsidian halo so labels pop cleanly over busy art!).
  8. **`Drop Pin` (`M`)** — place clickable lore-linked pins.
  9. **`Multi-Leg Route Ruler` (`R`)** — click 2, 3, 4+ points to sum total distance (`km` / `li` / `miles`) and show instant travel times (`Foot`, `Horse`, `Ship`, `Flying Sword`).
  10. **`Eraser` (`E`)** — click any stroke/stamp/label/pin on the active unlocked layer to delete (structural undo supported!).

- **Right Docked Studio Panels:**
  - **Layers Panel (Photoshop-style):**
    - Add Layer, Delete Layer, Duplicate Layer, **Drag-to-Reorder z-index**, **Eye Visibility toggle**, **Padlock Lock toggle**, **Opacity slider (`0–100%`)**, Active layer highlight.
    - Respects `locked` and `visible` strictly when clicking/drawing on canvas!
  - **Contextual Properties Panel:** Changes dynamically for selected Pin, Territory Polygon, Stamp, Label, or Active Brush tool (colors restricted cleanly to warm parchment/ink/earth/cinnabar/jade/ochre swatches — no neon cyan/purple!).
  - **Spoiler / Chapter Scrubber + Era Switcher (Top Strip):**
    - Toggle **Era** dropdown (`Current Era`, `+ Clone Era Snapshot`).
    - Optional **Chapter Timeline Slider** (`All Chapters` ↔ `Ch 1..N`) that hides `spoilerChapter > current`, dims/switches destroyed cities, and changes territory ownership previews in real time!
  - **Character Journey Auto-Overlay:**
    - Pick one or more Characters from a toggle list → Cinnabar automatically reads all scenes featuring that character (`pov` or linked), sorts by `timeline_tick`, matches scene `location` to linked Map Pins, and plots a **numbered dotted travel path** connecting their journey across chapters!

---

## 3. High-Resolution Map Export (`src/components/map/mapExport.ts`)
- **Export Standalone `.svg`** (cleanly compositing layers, opacity, stamps, polygons, labels, and optional pins — respecting spoiler toggle & active era!).
- **Export Flattened `.png` (`1x`, `2x`, `4x` resolution)** saved directly to `exports/` via Vault storage adapter (with graceful download fallback in browser).
- Also ensure the **base map SVG** in *Sunken Ink* looks genuinely artistic (textured parchment background layer, layered topographic mountain ranges, shaded river, sect borders, compass rose, legible labels).

---

## 4. Acceptance Checklist
- [ ] Layer Panel supports add, rename, delete, drag-reorder, visibility eye, lock, and live opacity slider; locked layers ignore edits.
- [ ] All 10 tools (`Select`, `Pan`, `Brush`, `River/Road`, `Territory Polygon`, `Stamp`, `Label`, `Pin`, `Multi-Leg Ruler`, `Eraser`) actually draw/edit/persist in `maps/*.map.json`.
- [ ] Built-in SVG Stamp Library has **16+** crisp stamps with scale/rotation.
- [ ] Era Snapshot switcher + Spoiler Chapter Scrubber dynamically toggle visibility cleanly.
- [ ] Character Journey Auto-Overlay plots real routes from manuscript scenes.
- [ ] Undo/Redo works for map strokes, pins, stamps, labels, and polygons.
- [ ] `.svg` and `.png` exports produce crisp non-empty files in `exports/`.
- [ ] Unit tests for distance/travel math, polygon/layer sorting, and journey path builder + `npm run build` green; commit `feat(v3.1.8-p05): photoshop-style 2d map studio`.