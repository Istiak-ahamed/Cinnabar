# Cinnabar Studio — First-Run Onboarding & Interactive Tutorial Spec

> **Feature:** First-Install Welcome Wizard + Guided In-Studio Spotlight Tour + Interactive Cheat Sheet  
> **Target Codebase:** `E:\Projects(dev)\Cinnabar` (Tauri v2 + React 19 + TypeScript 5.8 + Vite 8 + Tailwind CSS v4 + Zustand + CodeMirror 6)  
> **Design Identity:** Obsidian (`#0d0d0f`) & Cinnabar (`#dc4c2e`) across all 4 semantic themes — **zero cyan, zero purple, zero cloud/auth, zero telemetry, zero AI**.

---

## 1. Purpose & UX Philosophy

When a writer installs and launches Cinnabar Studio for the very first time, they should never be dropped cold into a dense 11-view IDE with no explanation—nor trapped inside a slow, condescending SaaS modal flow.

The onboarding experience must accomplish three things in **under 90 seconds**:
1. **Build immediate trust:** Clearly explain that novels are just plain `.md` + `.json` folders on the author's own disk (offline, Git-friendly, no account, no cloud lock-in).
2. **Personalize comfort immediately:** Let the user pick their theme, reading font vibe, and writing style *live* before creating or opening a vault.
3. **Teach by doing:** Drop them directly into the interconnected *Sunken Ink* showcase vault (or their new novel) and walk them through the core writing loop with a sleek, skippable spotlight tour attached to the **real** UI controls.

### Non-Negotiable UX Rules
- **Always skippable in 1 click:** A calm `Skip tour` button and `Escape` key exit immediately at every step.
- **Never blocks power users:** Existing vault users or authors who reopen the app go straight into their active manuscript with zero popups.
- **Always replayable:** Available anytime via the sidebar **Help (`?`)** icon or Command Palette (`Ctrl+P` → `"Replay Tutorial / Welcome Guide"`).
- **Zero fluff / zero walls of text:** Maximum 2–3 short sentences per step, warm editorial voice tailored to novelists and worldbuilders.
- **Honors accessibility & system preferences:** Full keyboard navigation, `prefers-reduced-motion`, `prefers-reduced-transparency`, and `.reduced-glass` compatibility.

---

## 2. Two-Stage Onboarding Architecture

The first-run experience is split into **Part A (Welcome & Setup Wizard)** and **Part B (Interactive In-Studio Spotlight Tour)**, followed by a lightweight **Contextual Quick-Help Sheet** accessible anytime.

```text
First Launch Detected (no onboarding flag in app prefs)
   │
   ▼
[Part A: Full-Screen Welcome & Setup Wizard — 4 fast steps]
   ├── Step 1: Welcome & The Local-First Promise
   ├── Step 2: Live Theme, Typography & Glass Setup
   ├── Step 3: Pick Your Writing Focus (highlights relevant views; hides nothing)
   └── Step 4: Choose Starting Vault
         ├── Option A: Explore "Sunken Ink" Showcase Vault  ──► Launches Part B Tour automatically
         ├── Option B: Create a New Blank Novel             ──► Opens creation form, optional tour toggle
         └── Option C: Open Existing Novel Folder           ──► Opens native Tauri dialog, skips tour (or optional)
   │
   ▼
[Part B: In-Studio Interactive Spotlight Tour — 8 targeted steps]
   └── Highlights real DOM elements via data-tour="..." selectors
   └── Progress pips + Back / Skip / Next + mini interactive "Try It" hints
   └── Marks onboardingCompleted = true on finish or skip
   │
   ▼
[Ongoing: Help Button (?) & Command Palette]
   ├── "Replay Spotlight Tour"
   ├── "Reopen Welcome Wizard"
   ├── "Keyboard Shortcuts & Markdown Syntax" modal
   └── "What's New in This Version" changelog drawer (post-update only)
```

---

## 3. Trigger & Persistence Logic

