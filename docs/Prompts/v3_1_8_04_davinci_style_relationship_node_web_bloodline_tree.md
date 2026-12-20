# PHASE 04 — DAVINCI-STYLE NODE RELATIONSHIP WEB & GENEALOGICAL BLOODLINE TREE

> **Primary Focus:** Fix every visual flaw seen in `image_a94a18.jpg` inside `RelationshipsView.tsx` and rebuild it into a **genuine DaVinci Resolve-grade visual node editor** plus a dedicated **Family / Bloodline Tree View**.

---

## 1. Exact Visual Bugs to Eliminate from `image_a94a18.jpg`

1. **Ugly Self-Looping Wires (`Crimson Court`, `Wei Lin`, `Su Yan`):**
   - Current nodes only route top/bottom or forced handles, causing wires to curve awkwardly *back through/around the same node*.
   - **Fix:** Give every node **4-side perimeter sockets** (`top`, `right`, `bottom`, `left` — styled as subtle glowing cinnabar pins that enlarge on hover!). Implement a **smart closest-handle selector** (`pickBestHandles(sourceNode, targetNode)`) that picks optimal facing sockets dynamically as nodes move (e.g., if target is to the right, route `right -> left`; if below, `bottom -> top`) — and switch to custom offset Bezier / smooth-step edges (`getSmoothStepPath` / `getBezierPath`) with crisp **directional SVG arrowheads** (or double arrows for `mutual`).
   - Prevent duplicate-label collisions when multiple edges connect the same pair (automatically fan perpendicular curvature offset `curveOffset` per parallel edge!).
2. **Completely Blank `<MiniMap />`:**
   - In `image_a94a18.jpg`, the bottom-right minimap renders as an empty dark rectangle.
   - **Fix:** Pass explicit `nodeColor={(n) => ENTITY_COLOR[n.data.type]}`, `nodeStrokeColor`, `maskColor="rgba(13,13,15,0.65)"`, and crisp theme-aware background/border styles so every node silhouette is sharply visible at a glance!
3. **Unreadable Low-Contrast Entity Palette Items:**
   - In `image_a94a18.jpg`, `Elder Shen`, `Su Yan`, `Wei Lin`, `Crimson Court`, etc. fade into near-invisible dark grey text.
   - **Fix:** Keep text fully legible (`--color-ink-muted` at minimum WCAG contrast). Give placed items a clean jade/cinnabar dot + **`On Canvas`** subtle pill and clicking them smoothly **pans & zooms (focuses)** the node on canvas, while unplaced items show crisp **`+ Add`** or **drag-directly-onto-canvas** affordance!
4. **Confusing Default Wire Dropdown (`Wire: master-discipline`):**
   - Replace the cramped header dropdown with a clean bottom/top **Floating Node Toolbar**: `Select/Pan`, `Connect Tool`, `Default Type Chip`, `Arc / Timeline Filter`, `Auto-Layout`, `Snap Grid`, `Undo / Redo`, `Export PNG / SVG`.

---

## 2. DaVinci-Grade Node Interactions (`src/views/RelationshipsView.tsx`)

- **True Drag-and-Drop from Palette onto Canvas:**
  - Drag any Character, Faction, Location, Item, or Event straight from the left Entity Palette onto exact world coordinates on the canvas (`screenToFlowPosition`).
  - Include palette search bar + entity type filter chips (`All`, `Characters`, `Factions`, `Locations`, `Items`, `Events`).
- **Node Card Redesign (Rich & Compact):**
  - Display miniature circular portrait (or monogram badge), **Entity Name**, Role/Realm subtitle, subtle category left-bar accent (using warm palette: Cinnabar = Character, Antique Gold = Faction, Jade = Location, Ochre = Item, Crimson = Event), and live **edge count pill**.
  - Double-click a node to jump straight to its **World Bible Card** (or peek in Right Drawer).
