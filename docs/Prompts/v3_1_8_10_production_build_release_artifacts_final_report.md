# PHASE 10 — v3.1.8 VERSION SYNC, FULL RELEASE BUILD, SMOKE LAUNCH & REPORT

> **Primary Focus:** Package **`Cinnabar Studio v3.1.8`** cleanly on Windows x64, verify real desktop boot, generate `.exe` / `.msi` / NSIS / portable `.zip`, push tagged commit **`v3.1.8`** to GitHub, and write a completely honest **Release Report**.

---

## 1. Exact Version Synchronization (`3.1.8`)
Update version cleanly to **`3.1.8`** across:
- `package.json` (`"version": "3.1.8"`)
- `src-tauri/tauri.conf.json` (`"version": "3.1.8"`, verify `productName: "Cinnabar Studio"`, `maximized: true`, `decorations: false`)
- `src-tauri/Cargo.toml` (`version = "3.1.8"`)
- `APP_VERSION` constant inside `src/lib/` (used by onboarding `"What's New in v3.1.8"`, `Help -> About`, backup manifests, and export metadata)
- Update **What's New** changelog modal notes concisely for `v3.1.8`.

---

## 2. Full Final Gate Suite (All Must Exit `0`)
Run from `E:\Projects(dev)\Cinnabar` with `fnm use 22`, `RUSTUP_HOME=E:\Tools\rustup`, `CARGO_HOME=E:\Tools\cargo`, and `vcvars64.bat` loaded:
1. `cargo test` *(Rust security, atomic writes, indexer, recovery journal, git ops, backups)*
2. `npx vitest run` *(core, onboarding, v2, v3, v3.1.8 unit tests)*
3. `npm run lint` *(oxlint)*
4. `npm run build` *(`tsc -b && vite build`)*
5. `npx playwright test` *(from Phase 09, ensuring green)*
6. Color ban regex scan = **0 violations**

---

## 3. Windows x64 Production Release Build & Portable `.zip`
1. Build full Tauri v2 production artifacts:
   ```powershell
   npm run tauri build
   ```
   Confirm exact file existence & byte sizes for:
   - `src-tauri\target\release\cinnabar.exe`
   - `src-tauri\target\release\bundle\msi\Cinnabar Studio_3.1.8_x64_en-US.msi`
   - `src-tauri\target\release\bundle\nsis\Cinnabar Studio_3.1.8_x64-setup.exe`
2. Package a **no-install Portable Windows Archive** into `src-tauri\target\release\bundle\Cinnabar-Studio-3.1.8-portable-win-x64.zip` containing `cinnabar.exe` + concise `README.txt` (explaining portable usage & zero `C:` lock-in).

---

## 4. Real Cold-Start Desktop Smoke Verification
- Launch `& "E:\Projects(dev)\Cinnabar\src-tauri\target\release\cinnabar.exe"` briefly as a smoke check (verify process starts, stays alive without crashing, WebView2 attaches, and close cleanly if headless/unattended) so we never ship a crashing release binary.

---

## 5. Honest Final Release Report & Git Tag
Write **`docs/CINNABAR_V318_RELEASE_REPORT.md`** containing:
1. **Execution Summary:** Exact breakdown of which phases/tickets ran via **OpenRouter** vs. **Agy (`Gemini Helium`) failover**, including failover timestamp/reason if triggered.
2. **Release Artifacts Table:** Exact paths and byte sizes (`.exe`, `.msi`, NSIS, portable `.zip`) + 1-line PowerShell launch command.
3. **Every Feature Shipped in `v3.1.8`** organized honestly across Phases 01–09 (explicitly noting if anything was trimmed/deferred — zero exaggeration!).
4. **Verification Matrix:** Real printed counts from `cargo test`, `npx vitest run`, `npm run lint`, `npm run build`, `playwright`, color ban scan, and 150k-word benchmark numbers.
5. **Screenshot Bug-Fix Confirmation:** Confirming every flaw from `image_a94a18.jpg` (project title bug, looped node wires, blank minimap, faded palette contrast, clipped textareas, duplicate sidebar theme dropdown, missing `Overview` pill) is resolved.
6. Commit all remaining release artifacts metadata cleanly (`release: Cinnabar Studio v3.1.8`), create annotated tag `git tag -a v3.1.8 -m "Cinnabar Studio v3.1.8"`, and push branch + tag to `origin/master` (`git push origin master --tags`).
7. Confirm working tree is completely clean (`git status -sb`).