### Where to Store App-Level Onboarding State
Store onboarding preferences at the **app level** (NOT inside an individual novel folder, so opening a second novel never forces the tutorial again):
- **Desktop (Tauri v2):** Persist to the app config directory via a small hardened config helper or Tauri `localStorage` key `cinnabar:onboarding:v1` (recommended: sync both so browser preview `npm run dev` behaves identically).
- **Schema (`OnboardingState`):**
```ts
export interface OnboardingState {
  completed: boolean;
  skipped: boolean;
  completedAt: string | null;       // ISO timestamp
  lastSeenVersion: string;          // e.g., "1.1.0"
  selectedWorkflow: 'all' | 'novelist' | 'planner' | 'worldbuilder';
  tourPending: boolean;             // True if user chose Showcase Vault / opted into Part B
  dismissedTips: string[];          // Inline contextual coachmark IDs dismissed by user
  reducedMotionOverride?: boolean;
}
```

### Trigger Conditions
| Condition | Behavior |
|---|---|
| First launch (`localStorage` key absent & no last-opened vault) | Launch **Part A: Welcome Wizard** immediately on full screen. |
| User clicks **"Explore Sunken Ink"** in Step 4 | Seed/open *Sunken Ink*, set `tourPending = true`, launch **Part B: Spotlight Tour** after UI renders (~250ms settle). |
| User finishes or clicks **Skip** | Set `completed = true`, `tourPending = false`, persist timestamp. |
| User upgrades from v1.0 → v1.1 (key exists, `lastSeenVersion` differs) | Do **NOT** re-run the full wizard; show a subtle, dismissible bottom-right **"What's New"** cinnabar toast/modal instead. |
| User triggers `Ctrl+P` → `"Replay Tutorial"` | Open Part B directly (or offer toggle to restart Part A). |

---

## 4. Part A: Full-Screen Welcome & Setup Wizard (4 Steps)

**Visual Shell:**
- Centered calm editorial card (`max-w-3xl`, crisp `1px` `--color-border` frame, subtle vermilion cinnabar seal emblem SVG at top, step indicator pips along bottom).
- Background uses live `--color-background` with subtle warm ambient vignette (zero cyan, zero purple, zero flashy particle clutter).
- When `.reduced-glass` or `prefers-reduced-transparency` is active, surfaces are 100% solid.

### Step 1 — Welcome & The Local-First Promise
- **Eyebrow:** `CINNABAR STUDIO`
- **Headline:** *Your world belongs on your disk.*
- **Body:** Cinnabar is a quiet, offline-first writing studio for long-form novelists, serial authors, and worldbuilders. No accounts. No cloud lock-in. No AI rewriting your prose.
- **3 Compact Visual Feature Pills:**
  - `Plain Markdown` — Human-readable `.md` + `.json` folders you own forever (and can sync with Git).
  - `11 Connected Views` — Manuscript, World Bible, Plot Board, Graph, Maps, Timelines, Canvas & Exports.
  - `Built for Long Books` — Instant autosave, snapshots, backlinks, and zero-lag switching.
- **Actions:** `Skip setup` (secondary text button, opens *Sunken Ink* quietly) | `Get Started →` (primary `--color-cinnabar` button).

### Step 2 — Choose Your Writing Atmosphere (Live Preview!)
- **Headline:** *Set the paper and ink.*
- **Body:** Every theme updates live right now. You can switch anytime from the sidebar header.
- **Controls (interactive & live-applying via `src/lib/theme.ts`):**
  - **4 Theme Swatch Cards:** `Obsidian Dark`, `Cinnabar Light`, `Editorial Sepia`, `High Contrast` — each displays a mini 3-line prose preview card using the real token palette.
  - **Font Pairing Picker:** `Editorial Serif` (Literata/Georgia fallback), `Clean Sans` (Inter/system-ui), `Typewriter Mono` (JetBrains Mono fallback).
  - **Toggle:** `Reduced Glass (Solid Surfaces)` — wired directly to the existing reduced glass state.
- **Actions:** `← Back` | `Continue →`.

### Step 3 — How Do You Prefer to Build Stories?
- **Headline:** *Tailor your starting focus.*
- **Body:** Every tool stays unlocked—this just highlights the shortcuts and default tabs that match your rhythm.
- **4 Selectable Cards:**
  1. **Balanced Studio (Default)** — All 11 views surfaced evenly. Great if you want to explore everything.
  2. **Pure Novelist / Pantser** — Puts the Manuscript Editor, Focus Mode, Sprint Timer, and Snapshots front and center.
  3. **Architect / Outliner** — Highlights Story Architecture, Plot Board (Kanban + Story Grid), Timeline, and Spatial Canvas.
  4. **Worldbuilder (Fantasy / Xianxia)** — Prioritizes the 10-module World Bible, Lore Graph, Relationship Web, and Interactive Maps.
