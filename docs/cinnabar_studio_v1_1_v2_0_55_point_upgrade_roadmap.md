# Cinnabar Studio — 55 Updates for the Next Version (v1.1 → v2.0)

Categorized, actionable upgrades to take Cinnabar Studio from a verified v1.0 release to an unmatched local-first novel-writing and worldbuilding powerhouse.

---

## 1. Core Fixes, Stability & Polish (Quick Wins)
1. **Bump version to `1.0.0` / `1.1.0` everywhere:** Sync `package.json`, `src-tauri/tauri.conf.json`, and `src-tauri/Cargo.toml` so installers no longer say `0.1.0`.
2. **Real `IndexedDB` browser fallback:** Replace `localStorage` in `storage.ts` so browser previews can handle 200k+ word vaults without hitting the 5MB quota limit.
3. **Playwright E2E test suite:** Automate click-through tests for all 11 studio views, theme switching, and vault creation.
4. **150,000-word synthetic stress benchmark:** Verify `<50ms` indexing, smooth scrolling, and zero memory leaks on massive web-novel-scale vaults.
5. **Custom window titlebar (Obsidian/Linear style):** Replace the default Windows chrome with a sleek frameless Obsidian `#0d0d0f` titlebar featuring inline tab controls.
6. **External-edit conflict resolver:** When `notify` detects a file changed on disk while you have unsaved edits, show a clean side-by-side Diff modal ("Keep Mine", "Load Disk", "Save Both") instead of silently overwriting.
7. **Crash-recovery autosave journal:** Persist an emergency draft buffer in `.cinnabar/recovery/` so power loss mid-sentence never loses a single word.
8. **Global Undo/Redo across structural moves:** Support `Ctrl+Z` for chapter reordering, card deletions, and pin moves—not just text typing.
9. **Custom app icon & installer branding:** Bundle crisp Cinnabar seal icons (`.ico`, `.icns`, `.png`) and a branded NSIS/MSI setup wizard.
10. **Portable `.zip` release build:** Add a no-install portable Windows `.exe` option in GitHub Actions alongside `.msi` and NSIS.

## 2. Editor & Writing Flow (Obsidian-Class)
11. **True inline hover preview popovers:** Hovering any `[[WikiLink]]` or `{@mention}` opens a floating Lore Card preview (portrait, infobox, summary) without leaving the editor.
12. **Real inline spellcheck & custom fantasy dictionary:** Zero-AI local Hunspell/dictionary check with a project-specific `dictionary.txt` so cultivation terms and character names aren't flagged red.
13. **Pacing & readability gutter:** Subtle optional margin dots showing dialogue-heavy vs. action/narration-heavy paragraphs.
14. **Sentence-focus dimming (Spotlight Plus):** Dim everything outside the active sentence *or* active paragraph with adjustable opacity.
15. **Smart typography & auto-pairing:** Convert straight quotes to smart curly quotes, `--` to em-dashes `—`, and `...` to ellipses `…` (toggleable in settings).
16. **Inline scene-break toolbar:** Quick insert for ornamental dividers (`***`, `❖`, cinnabar seal SVG) with live preview.
17. **Side-by-side Dual-Language / Draft Comparison:** Open Draft 1 on the left and Draft 2 (or a translated edition) on the right with synchronized scrolling.
18. **Ambient writing soundscape (100% offline):** Optional bundled looping rain, parchment quill, or hearth fire audio player inside Focus Mode.
19. **Find & Replace with Regex across entire vault:** Instant vault-wide search with context snippets, case/whole-word toggles, and safe preview before replacing.
20. **Pinned Scratchpad Drawer:** Slide-out mini notepad (`Alt+N`) for jotting sudden plot ideas without switching away from the active scene.

## 3. Worldbuilding & Lore Bible (Campfire + World Anvil-Class)
21. **Rich Image Gallery per Lore Card:** Attach multiple portraits, outfit references, or artifact sketches inside `bible/assets/` with captions.
22. **Drag-and-drop panel reordering:** Reorder modular panels (Traits, Sliders, Cultivation Ladder, Interview, Quotes) freely inside any Lore Card.
23. **Global Terminology / Conlang Auto-Highlighter:** Subtle dotted underline under Glossary terms in the manuscript with hover pronunciation & definition tooltips.
24. **Cross-Card Mention Auto-Linker ("Link All"):** One click to wrap every unlinked occurrence of a character's name/alias across the entire vault into `[[Name]]`.
25. **Faction & Sect Territory Stats:** Structured fields for Military Strength, Wealth, Territory Size, Disciples, and Diplomatic Stance (`Allied`, `Neutral`, `Blood Feud`).
26. **Interactive Cultivation / Power-Scaling Calculator:** Visually show realm breakthroughs, lifespan gains, and power gaps between characters on a single chart.
27. **Family & Bloodline Tree View:** Dedicated visual genealogical tree generator derived from `parent` and `bloodline` relationship edges.
28. **Lore Completion Score:** Show subtle completeness rings (e.g., `65% complete`) on Character and Location cards based on filled prompt sections.
29. **Reusable Custom Card Templates:** Let authors design and save their own `.md` template for new Lore Cards (e.g., "Spirit Beast", "Sword Technique", "Alchemy Pill").
30. **Inline `:::secret` Reveal Toggle per Reader Profile:** Preview how your Lore Wiki looks to a "Book 1 Reader" vs. "Book 3 Reader" by tagging secrets with a spoiler chapter number!

