# Cinnabar Studio — AGENTS.md

Local-first, offline-first novel-writing desktop app for Xianxia / epic fantasy authors.
Tauri 2 + React 19 + TypeScript + Vite + Tailwind CSS.

## 1. Tauri v2 Capability Rules

File: `src-tauri/capabilities/default.json`

Explicit permissions granted (scoped to user-selected project folders):

- `core:default`
- `fs:allow-read` — read project files
- `fs:allow-write` — write project files
- `fs:allow-mkdir` — create directories (arcs, chapters, bible categories)
- `fs:allow-exists` — check path existence before read/write
- `dialog:allow-open` — open project folder picker
- `dialog:allow-save` — save file dialogs

No `fs:allow-all` or broad filesystem access. All file operations go through async Rust commands in `src-tauri/src/lib.rs`.

## 2. Folder / Markdown Storage Schema

Every project is a plain folder on disk (git-syncable, importable into Astro):

```
<project-root>/
  project.json          # title, author, genre, targetWordsPerChapter, status, timestamps
  manuscript/
    arc-01/
      ch-01.md          # YAML frontmatter + prose
  bible/
    characters/         # .md cards: role, realm, faction, traits, relations
    locations/
    cultivation-systems/
    factions/
    items/
  plot/
    board.json          # Kanban/timeline nodes
```

YAML frontmatter example (`ch-01.md`):

```yaml
---
title: "The Awakening"
status: "draft"
wordCount: 0
pov: "Wei Lin"
hookNote: "Establish realm and inciting incident"
tags: ["cultivation", "opening"]
arc: "arc-01"
---
Prose begins here. @mention bible cards with `{@path/to/card.md}`.
```

Storage layer: `src/lib/storage.ts` — auto-detects Tauri (`window.__TAURI__`) vs browser (`localStorage` mock fallback) so `npm run dev` works in a regular browser.

Types: `src/lib/types.ts` — `ProjectMeta`, `Chapter`, `BibleCard`, `PlotBoard`, `Mention`.

Rust commands: `src-tauri/src/lib.rs` — `list_project_files`, `read_file`, `write_file`, `path_exists`, `create_dir`.

## 3. UI Rules — Obsidian / Cinnabar Minimalist

- Background: `#0d0d0f` (dark-first)
- Surface: `#161619`, hover: `#1e1e22`
- Border: `#2a2a2f`
- Accent: `#dc4c2e` cinnabar (warm orange — NO cyan, NO purple)
- Ink text: `#e8e8ea`, muted: `#9a9aa2`
- Fonts: system-ui sans for UI, monospace for editor
- Layout: 3-pane collapsible workspace
  - Left: Project tree (Manuscript arcs/chapters, Story Bible categories, Plot Board)
  - Center: Distraction-free Markdown editor + live word count + chapter hook note + @mention autocomplete
  - Right: Contextual drawer — opens Character / Location / Faction / Cultivation System card side-by-side
- Zero AI features. Zero telemetry. Zero accounts. Zero paywalls.

## 4. How to Run

Dev:
```
npm run tauri dev
```

Build (production):
```
npm run tauri build
```

Frontend-only build (TypeScript + Vite):
```
npm run build
```

Rust check (requires working C++ linker / Windows SDK):
```
cargo check
```
inside `src-tauri/`.

## 5. Philosophy

- Local-first: every project is a folder on disk. No cloud.
- No AI: no LLM integration, no generative features, no AI-assisted writing.
- Offline-first: works entirely without network.
- Open-source: MIT-style, community-owned.