- **Actions:** `← Back` | `Continue →`.

### Step 4 — Start Writing or Explore
- **Headline:** *Open a story world.*
- **Body:** New here? Start with **Sunken Ink**—a pre-linked Xianxia demo vault with chapters, lore cards, a world map, timeline, and relationship web you can freely poke around in.
- **3 Large Choice Cards:**
  1. **Explore "Sunken Ink" Showcase *(Recommended)*** — Loads the complete sample vault and runs a 60-second interactive tour. *(Badge: `Best for First Launch`)*
  2. **Create a New Novel** — Inline mini-form (Title, Author, Optional Genre preset: *General Fiction*, *Epic Fantasy*, *Xianxia / Progression*, *Sci-Fi*, *Mystery*), then native folder picker via `TauriStorage` (`dialog:allow-open`). Checkbox: `Show quick in-studio tour after creation` (unchecked or checked as preferred).
  3. **Open Existing Folder** — Opens any existing Cinnabar vault folder on disk.
- **Actions:** `← Back` | Primary action adapts to selected card (`Launch Showcase & Tour →` / `Create Novel →` / `Choose Folder →`).

---

## 5. Part B: Interactive In-Studio Spotlight Tour (8 Steps)

**Visual Mechanics:**
- Semi-transparent dark scrim (`rgba(0,0,0,0.62)`) with a crisp rounded cutout highlighting the target element matching `data-tour="<id>"` (using SVG mask or CSS `box-shadow` spotlight cutout).
- If `.reduced-glass` is enabled, the tour popover uses solid `--color-surface` + `1px solid --color-cinnabar`.
- Smart viewport placement (`top` / `right` / `bottom` / `left`) so the card never clips off-screen at `1280×720` or smaller.
- **Keyboard Controls:** `→` / `Enter` = Next, `←` = Back, `Escape` = Skip Tour.
- **Optional Pre-Step Hook:** Each step can automatically switch the active Studio View or open a specific right-drawer tab so the highlighted element is guaranteed visible!

### Exact 8 Tour Steps

| # | `data-tour` Target | Pre-Step Action | Title | Copy (Short & Actionable) | Interactive "Try It" Tip |
|---|---|---|---|---|---|
| 1 | `sidebar-manuscript` | Ensure sidebar expanded, Manuscript view active | **1. Your Novel Folder, Visualized** | Volumes, Chapters, and Scenes live in a plain folder on disk. Drag to reorder anytime; status dots track *Outline → Draft → Revision → Polished*. | *Click any scene to jump right into its prose.* |
| 2 | `editor-main` | Open `sc-01-rain-on-jade.md` in Live Preview | **2. Live-Preview Writing Studio** | Write in clean Markdown without visual clutter. Type `[[` or `@` to fuzzy-link characters and places—or wrap spoilers in `:::secret ... :::`. | *Try typing `[[` in the editor or toggle `Live / Source / Reader` above.* |
| 3 | `editor-toolbar-focus` | Keep editor active | **3. Distraction-Free Flow** | Press **`F11`** to collapse sidebars into a calm Focus Mode, enable **Typewriter Scrolling**, or start the **25-minute Sprint Timer**. | *Your edits autosave atomically every 650ms—no more lost chapters.* |
| 4 | `right-drawer` | Open Right Drawer → **Links** tab | **4. Your Story's Second Brain** | The Right Drawer adapts as you write: inspect **Scene craft goals**, preview **Lore Cards**, catch **Unlinked Mentions** in 1 click, and restore **Snapshots**. | *Click **Link** beside any unlinked mention to auto-wrap it in `[[...]]`.* |
| 5 | `nav-world-bible` | Switch briefly to `WorldBibleView` (or highlight nav item) | **5. 10-Module World Bible** | Characters, Sects, Magic/Cultivation Realms, Artifacts, Species, Cultures, and Glossaries—switch between **Studio Edit** and clean **Wiki Reader** mode. | *Every card supports custom panels, portraits, infoboxes, and author-only secrets.* |
| 6 | `nav-visual-views` | Highlight Plot Board / Graph / Maps / Timeline / Canvas nav group | **6. Plot Boards, Maps, Timelines & Graph** | Plan visually with drag-and-drop **Kanban**, **Story Grids**, an infinite **Spatial Canvas**, pin-drop **World Maps** with a travel-time ruler, **Custom Calendars**, and a live **Lore Graph**. | *Everything reads from the same vault—update a scene once, every view updates.* |
| 7 | `command-palette-trigger` | Keep header visible | **7. One Shortcut Rules Everything** | Press **`Ctrl+P`** (or **`Ctrl+K`**) to jump to any chapter, create a card, switch themes, toggle Focus Mode, or export your book—without touching the mouse. | *Try **`Ctrl+P`** right now or press **`Ctrl+O`** to quick-switch files.* |
| 8 | `nav-export` | Highlight Export nav item | **8. Export Anywhere, Own Everything** | Compile your manuscript to **`.md`**, **`.docx`**, **`.epub` 3.0**, **Print HTML/PDF**, or a searchable **Offline Lore Wiki** with secrets automatically stripped—plus optional local Git backups. | *Click **Finish Tour** to start writing in *Sunken Ink* (or reopen Help anytime from `?`).* |