## 4. Plot, Maps & Timelines
31. **Spoiler-gated World Map states:** Scrub a timeline slider on the World Map so cities change ownership, burn down, or reveal hidden pins based on the active chapter.
32. **Multi-leg Map Route Planner:** Click 3+ pins to chain a travel path, calculate total distance in `km`/`li`, and show travel days by foot, horse, or flying sword.
33. **Custom Pin Icons & Territory Polygons:** Draw semi-transparent faction border polygons directly on the world map canvas.
34. **Character Travel Tracker on Map:** Automatically draw each protagonist's journey path across the map using their linked scenes' `location` and `timeline_tick`!
35. **Timeline Era Collapsing & Swimlanes:** Collapse entire historical eras (e.g., "Ancient War") or drag events between parallel tracks effortlessly.
36. **Automatic Timeline Conflict Detector:** Warn if a character is placed in two different distant locations on the same `timeline_tick`.
37. **Plot Board Swimlane Grouping:** Group Kanban cards simultaneously by Act (columns) and Narrative Strand / POV (horizontal rows).
38. **Foreshadowing & Chekhov's Gun Tracker:** Dedicated checklist tracking every `promise` / planted clue across scenes until it receives a linked `payoff`.
39. **Spatial Canvas Minimap & Export to PNG/SVG:** Export your entire Obsidian-style Plot Canvas or Relationship Web as a crisp high-res image.
40. **Canvas Multi-Select & Auto-Layout:** Auto-arrange messy relationship webs or canvases with hierarchical or force-directed snap layouts.

## 5. Craft Analytics & Diagnostics (Bibisco-Class, Zero AI)
41. **Pacing & Tension Curve Chart:** Plot your manually tagged scene intensity (`1–10`) across each chapter and volume to spot sagging middles.
42. **Readability Scores (Flesch-Kincaid / Grade Level):** Local math-only readability metrics per chapter and across the whole book.
43. **Echo-Word Highlighter in Editor:** Highlight any repeated non-stopword appearing 3+ times within the same paragraph right as you edit.
44. **Filter-Word Radar:** Track "telling" filter words (*saw, heard, felt, noticed, wondered, seemed, realized*) with click-to-jump-to-scene.
45. **Adverb & Passive Voice Counter:** Lightweight regex diagnostics for polishing prose during revision passes.
46. **Deadline & Release Schedule Planner:** Set a target launch date (e.g., Royal Road / Kindle launch) and see required daily words per week to finish on time.
47. **Session History Log:** View past writing sprints with duration, words written, and WPM trend graph.
48. **Character Relationship Density Matrix:** Quickly spot which two major characters have never shared a scene.

## 6. Export, Publishing & Ecosystem
49. **Kindle / KDP-Ready Formatting Presets:** Built-in EPUB/PDF presets for 5×8", 5.5×8.5", and 6×9" trim sizes with mirror margins, running headers, and drop caps.
50. **Royal Road / Web Serial HTML Export:** One-click copy-ready HTML with clean spoiler boxes, author notes (top/bottom), and chapter dividers tailored for web serials.
51. **True PDF Export without Browser Print Dialog:** Direct headless/Typst or Rust PDF generation saved straight into `exports/`.
52. **Scrivener / Obsidian Vault Importer:** Import existing Obsidian vaults (`.md` + `[[WikiLinks]]`) or plain-folder drafts directly into Cinnabar's structured schema.
53. **Encrypted Local Backup Archive (`.cinnabar-backup.zip`):** One-click timestamped zip snapshot of the entire vault (manuscript, bible, maps, settings).
54. **Git Visual History & Branch Switcher:** Lightweight built-in UI to view recent local backup commits, compare diffs, and restore any prior state without touching a terminal.
55. **Plugin & Theme Marketplace (Local-Only):** Load community CSS themes and JSON templates from `.cinnabar/themes/` and `.cinnabar/templates/` safely offline.