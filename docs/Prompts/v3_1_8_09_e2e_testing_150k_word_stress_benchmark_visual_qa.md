# PHASE 09 — 150k-WORD STRESS BENCHMARK, PLAYWRIGHT E2E & FULL VISUAL QA

> **Primary Focus:** Prove Cinnabar `v3.1.8` actually handles **massive web-serial-scale novels**, has **zero console errors**, **zero dead buttons**, **zero cyan/purple color leaks**, and looks crisp across **all 8+ themes** and window sizes (`1280×720` and `1920×1080`).

---

## 1. Synthetic 150,000-Word Stress Vault Benchmark
- Create **`scripts/benchmark-150k.mjs`** (writes temp vault strictly to **`E:\Tools\cinnabar-bench\`**, cleans up or ignores from git!):
  - Generates **150,000+ words** across 3 Volumes, 60 Chapters, 120 Scenes, 80 Lore Cards (dense `[[WikiLinks]]` + `{@mentions}` + `%% marginalia %%` + `:::secret`), 150 Relationship edges, 2 Maps with 40 pins + 20 layers/shapes, and 60 Timeline events.
  - Measure and record **real timings** in `docs/v318-specs/BENCHMARK_RESULTS.md`:
    - Rust `indexer` full vault scan time (target: **under 250 ms**, ideally under 50 ms on SSD!)
    - Frontend `links.ts` + `analytics.ts` full recompute time
    - CM6 scene switch render time
    - Vault-wide Regex Search & Replace (`Ctrl+Shift+F`) latency
    - **If any bottleneck exceeds budget (>500ms UI hitch):** optimize immediately (memoization, deferred idle compute, virtualized tree rows, or caching) and re-run benchmark!

---

## 2. Automated Playwright E2E Smoke & Interaction Suite
- Check if Playwright is available / install dev dependency + Chromium binary pointing caches to **`E:\Tools\playwright-browsers`** (`$env:PLAYWRIGHT_BROWSERS_PATH="E:\Tools\playwright-browsers"` so `C:` stays clean!).
- Write **`e2e/cinnabar-v318.spec.ts`** testing the live built Vite app (`npm run preview`) with real assertions and **zero uncaught `pageerror` or console errors**:
  1. First-launch Welcome Wizard opens cleanly → click `I'm New — Show Me Around` → verify real demo sandbox loads → verify `DEMO SANDBOX` bar → exit demo → verify **Home Dashboard** opens with zero leftover dummy project!
  2. Create a new project (`Title: "Test Chronicle"`, `Genre: Other -> "Mecha Xianxia"`, `Mode: Both (Hybrid)`) → verify sidebar & TopMenuBar display **`"Test Chronicle"`** (NOT template label!).
  3. Switch through **all 5 Workspaces** (`Drafting`, `Worldbuilding`, `Plotting`, `Editing`, `Overview`) + save a Custom Workspace.
  4. Verify **TopMenuBar** dropdowns open and execute actions cleanly (`File`, `Edit`, `View`, `Workspace`, `Export`, `Window`, `Help`).
  5. Switch through **all 8+ themes** + `Reduced Glass` + `Compact`/`Cozy` density — assert `--color-cinnabar` & `--color-background` mutate properly.
  6. Visit **all 11 Studio Views** (`Manuscript`, `Architecture`, `World Bible`, `Plot Board`, `Spatial Canvas`, `Lore Graph`, `Relationships`, `World Maps`, `Timelines`, `Analytics`, `Export & Git`).
  7. In **Relationships**: verify `<MiniMap />` has SVG/node elements, Entity Palette text contrast is readable, add/click a wire and edit its label/type, switch to **Bloodline Tree** tab.
  8. In **World Maps**: create a layer, toggle eye/lock, place a stamp + text label + pin, trigger Multi-Leg Ruler.
  9. In **Editor**: verify hover popover mounts on `[[WikiLink]]`, toggle `%% marginalia %%`, open `Ctrl+Shift+F` search modal, open `Alt+N` scratchpad, open `Ctrl+P` Command Palette.
  10. In **Export**: trigger Audiobook Script, Fountain, Glossary-enabled `.md`, and `.epub` compile cleanly.
- Capture key visual QA screenshots into `E:\Tools\cinnabar-qa-shots\` (outside git) and fix any obvious overflow/clipping/contrast flaw found!

---

## 3. Strict Hygiene Audits
1. **Color Ban Regex Audit across `src/`:**
   - Scan for `cyan-`, `sky-`, `purple-`, `violet-`, `indigo-`, `fuchsia-`, and raw cyan/purple hex codes (`#00ffff`, `#06b6d4`, `#8b5cf6`, `#a855f7`, `#6366f1`, etc.).
   - Target: **STRICTLY 0 violations**. Fix any leak immediately.
2. **Dead-Button & Stub Audit:**
   - Grep `src/` for `TODO`, `FIXME`, `console.log("not implemented")`, empty `onClick={() => {}}`, or placeholder text.
   - Replace/wire every real stub found.
3. **Read-Only Portfolio Safety Check:**
   - Confirm `E:\Projects(dev)\standalone-portfolio\content\light-novel` has **zero** modified/added/deleted files!
4. **TypeScript Strictness Check:**
   - Ensure `npm run lint` (`oxlint`) and `tsc -b` pass with zero errors.

---

## 4. Acceptance Checklist
- [ ] 150k-word benchmark executed and real timings saved to `docs/v318-specs/BENCHMARK_RESULTS.md`.
- [ ] Playwright E2E passes cleanly across all 11 views, onboarding, workspaces, relationships, maps, editor, exports, and 8+ themes with **0 console errors**.
- [ ] Color ban scan = **0 violations**; zero dead buttons/empty handlers found; `standalone-portfolio` untouched.
- [ ] Commit `test(v3.1.8-p09): 150k benchmark, playwright e2e suite, visual qa fixes`.