---

## 6. Post-Tour Help & Contextual Micro-Tips

### Persistent Help Menu (`?` Icon in Sidebar Footer)
A clean popover containing:
1. **Replay Spotlight Tour** (runs Part B anytime)
2. **Open Welcome Wizard** (runs Part A to re-pick theme/workflow or create a new vault)
3. **Keyboard Shortcuts & Markdown Guide** (clean modal cheat sheet covering `[[WikiLinks]]`, `{@mentions}`, `:::secret`, `> [!note]`, `Ctrl+P`, `Ctrl+O`, `Ctrl+S`, `Ctrl+Shift+L`, `F11`)
4. **Vault Folder Structure Guide** (visual mini tree explaining `manuscript/`, `bible/`, `plot/`, `maps/`, `canvases/`, `snapshots/`, `exports/`)
5. **What's New** (changelog drawer)

### Subtle One-Time Inline Coachmarks (Non-Blocking!)
First time a user clicks into an advanced view (`MapsView`, `TimelineView`, `SpatialCanvasView`, `PlotBoardView`), show a slim, dismissible top tip strip (`1 line max` + `Got it` button, persisted in `dismissedTips`):
- **Maps:** *"Click **Add Pin** to drop cities or sects, link them to Lore Cards, or toggle the **Ruler** to calculate travel days."*
- **Timeline:** *"Define custom months in **Calendar**, then add a character's `birth_tick` to see their exact age at every event."*
- **Spatial Canvas:** *"Drag scenes or lore cards onto the board, double-click anywhere for a sticky note, and connect arcs with labeled arrows."*
- **Plot Board:** *"Switch between **Kanban** and **Story Grid**—or apply a Beat Sheet preset like **Xianxia Arc** or **Save the Cat**."*

---

## 7. Technical Implementation Plan (Exact File Structure)

Create a focused `src/components/onboarding/` module without bloating existing components:

```text
src/components/onboarding/
├── types.ts                  # OnboardingState, TourStep, WorkflowPreset interfaces
├── useOnboarding.ts          # Persistence (localStorage + safe migration), keyboard shortcuts, actions
├── tourSteps.ts              # All 8 Part B spotlight steps + inline coachmark definitions
├── WelcomeWizard.tsx         # Part A full-screen 4-step setup wizard (live theme preview)
├── SpotlightTour.tsx         # Part B SVG-mask cutout overlay, smart popover positioning, focus trap
├── HelpShortcutsModal.tsx    # Persistent ? modal: shortcuts, syntax cheat sheet, vault folder map
└── CoachmarkBanner.tsx       # Dismissible 1-line inline tip banner for advanced views
```

### Minimal Edits to Existing Files
1. **`src/App.tsx`**
   - Mount `<WelcomeWizard />`, `<SpotlightTour />`, and `<HelpShortcutsModal />` at the root level.
   - Trigger `WelcomeWizard` automatically when `!onboarding.completed && !onboarding.skipped`.
