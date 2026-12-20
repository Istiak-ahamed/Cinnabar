# PHASE 12 — THEMED MODAL KIT, `color-scheme` / CONTRAST AUDIT & FINAL **`v3.2.1`** RELEASE

> **Primary Focus:** Build the reusable themed **In-App Modal & Toast Kit** that eliminates every `tauri.localhost says` popup permanently, verify `v3.2.1` visual polish across all themes, re-run **targeted Playwright regression tests** for every bug found in the video, **bump version cleanly to `3.2.1`**, compile Windows x64 release artifacts (`.exe`, `.msi`, NSIS, portable `.zip`), tag **`v3.2.1`**, and publish **`docs/CINNABAR_V321_RELEASE_REPORT.md`**.

---

## 1. Reusable Themed In-App Dialog & Toast Kit (`src/components/ui/`)

Create a tiny, accessible, zero-dependency modal system strictly using Cinnabar CSS semantic tokens (`--color-background`, `--color-surface`, `--color-surface-hover`, `--color-border`, `--color-cinnabar`, `--color-ink`, `--color-ink-muted` — zero cyan/purple!):

1. **`StudioModal.tsx`:**
   - Accessible overlay (`role="dialog"`, `aria-modal="true"`, `Escape` closes, click-backdrop closes unless `preventBackdropClose`, focus trap, subtle fade honoring `prefers-reduced-motion`, solid surface under `.reduced-glass`).
2. **`useStudioDialog.tsx` (Context/Hook replacing native browser dialogs):**
   - `dialog.prompt({ title, label, placeholder, defaultValue, confirmText, fields? })` -> Promise resolving form values or `null`.
   - `dialog.confirm({ title, message, confirmText, destructive? })` -> Promise resolving `boolean`.
   - `dialog.notify({ title, message, tone: 'info' | 'success' | 'warning' | 'error' })` -> non-blocking bottom-right toast stack with optional action button (e.g., **`Undo`**, **`Open Exports Folder`**, **`View Snapshot`**!).
3. **Domain-Specific Creation Modals (Built on `StudioModal`):**
   - **`DropPinModal`:** Label, Pin Category (`Sect Stronghold`, `Crossing / Town`, `Restricted Site`, `Ruin`, `Port`, `Custom`), optional Linked Lore Card, optional `spoilerChapter`.
   - **`AddBeatModal`:** Title, Column (`Planned / Ideas`, `Drafting`, `Completed`), optional Linked Scene, Narrative Strand, Promise/Progress/Payoff.
   - **`NewLoreCardModal`:** Name, Entity Module (`Character`..`Event`), Role, Template (`Blank`, `Cultivator`, `Spirit Beast`, `Technique`, `Alchemy Pill`, `Sect / Empire`).
   - **`NewStickyNoteModal`:** Auto-growing text, Color swatch (`Obsidian`, `Amber`, `Jade`, `Crimson`, `Gold`), optional Link to Scene/Card.
   - **`ApplyTemplateModal`:** Choose **`Append to existing beats`** vs **`Replace board`** with clear warning!
   - **Never allow any raw `window.prompt`, `window.confirm`, or `window.alert` back into the codebase.**

---

## 2. Theme Contrast & Native Browser Control Sync

- Update `src/lib/theme.ts`:
  - Each `ThemeConfig` MUST include: `id`, `label`, `description` *(unique editorial 1-line description!)*, `scheme: 'dark' | 'light'`, and `tokens`.
  - Set `document.documentElement.style.colorScheme = config.scheme` (and `data-theme-scheme={config.scheme}`) whenever a theme applies so native `<input type="date">` icons (fixing `Analytics` `00:58`), `<select>` popups, and scrollbars ALWAYS match dark or light themes seamlessly!
- Audit & strengthen semantic tokens on **light/paper themes** (`Cinnabar Light`, `Editorial Sepia`, `Rice Paper`):
  - Ensure active nav backgrounds use high-contrast tint + crisp ink (`>= 4.5:1` contrast ratio).
  - Ensure `--color-border` is visibly distinct against `--color-background` and `--color-surface` (no invisible beige-on-beige buttons or cards!).
  - Ensure disabled states stay clearly legible.
- Wire full tabbed **Settings** inside `HomeDashboard -> Themes & Settings` (also reachable via `Edit -> Preferences`):
  1. `Themes & Glass` (8+ rich swatches + unique descriptions + Reduced Glass + UI Density `Cozy / Compact`)
  2. `Startup & General` (**Default: Always Open Home Dashboard**, Auto-Reopen Last Project toggle, Default Project Mode, Default Narrator WPM)
  3. `Fonts & Typography` (UI / Editor / Mono pickers, font size, line height, measure, local `.ttf/.woff2` import)
  4. `Editor & Craft` (Smart Typography, Spellcheck toggle, Ambient Audio defaults, Snapshot frequency)
  5. `Backups & Safety` (Automated daily `.zip` destination, retention count, Crash-Recovery toggle)
  6. `Shortcuts & Macros` (Interactive keybinding remapper + conflict warnings + Command Macros)

