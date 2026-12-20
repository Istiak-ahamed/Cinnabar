# PHASE 06 — EDITOR CRAFT, SPELLCHECK, MARGINALIA, GRAVEYARD & WEB SERIAL WORKFLOW

> **Primary Focus:** Elevate `CodeEditorPane.tsx` into a **master-class writer's instrument** by shipping every high-impact writing craft item deferred from v2.0 and v3.0: inline hover preview popovers, offline spellcheck + fantasy `dictionary.txt`, smart typography, inline `%% marginalia %%`, character dialogue highlighting, live side-by-side outline panel, Cut-Scene Graveyard, Author's Note blocks, Episode Buffer tracker, Dual-Draft scroll sync, and an offline ambient sound mixer.

---

## 1. Inline CodeMirror 6 Hover Preview Popovers (`src/components/editor/hoverPreview.ts`)
- Hovering any `[[WikiLink]]`, `[[Target|Alias]]`, or `{@bible/...}` token in **Live Preview** or **Reader Mode** for `250ms` displays a crisp floating Lore Card popover anchored near the token (viewport-clamped so it never clips):
  - Miniature portrait / monogram, Entity Name, Category badge, Role/Realm Infobox (top 4 fields), first 2 lines of summary prose, and Author Secret indicator badge (redacted if hidden).
  - Clicking **`Open Card`** jumps straight to the Lore Card in the Right Drawer (`Ctrl+Click` opens in split tab).
  - Also supports **Unlinked Word Quick-Create**: select any phrase + `Ctrl+Shift+L` creates a Lore Card from template and wraps the text in `[[...]]`.

---

## 2. Zero-AI Local Spellcheck & Custom Fantasy Dictionary
- Enable native browser/WebView2 spellcheck on prose inside CM6 while adding a **Project-Specific Whitelist (`dictionary.txt` inside vault root or `.cinnabar/dictionary.txt`)** + lightweight custom misspelled/fantasy highlighter plugin (`src/components/editor/dictionaryPlugin.ts`):
  - Right-click (or `Ctrl+.`) on any unknown cultivation term/character name: **`Add to Project Dictionary`** (persists 1 word per line in `dictionary.txt`, auto-whitelists all Lore Card `name` and `aliases`!).
  - Toggle button in editor toolbar / `Edit` menu to enable/disable spellcheck underlines cleanly.

---

## 3. Inline Comments / Marginalia (`%% note %%`) & Dialogue Voice Highlighting
- **Marginalia (`%% editorial note %%`):**
  - Renders inline in Live Preview as a subtle **warm-amber bookmark pill/highlight** (never printed or exported in `.md`/`.docx`/`.epub`/Royal Road!).
  - Right Drawer gets a collapsible **Marginalia / Inline TODOs** list showing every `%% ... %%` note in the active scene (click to jump to exact line, check off/delete note cleanly).
- **Character Voice / Dialogue Highlighting (Toggle):**
  - Subtle toolbar toggle detecting quoted dialogue (`"..."` / `“...”`), computing speaker attribution heuristically from nearby character names/aliases (zero AI!), tinting each major character's dialogue slightly with warm distinct borders/underlines (amber, jade, crimson, ochre, slate — no cyan/purple!) and showing a quick `"Speaking share"` breakdown pill.
- **Echo-Word & Filter-Word Live Highlights (Toggle in Editing Workspace):**
  - Toggle subtle dotted underline under repeated echo words (3+ occurrences inside the same paragraph) and classic filter words (*saw, heard, felt, noticed, wondered, seemed, realized*).

---

## 4. Live Side-by-Side Outline Panel, Cut-Scene Graveyard & Dual-Draft Scroll Sync
- **Side-by-Side Beat/Outline Pinned Strip:**
  - Quick toolbar button inside Editor pins the active chapter's **Beat Sheet / Scene Goals / Hooks** in a slim collapsible sub-column right next to your prose so you draft without switching tabs!