- **Click-to-Edit Edge / Wire Inspector Panel:**
  - Clicking any wire (or clicking an entry in the right **Connections** list) selects and highlights that wire + dims unrelated nodes, opening a rich inline **Edge Inspector**:
    - **Label** (editable text, e.g., `"Reluctant Allies"`, `"Hidden Murderer"`)
    - **Type** (`Ally`, `Rival`, `Master/Disciple`, `Bloodline`, `Romantic`, `Hostile`, `Secret`, `Vassal/Faction`, `Custom`) with distinct warm semantic stroke color + dash pattern (`Secret` = dashed!)
    - **Directionality** (`One-Way A → B`, `Reverse B → A`, `Mutual A ↔ B`)
    - **Intensity Slider** (`1–5`, controls subtle line thickness)
    - **Active Arc / Chapter Validity** (start arc/chapter → optional end arc/chapter, so the **Arc Filter** dynamically hides/reveals or transitions edges across story arcs!)
    - **Relationship Change Log by Chapter** (`+ Add Milestone`, e.g., *Ch 1: Strangers → Ch 14: Rivals → Ch 42: Sworn Brothers*) — persisted inside `plot/relationships.json`!
    - **Delete Edge** button (also works with `Delete` / `Backspace` + global structural Undo!)
- **Multi-Select, Snap-to-Grid & Auto-Layout Algorithms:**
  - Box selection (`Shift+Drag`), toggleable dotted snap-to-grid (`16px` / `24px`), **Lock Layout** button.
  - **Auto-Layout Menu:**
    - `Force-Directed` (runs bounded `d3-force` ticks with collision avoidance so nodes never overlap!)
    - `Concentric Circle` (sorts highest-degree protagonist to center or ring)
    - `Hierarchy (Top-Down)` (respects `Master/Disciple` / `Bloodline` / `Vassal` directionality!)
- **Persistence:** Persist exact node `(x, y)` coordinates, locked state, zoom viewport, edges, and change logs directly inside `plot/relationships.json`.
- **High-Res Export:** Export current canvas cleanly as **`.png`** (`2x` DPR) and crisp standalone **`.svg`** directly into `exports/` (using custom pure-SVG serializer + canvas rasterizer so it works offline in Tauri WebView2 without broken CORS taint!).

---

## 3. Genealogical Bloodline & Faction Hierarchy Tree (`src/components/BloodlineTreeView.tsx`)

Add a sleek sub-tab toggle inside `RelationshipsView` (**`Node Web` ↔ `Bloodline & Hierarchy Tree`**):
- Auto-generates clean interactive top-down SVG/React-Flow trees derived from:
  - **Character `parent` fields + `Bloodline` relationship edges** (Noble Clans, Imperial Dynasties, Master→Disciple Lineages!)
  - **Faction `parent` hierarchy** (Empire → Sect → Peak → Courtyard)
  - **Location `parent` hierarchy** (Continent → Kingdom → City → District)
- Clicking any tree node opens its Lore Card preview in the Right Drawer; quick-toggle `+ Add Child / Parent` updates the real `.md` YAML frontmatter on disk!

---

## 4. Acceptance Checklist
- [ ] Zero looped/self-intersecting default wires; dynamic 4-side routing + arrowheads + parallel edge offsets verified visually.
- [ ] `<MiniMap />` visibly renders all colored nodes and viewport rectangle.
- [ ] Entity Palette items are 100% legible in all 8 themes; drag-from-palette drops nodes at exact cursor coordinates.
- [ ] Clicking any wire edits label, type, directionality, intensity, arc range, and chapter change log; persists cleanly in `plot/relationships.json`.
- [ ] Auto-Layout (`Force`, `Circle`, `Hierarchy`), Snap-to-Grid, Undo/Redo, and PNG/SVG export all work cleanly.
- [ ] Bloodline & Hierarchy Tree sub-tab accurately renders live clan/sect/location hierarchies.
- [ ] Vitest tests for `pickBestHandles`, arc filtering, and SVG export serializer + `npm run build` green; commit `feat(v3.1.8-p04): davinci node relationship web and bloodline tree`.