2. **`src/components/SidebarTree.tsx`**
   - Add `data-tour="sidebar-manuscript"`, `data-tour="nav-world-bible"`, `data-tour="nav-visual-views"`, `data-tour="nav-export"`, and a subtle `?` Help button in the sidebar footer.
   - Optionally highlight (never hide!) the recommended nav group matching `selectedWorkflow` with a tiny subtle cinnabar dot indicator on first week or until changed.
3. **`src/components/CodeEditorPane.tsx`**
   - Add `data-tour="editor-main"` and `data-tour="editor-toolbar-focus"`.
4. **`src/components/RightDrawer.tsx`**
   - Add `data-tour="right-drawer"`.
5. **`src/components/CommandPalette.tsx`**
   - Add 3 new commands: `"Replay Interactive Tutorial"`, `"Open Welcome Setup Wizard"`, `"Keyboard Shortcuts & Syntax Guide"`.
   - Add `data-tour="command-palette-trigger"` on the header search/palette trigger button.
6. **`src/views/{MapsView,TimelineView,SpatialCanvasView,PlotBoardView}.tsx`**
   - Render `<CoachmarkBanner tipId="..." message="..." />` at the top of each view.

---

## 8. Edge Cases, Accessibility & Polish Checklist

- **Target element temporarily hidden/missing:** If a `data-tour` element isn't mounted (e.g., narrow viewport or collapsed drawer), `SpotlightTour` must gracefully auto-expand the drawer/sidebar or fall back to a centered popover—never crash or point at `(0, 0)`.
- **Window resize while touring:** Recompute spotlight cutout rect using `ResizeObserver` + `window.addEventListener('resize', ...)` + `scrollIntoView({ block: 'nearest' })`.
- **Keyboard focus & screen readers:**
  - `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`.
  - Trap `Tab` focus inside the active wizard/popover.
  - Announce step changes cleanly (`"Step 3 of 8: Distraction-Free Flow"`).
- **Reduced motion:** Respect `@media (prefers-reduced-motion: reduce)`—disable animated ring pulses and switch smoothly without sliding transitions.
- **No accidental overwrites:** Opening *Sunken Ink* from Step 4 must **never** wipe an existing custom user vault already stored on disk or in `IndexedDB`.
- **Zero visual regressions across all 4 themes:** Verify crisp legibility of Welcome Wizard, Spotlight popover, scrim contrast, and buttons in `Obsidian Dark`, `Cinnabar Light`, `Editorial Sepia`, `High Contrast`, and `.reduced-glass`.

---

## 9. Verification & Acceptance Gates

- [ ] Fresh install / cleared `localStorage` automatically opens **Part A: Welcome Wizard** on first launch.
- [ ] Theme, font, and Reduced Glass toggles in Step 2 mutate the live UI immediately and persist after reload.
- [ ] Choosing **"Explore Sunken Ink"** opens the showcase vault and smoothly launches **Part B: 8-Step Spotlight Tour**.
- [ ] All 8 spotlight cutouts align accurately at both `1280×720` and `1920×1080` without clipping popovers.
- [ ] `Escape` and `Skip tour` exit immediately, persist `completed = true`, and never re-appear on next launch.
- [ ] Replaying via `?` Help or `Ctrl+P` works cleanly without resetting user settings or vault files.
- [ ] Dismissing a `CoachmarkBanner` persists across reloads.
- [ ] Regex scan confirms **0** cyan/sky/purple/violet/indigo/fuchsia utility classes introduced.
- [ ] Unit tests (`vitest`) cover `useOnboarding` state transitions, version migration, and `tourSteps` integrity.
- [ ] `npm run build` passes with zero TypeScript errors.

---

## 10. Ready-to-Use Agent Dispatch Snippet

When uploading both `cinnabar-v2-upgrade-roadmap.md` and `cinnabar-first-run-tutorial-spec.md` into your coding agent (Agy / OpenCode), you can include this short directive:

> *"Implement the full **First-Run Onboarding & Interactive Tutorial** specified in `cinnabar-first-run-tutorial-spec.md` alongside the selected priority items from `cinnabar-v2-upgrade-roadmap.md`. Follow the exact `src/components/onboarding/` file plan, keep Obsidian `#0d0d0f` & Cinnabar `#dc4c2e` tokens (zero cyan/purple, zero cloud/auth/AI), add `vitest` tests for onboarding state persistence, and verify `npm run build` + `cargo test` stay green."*