- **Cut-Scene Graveyard / Archive Bin (`manuscript/_archive/`):**
  - Moving/cutting a scene sends it to **`_archive/`** with timestamp & original chapter metadata instead of permanent deletion (add an **Archive / Graveyard** collapsible section at the bottom of `SidebarTree`).
  - Actions: **`Restore to Chapter`**, **`Preview`**, **`Empty Permanently`** (with confirmation).
- **Dual-Draft / Dual-Language Synchronized Scroll Compare:**
  - In split-pane mode, add a crisp **`Link Scroll`** toggle lock icon between Pane A and Pane B that keeps relative scroll ratio synced cleanly — ideal for comparing Draft 1 vs. Draft 2 or English vs. translation!

---

## 5. Web Serial Power Tools (Episode Buffer + Author's Notes + Audiobook Timing)
- **Top & Bottom Author's Note Blocks:**
  - Per-chapter/episode collapsible `Author Note (Top)` and `Author Note (Bottom)` fields stored in frontmatter/chapter JSON. Automatically injected into **Royal Road / Web Serial HTML exports** and excluded from **Book/Audiobook manuscripts**.
- **Episode Buffer Tracker Widget:**
  - Visible in `chapter` and `both` project modes inside Sidebar & Analytics: configure publishing cadence (e.g., *3 chapters/week on Mon/Wed/Fri*), then Cinnabar calculates live **`Buffered Chapters`** + **`Days Ahead of Schedule`** (e.g., *"9 buffered chapters — 3.0 weeks ahead"*), plus color-coded schedule calendar strip!
- **Audiobook & Donghua Screen-Time Estimator:**
  - Make narrator WPM configurable in Project Settings (default `150 WPM` audiobook, `~1,800 words = ~10 min episode` donghua heuristic), shown subtly in editor footer and Analytics KPIs.

---

## 6. Smart Typography, Scene Breaks & Offline Ambient Soundscape
- **Smart Typography Toggle** (live or run-on-chapter): auto-pair quotes/parens, convert `"..."` → curly quotes `“...”`, `--` → `—`, `...` → `…`.
- **One-Click Ornamental Scene Break Inserter:** toolbar menu inserting `***`, `— ✦ —`, `❖`, or clean inline cinnabar seal divider rendered richly in Live Preview & exports.
- **Offline Focus Mode Ambient Sound Mixer (`src/lib/v318/ambientAudio.ts`):**
  - **100% offline & zero external downloads** — synthesize soothing, gentle procedural soundscapes cleanly with the browser **Web Audio API** (pink/brown-noise filtered **Gentle Rain**, **Mountain Wind**, **Warm Hearth Fire**, **Soft Brush / Paper Scratch**, and optional **Subtle Tibetan/Temple Bell** sprint timer chime!), each with its own smooth volume slider, Master Mute, and persistence.

---

## 7. Acceptance Checklist
- [ ] Hovering `[[WikiLink]]` or `{@mention}` opens a crisp live Lore Card popover without leaving the editor.
- [ ] `dictionary.txt` whitelists lore names/aliases + adds custom terms via right-click/shortcut.
- [ ] `%% marginalia %%` renders inline as a non-printing pill, lists in Right Drawer, and is stripped from ALL exports.
- [ ] Dialogue highlighting toggle, echo/filter live highlight toggle, side-by-side Outline pin, and Link Scroll sync all work cleanly.
- [ ] Cut-Scene Graveyard archives/restores scenes safely on disk.
- [ ] Top/Bottom Author Notes + Episode Buffer Tracker + configurable Audiobook/Donghua timing work cleanly in `chapter` and `both` modes.
- [ ] Offline Web Audio ambient mixer produces soft rain/wind/hearth/brush loops with zero network requests and zero errors.
- [ ] Unit tests + `npm run build` green; commit `feat(v3.1.8-p06): editor hover popovers, spellcheck, marginalia, graveyard, serial flow, ambient mixer`.