---

## 3. Targeted Playwright Regression Suite for Video Bugs

Extend `e2e/cinnabar-v318.spec.ts` (or create `e2e/cinnabar-v321-video-fixes.spec.ts`) asserting every video-spotted flaw is permanently fixed:
1. Reloading app with a previously opened project **ALWAYS lands on `HomeDashboard` first** (when `startupBehavior === 'home'`, the default!).
2. On `HomeDashboard`: TopMenuBar shows `Cinnabar Studio — Home` (NOT `"Web Serial / Light Novel"`), workspace pills hidden/disabled.
3. Templates screen: verify `"Audiobook / Script"` does **NOT** contain `"Sci-Fi / Space Opera"`.
4. Recent Projects card: verify real title (`"Sunken Ink"` or created novel name) renders instead of cryptic `"LN"` or template label.
5. `Themes & Settings`: verify all 8+ theme cards have **unique descriptions**, switch to `Editorial Sepia` and assert `color-scheme === 'light'` and computed button border/active-nav contrast is legible; switch back to `Obsidian Dark` and assert `color-scheme === 'dark'`.
6. Intercept `page.on('dialog', ...)` and **fail the test immediately** if ANY native `alert`/`confirm`/`prompt` ever triggers while dropping a Map Pin, adding a Plot Beat, adding a Spatial Canvas Sticky Note, or creating a Lore Character!
7. Switch Map grid to **`Hex Tactical`** and verify valid closed `<path>` SVG pattern geometry renders without errors.
8. Verify **all 5 Workspace pills** (`Drafting`, `Worldbuilding`, `Plotting`, `Editing`, `Overview`) appear in `TopMenuBar` when a project is open.
9. Verify `Story Architecture` shows actual novel `title` (not `"Web Serial / Light Novel"`).
10. Verify `Analytics` scroll resets to top on view switch, `History` Save handles empty label gracefully, and `Spatial Canvas` sticky note spawns >= `180px` wide with autosave!

---

## 4. Final Version Bump to **`3.2.1`** & Windows x64 Production Build

Override any earlier `3.1.8` version numbers cleanly to **`3.2.1`**:
1. `package.json` → `"version": "3.2.1"`
2. `src-tauri/tauri.conf.json` → `"version": "3.2.1"`, verify `productName: "Cinnabar Studio"`, `maximized: true`, `decorations: false`
3. `src-tauri/Cargo.toml` → `version = "3.2.1"`
4. `APP_VERSION` constant in `src/lib/` → `"3.2.1"` (plus concise `"What's New in v3.2.1"` changelog notes!)
5. Run full final gate suite (all must exit `0`):
   - `cargo test` *(with `vcvars64.bat`, `RUSTUP_HOME=E:\Tools\rustup`, `CARGO_HOME=E:\Tools\cargo`)*
   - `npx vitest run`
   - `npm run lint`
   - `npm run build`
   - `npx playwright test` *(including `v321-video-fixes`)*
   - Color ban regex scan = **0** cyan/sky/purple/violet/indigo/fuchsia violations
   - Native dialog grep (`window.prompt|prompt\(|window.confirm|window.alert`) = **0** violations
   - `E:\Projects(dev)\standalone-portfolio\content\light-novel` confirmed **100% untouched**
6. Package release artifacts:
   - `npm run tauri build` → confirm exact paths & byte sizes for:
     - `src-tauri\target\release\cinnabar.exe`
     - `src-tauri\target\release\bundle\msi\Cinnabar Studio_3.2.1_x64_en-US.msi`
     - `src-tauri\target\release\bundle\nsis\Cinnabar Studio_3.2.1_x64-setup.exe`
   - Create **`src-tauri\target\release\bundle\Cinnabar-Studio-3.2.1-portable-win-x64.zip`** (`cinnabar.exe` + concise `README.txt`).
7. Perform cold-start smoke test on `cinnabar.exe` (confirm window launches maximized on Home Dashboard cleanly without crashing).
8. Write honest final release report **`docs/CINNABAR_V321_RELEASE_REPORT.md`** summarizing:
   - OpenRouter vs. Agy (`Gemini Helium`) execution breakdown & any failover timestamp
   - Complete table confirming every single video bug (`00:00`–`02:43`) fixed
   - Release artifacts & byte sizes + 1-line PowerShell launch command
   - Real test counts, benchmark numbers, and explicit note of anything deferred
9. Commit (`release: Cinnabar Studio v3.2.1`), create annotated tag `git tag -a v3.2.1 -m "Cinnabar Studio v3.2.1"`, and push `git push origin master --tags`. Confirm `git status -sb` is completely clean.