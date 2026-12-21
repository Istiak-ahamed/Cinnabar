# Cinnabar Studio

Local-first, offline-first novel-writing and worldbuilding desktop studio for epic fantasy, Xianxia, and long-form authors.  
Zero cloud. Zero telemetry. Zero accounts. Zero AI.

Created by **Istiak Ahamed** — [istiakahamed.com](https://istiakahamed.com)

---

## User Installation (Installers Only)

Download the latest Setup installer for your operating system from **[GitHub Releases](https://github.com/Istiak-ahamed/Cinnabar/releases/latest)**:

- **Windows (x64):** `.exe` NSIS Setup installer or `.msi`
- **macOS (Apple Silicon & Intel):** `.dmg`
- **Linux (x64):** `.AppImage` or `.deb`

> Prebuilt binaries are never distributed inside the source repository. Always install from GitHub Releases so auto-updates and clean uninstallers work properly.

### First-Launch Security Warning? How to Open

Cinnabar is free, open-source, and currently **unsigned** while keeping releases free for writers.

- **Windows (SmartScreen):** Click **More info** → **Run anyway**.
- **macOS (Gatekeeper / "app is damaged" or unidentified developer):** Run:
  ```bash
  xattr -cr /Applications/Cinnabar.app
  ```
- **Linux (`.AppImage`):** Run:
  ```bash
  chmod +x Cinnabar_*.AppImage && ./Cinnabar_*.AppImage
  ```

### Uninstall Instructions

Your writing vaults (plain Markdown + YAML frontmatter + JSON) are **never** stored inside the installation directory, so updating or uninstalling Cinnabar never deletes your novels.

- **Windows:** Open **Settings → Apps → Installed apps** (or Control Panel → Programs and Features), find **Cinnabar Studio**, and click **Uninstall**.
- **macOS:** Drag **Cinnabar Studio.app** from `/Applications` to the **Trash**.
- **Linux:**
  - `.AppImage`: Delete the `.AppImage` file.
  - `.deb`: Run `sudo apt remove cinnabar`.

---

## Developer Setup (Building from Source)

### Prerequisites
- Node.js **22** (`fnm use 22`)
- Rust stable (`x86_64-pc-windows-msvc` on Windows + VS Build Tools / Windows SDK)
- On Linux: `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`

### Commands
```bash
npm ci
npm run tauri dev      # Launch desktop dev window
npm run build          # TypeScript check + Vite frontend build
npx vitest run         # Frontend unit tests
npm run lint           # Oxlint check
cd src-tauri && cargo test
npm run tauri build    # Local release build
```

For optional future Android `.apk` packaging notes, see [docs/MOBILE_RELEASE.md](docs/MOBILE_RELEASE.md).
