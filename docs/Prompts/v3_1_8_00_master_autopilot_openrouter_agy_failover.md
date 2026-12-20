# CINNABAR STUDIO v3.1.8 — MASTER AUTOPILOT ORCHESTRATOR

> **Mode:** `AUTONOMOUS OVERNIGHT EXECUTION` — Do **NOT** stop to ask routine questions while the user is asleep. Resolve engineering decisions deterministically from this spec pack, verify every gate, commit after every phase, and ship **`v3.1.8`**.  
> **Primary Supervisor & Failover Worker:** **Agy** (`Gemini Helium`)  
> **Primary Delegated Worker:** **OpenRouter** (via `opencode-cli.exe` configured with the user's OpenRouter provider/model)  
> **Automatic Failover Rule:** If OpenRouter hits credit exhaustion (`402`), quota limits, persistent `429` rate limits, repeated timeouts, or truncated outputs, **Agy immediately takes over executing the remaining tasks directly** until `v3.1.8` is 100% built, verified, packaged, and pushed.  
> **Target Repository:** `E:\Projects(dev)\Cinnabar` (`https://github.com/Istiak-ahamed/Cinnabar`)  
> **Starting Baseline:** `v3.0.0` (verified in `CINNABAR_V3_RELEASE_REPORT.md` — 17/17 Vitest, 4/4 Rust tests, 0 color violations, `cinnabar.exe` builds).  
> **Target Release:** **`v3.1.8`** (production-grade polish replacing every thin v3.0 MVP stub with deep, flagship-quality implementations).

---

## 1. HOW TO READ THIS SPEC PACK (ANTI-HALLUCINATION PROTOCOL)

Save all 11 files in `E:\Projects(dev)\Cinnabar\docs\v318-specs\`:
- `v318-00-MASTER-AUTOPILOT.md` *(this file — read once at start + check state)*
- `v318-01-screenshot-fixes-and-stability.md` *(Audit bugs from `image_a94a18.jpg`, crash recovery, conflict diff, global undo/redo, IndexedDB sync)*
- `v318-02-real-demo-onboarding-home-fonts.md` *(Read-only ingest of user's real light novel, Veteran vs. New sandbox reset, Home Dashboard polish, Dual Mode wiring, 16+ genres, 8+ themes, Font Manager)*
- `v318-03-dockable-workspaces-and-topbar.md` *(True resizable split dividers, dock/swap panels, collapsible rail, 5 workspaces + Overview pill, custom layouts, live TopMenuBar, shortcut remapper, density toggle)*
- `v318-04-davinci-relationship-node-web.md` *(Fix looped wires, 4-side routing, arrow markers, blank minimap, palette contrast, drag-to-connect, edge inspector modal, arc filter, change log, auto-layout, bloodline tree, PNG/SVG export)*
- `v318-05-photoshop-2d-map-studio.md` *(Full Photoshop-style Layer Panel, coastline brush, river/road polyline, territory polygon fill, fantasy text labels, SVG stamp library, grids, multi-leg ruler, era snapshots, spoiler pins, journey auto-overlay, PNG/SVG export)*
- `v318-06-editor-craft-and-serial-workflow.md` *(CM6 hover preview popovers, offline spellcheck + `dictionary.txt`, smart typography, `%% marginalia %%`, dialogue voice highlights, side-by-side outline, cut-scene graveyard, top/bottom author notes, episode buffer tracker, dual-draft scroll sync, offline ambient mixer)*
- `v318-07-worldbuilding-timelines-plot-canvas.md` *(Multi-image moodboard gallery, drag-reorder panels, conlang auto-highlighter, cultivation radar comparison, hard-rule checklist, pronunciation/audio memo, lore snippet copy, timeline era fold + conflict detector, plot swimlanes, canvas presentation mode & export, glossary appendix)*
- `v318-08-exports-backups-git-importer.md` *(Audiobook narrator script export, donghua Fountain export, custom export CSS editor, spoiler-gated wiki exports `Book 1`/`Book 3`, Royal Road HTML with author notes, scheduled local `.zip` backups, Obsidian/Markdown folder importer, visual Git history & diff viewer)*
- `v318-09-e2e-stress-and-visual-qa.md` *(150,000-word stress benchmark, Playwright E2E across all 11 views + 8 themes, dead-button audit, color ban regex gate, zero console errors)*
- `v318-10-release-v318-build-and-report.md` *(Version sync `3.1.8`, full Rust + Vitest + Lint + Vite + Tauri MSVC release build, `.exe`/`.msi`/NSIS/portable `.zip`, cold-start smoke test, `docs/CINNABAR_V318_RELEASE_REPORT.md`, Git tag `v3.1.8`)*

### Why You MUST Load Only ONE Phase File at a Time
Never paste all 11 files into OpenRouter at once. For each phase `NN` in `01..10`:
1. Read `docs/v318-specs/V318_STATE.json` + **only** `v318-NN-*.md` + the exact `src/` / `src-tauri/` files that phase touches.
2. Execute the phase in **small atomic tickets** (2–5 files max per OpenRouter turn).
3. Audit `git diff` after every ticket — reject `// TODO`, `any`, fake stubs, truncated output, or untouched dead buttons.
4. Run the phase's verification commands (`npx vitest run`, `npm run build`, and `cargo test` when Rust files changed).
5. Commit cleanly (`feat(v3.1.8-pNN): ...`), update `V318_STATE.json`, push to `origin/master`, and immediately advance to Phase `NN+1`.

---

## 2. CHECKPOINT LEDGER (`docs/v318-specs/V318_STATE.json`)

Create this file before starting Phase 01 (if absent) and update it after every completed ticket and worker switch:

```json
{
  "target_version": "3.1.8",
  "started_at": "",
  "current_phase": "01",
  "current_ticket": "",
  "worker_mode": "openrouter",
  "openrouter_model_flag": "",
  "openrouter_status": "healthy",
  "openrouter_consecutive_failures": 0,
  "openrouter_cooldown_until": null,
  "completed_phases": [],
  "completed_tickets": [],
  "deferred_or_blocked_notes": [],
  "last_commit": "",
  "last_updated": ""
}
```

Also append concise human-readable progress notes (1–3 lines per ticket, including which worker handled it and verification output) to `docs/v318-specs/V318_RUN_LOG.md`.

---

## 3. OPENROUTER → AGY AUTOMATIC FAILOVER STATE MACHINE

### 3.1 Detecting Your Local OpenRouter Invocation
Before Phase 01 Ticket 1, run a quick read-only probe:
1. Locate OpenCode CLI (`C:\Users\USER\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe` or `where.exe opencode-cli` / `where.exe opencode`).
2. Check available OpenRouter model IDs configured in OpenCode (inspect OpenCode config/model list—never print or commit any API keys!).
3. Run a 1-line sanity probe using closed stdin on Windows (proven fix preventing stdin hangs):
   ```powershell
   cmd /c "echo. | \"C:\Users\USER\AppData\Local\Programs\ai.opencode.desktop\opencode-cli.exe\" run --model <detected-openrouter-model> --auto --format json \"Reply strictly with OK\""
   ```
   - Save the working `--model` value into `V318_STATE.json` (`openrouter_model_flag`).
   - If OpenRouter is **already** unconfigured, returning `402`/`401`, or failing the probe immediately, **skip waiting** and flip `worker_mode = "agy_fallback"` immediately so the overnight run proceeds cleanly!

### 3.2 Exact Dispatch & Failover Rules (Per Ticket)
- **Timeout:** Enforce a hard **5-minute timeout** per OpenRouter CLI ticket.
- **Exhaustion / Failure Signatures** (check exit code, stderr, stdout JSON):
  - **Hard Exhaustion (immediate permanent switch):** HTTP `402`, `"insufficient credits"`, `"credits exhausted"`, `"quota exceeded"`, `"Key limit exceeded"`, `"payment required"`, HTTP `401` invalid/revoked key, or OpenRouter model unavailable.
  - **Transient Rate Limit / Outage:** HTTP `429`, HTTP `502`/`503`/`504`, network reset, timeout, or empty/truncated file edit.
- **Action on Transient Error:**
  1. Increment `openrouter_consecutive_failures`.
  2. If `< 2`: sleep `30s`, try once more (with the same ticket and explicit instruction not to repeat prior edits).
  3. If `>= 2`: if another configured OpenRouter model exists in OpenCode, try it once; otherwise treat OpenRouter as exhausted for this run.
- **Action on Hard Exhaustion (Failover to Agy):**
  1. Set `openrouter_status = "quota_exhausted"`, `worker_mode = "agy_fallback"`.
  2. Revert any half-written/corrupted partial edit from the failed OpenRouter call (`git checkout -- <broken-file>` after verifying `git diff`).
  3. Log `[FAILOVER] OpenRouter exhausted at Phase XX Ticket YY -> Agy (Gemini Helium) taking over` in `V318_RUN_LOG.md`.
  4. **Agy directly implements all remaining tickets and phases using its own edit & terminal tools**, obeying the **exact same depth, zero-stub standard, color ban, tests, commits, and Tauri build gates**.
  5. **DO NOT retry OpenRouter** every ticket once marked `quota_exhausted` (optional: one single re-probe at the start of Phase 06 if 45+ minutes elapsed; if still exhausted, keep Agy running straight through Phase 10).

### 3.3 Anti-Shallow-MVP Depth Mandate (Crucial!)
The user rejected the 2-minute `~1,085-line` v3.0 pass because it produced shallow UI skeletons (`image_a94a18.jpg`: looped node wires, blank minimap, faded palette items, cramped textareas, missing Photoshop map layers, missing real light-novel demo ingest, redundant sidebar theme dropdown).

**For v3.1.8, enforce REAL craft depth on every phase:**
- Do NOT write "skeleton" components that technically compile with fake toggles.
- Every UI button, menu item, layer tool, slider, export button, and modal MUST mutate real persisted state on disk (or IndexedDB in browser mode).
- Prefer **clean, modular files** (new focused hooks/helpers/components under `src/lib/v318/` or feature folders) over dumping 2,000 lines into `App.tsx`.
- After finishing each Phase, self-review against its **Acceptance Checklist** line-by-line; if any checkbox is incomplete, fix it **before** committing that phase.

---

## 4. HARD GLOBAL CONSTRAINTS & ENVIRONMENT

### 4.1 Toolchain (Keep `C:` Clean!)
- **Node.js:** `fnm use 22` (never winget Node v26 with TS issues).
- **Rust / Cargo:** `RUSTUP_HOME=E:\Tools\rustup`, `CARGO_HOME=E:\Tools\cargo`.
- **MSVC Linker:** Always source `E:\Tools\VSBuildTools\install\VC\Auxiliary\Build\vcvars64.bat` before `cargo test` / `cargo build` / `npm run tauri build`.
- **External Research/Temp Data:** Keep under `E:\Tools\` only — zero heavy caches on `C:`.
- **NEVER** mutate `E:\Projects(dev)\standalone-portfolio\content\light-novel` — **STRICTLY READ-ONLY** source for demo dataset ingestion!

### 4.2 Brand, Visual & Product Laws
- **100% Local-First & Offline-First.** Zero cloud servers, zero auth/login gates, zero telemetry, zero bundled AI features.
- **Obsidian & Cinnabar Identity:** Signature warm ink & vermilion `#dc4c2e` / `#c43e20` across all 8+ themes.
- **STRICT COLOR BAN:** **0** occurrences of `cyan-`, `sky-`, `purple-`, `violet-`, `indigo-`, `fuchsia-`, or raw hex cyan/purple/neon-blue anywhere in `src/`. Permitted semantic craft hues: muted ochre/amber (`#d98a2b`), jade sage (`#3b8c6e`), crimson seal (`#b83227`), antique gold (`#c49a3a`), warm slate (`#78716c`).
- **Tauri Security:** Least-privilege capabilities only. Never add `fs:allow-all`. All Rust filesystem writes use canonicalized vault-root validation + atomic `.tmp` write + `sync_all()` + rename. Never expose arbitrary shell execution beyond the safe local `git` helper.

---

## 5. AUTOPILOT EXECUTION SEQUENCE

Start immediately without asking for confirmation:
1. Verify git working tree is clean (`git status`), lock `fnm use 22`, create `docs/v318-specs/V318_STATE.json` and `V318_RUN_LOG.md`, and run the OpenRouter probe (Section 3.1).
2. Execute **`v318-01`** → **`v318-02`** → **`v318-03`** → **`v318-04`** → **`v318-05`** → **`v318-06`** → **`v318-07`** → **`v318-08`** → **`v318-09`** → **`v318-10`** in strict order.
3. On completion of Phase 10, verify:
   - `cargo test` green
   - `npx vitest run` green
   - `npm run lint` green
   - `npm run build` green
   - Playwright E2E suite green
   - Color-ban regex scan = **0 violations**
   - `npm run tauri build` produced verified `3.1.8` Windows `.exe`, `.msi`, NSIS installer, and portable `.zip`
   - Real cold-start launch smoke check completed cleanly
   - Git tag `v3.1.8` and all commits pushed to `origin/master`
   - Final honest summary written in `docs/CINNABAR_V318_RELEASE_REPORT.md` (explicitly stating which phases ran via OpenRouter vs. Agy failover, real benchmarks, real test outputs, and exact 1-line launch command).