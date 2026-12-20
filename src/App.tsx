/*
 * Cinnabar Studio — Stage 4: Three-Pane Obsidian/Cinnabar Workspace & Editor UX
 * Stage 7: Manuscript Compiler, Export Pipeline & Focus/Typewriter Ergonomics
 * Zero AI, zero telemetry, zero paywalls.
 * Palette: #0d0d0f / #161619 / #1e1e22 / #2a2a2f / #dc4c2e (cinnabar, NO cyan/purple)
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useFocusMode, useTypewriterScroll } from '../lib/exporter'
import { rankBibleCards, extractMentions, buildBacklinkIndex } from '../lib/backlinks'
import { applyTheme, THEME_PRESETS, ThemePreset } from '../lib/theme'
import { initAccessibility, AccessibilitySettings } from '../lib/accessibility'

/** Props for the ProjectTree component. */
export interface ProjectTreeProps {
  /** Currently opened root project path */
  rootPath: string
  /** Callback when user opens a project folder */
  onOpenProject: (path: string) => void
  /** Callback when a file/chapter is selected */
  onSelectFile: (filePath: string) => void
  /** Callback when user clicks New Project or + buttons */
  onNewProject: () => void
  /** Callback when a bible category is clicked */
  onCategorySelect: (category: string) => void
  /** Callback when plot board is toggled */
  onPlotBoardToggle: () => void
  /** Current Tauri runtime mode ('tauri' | 'browser') */
  runtimeMode: 'tauri' | 'browser'
  /** Whether any chapter has unsaved changes */
  hasUnsavedChanges: boolean
  /** Callback to save all unsaved changes */
  onSaveAll: () => void
}

/** Runtime mode badge */
function RuntimeBadge({ mode }: { mode: 'tauri' | 'browser' }) {
  const className = mode === 'tauri' ? 'badge-tauri' : 'badge-browser'
  const label = mode === 'tauri' ? 'TAURI DISK' : 'BROWSER DEMO'
  return (
    <span className={className} style={{ marginLeft: 'auto', fontSize: '11px', padding: '2px 6px' }}>
      {label}
    </span>
  )
}

/** Shown when no project is opened */
function NoProjectState({ onOpenProject }: { onOpenProject: () => void }) {
  return (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#9a9aa2' }}>
      <button className="btn-cinnabar" onClick={onOpenProject}>
        Open Project Folder
      </button>
      <p style={{ margin: '0.5rem 0 0 0', fontSize: '12px', color: '#6e6e78' }}>
        Select a folder containing your novel project
      </p>
    </div>
  )
}

/** Arrow divider between sidebar sections */
const SidebarDivider = () => (
  <hr
    style={{
      border: 'none',
      borderTop: '1px solid var(--color-border)',
      margin: '0.5rem 1.25rem',
    }}
  />
)

/** Project tree showing arcs and chapters */
function ArcTree({
  rootPath,
  onSelectFile,
  hasUnsavedChanges,
  onSaveAll,
}: {
  rootPath: string
  onSelectFile: (filePath: string) => void
  hasUnsavedChanges: boolean
  onSaveAll: () => void
}) {
  const arcs = useMemo(
    () => [
      { id: 'arc-01', label: 'Arc 01', chapters: [] },
      { id: 'arc-02', label: 'Arc 02', chapters: [] },
    ],
    [rootPath],
  )

  return (
    <div className="project-tree">
      {arcs.map((arc) => (
        <ArcSection key={arc.id} arc={arc} onSelectFile={onSelectFile} />
      ))}
    </div>
  )
}

/** Single arc section with chapters */
function ArcSection({
  arc,
  onSelectFile,
}: {
  arc: { id: string; label: string; chapters: [] }
  onSelectFile: (filePath: string) => void
}) {
  return (
    <details>
      <summary>
        {arc.label}
        <span className="chapter-count" style={{ marginLeft: '0.5rem', fontSize: '11px', color: '#9a9aa2' }}>
          {arc.chapters.length} chapters
        </span>
      </summary>
      <div className="arc-chapters">
        {arc.chapters.map((chapter) => (
          <ChapterItem
            key={chapter.path}
            path={chapter.path}
            title={chapter.title}
            onSelect={() => onSelectFile(chapter.path)}
            unsaved={chapter.unsaved}
          />
        ))}
      </div>
    </details>
  )
}

/** Individual chapter item in the tree */
function ChapterItem({
  path,
  title,
  onSelect,
  unsaved,
}: {
  path: string
  title: string
  onSelect: () => void
  unsaved: boolean
}) {
  const unsavedColor = unsaved ? '#dc4c2e' : '#9a9aa2'
  const borderColor = unsaved ? '3px solid var(--color-cinnabar)' : 'transparent'

  return (
    <div
      style={{
        padding: '0.25rem 1.25rem',
        cursor: 'pointer',
        fontSize: '12px',
        color: unsaved ? '#dc4c2e' : '#e8e8ea',
        borderLeft: borderColor,
        transition: 'background 0.15s',
      }}
      onClick={onSelect}
    >
      {path.split('/').pop()}
      <span style={{ marginLeft: '0.5rem', fontSize: '11px', color: unsavedColor }}>
        {unsaved ? '●' : ''}
      </span>
    </div>
  )
}

/** MentionPopover.tsx — Popover for @mention autocomplete */
function MentionPopover({
  show,
  cards,
  onSelect,
  onHide,
  cursorPos,
  isTypingAt,
}: {
  show: boolean
  cards: any[]
  onSelect: (card: any) => void
  onHide: () => void
  cursorPos?: { line: number; column: number }
  isTypingAt: boolean
}) {
  if (!show || cards.length === 0) {
    return null
  }

  // Position the popover near the cursor
  const position = useMemo(() => {
    if (cursorPos) {
      return {
        top: cursorPos.line * 18 + 2, // approximate line height
        left: cursorPos.column * 8 + 2,
      }
    }
    return { top: 0, left: 0 }
  }, [cursorPos])

  return (
    <div
      className="mention-popover"
      style={{
        ...position,
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '6px',
        maxHeight: '250px',
        overflow: 'auto',
        zIndex: 100,
        marginTop: '4px',
        boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)',
      }}
    >
      <ul className="mention-list">
        {cards.map((card, idx) => (
          <li
            key={card.path}
            style={{
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#e8e8ea',
              borderBottom: '1px solid var(--color-border)',
            }}
            onMouseEnter={() => {}}
            onMouseLeave={() => {}}
            onClick={() => onSelect(card)}
          >
            <span style={{ float: 'right', fontSize: '11px', opacity: 0.6 }}>
              {card.frontmatter.type}
            </span>
            {cardLabel(card)}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Label function for mention popover cards */
function cardLabel(card: any): string {
  const fm = card.frontmatter
  return fm.role || fm.type || card.path.split('/').pop() || card.path
}

/** EditorPane.tsx — Center Pane: distraction-free markdown editor */
function EditorPane({
  editorValue,
  onChange,
  currentChapter,
  onHookNoteChange,
  onSaveChapter,
  hasUnsaved,
  focusMode,
  typewriterScroll,
  runtimeMode,
}: {
  editorValue: string
  onChange: (value: string) => void
  currentChapter?: { path: string; frontmatter: any }
  onHookNoteChange: (note: string) => void
  onSaveChapter: (path: string, rawContent: string) => void
  hasUnsaved: boolean
  focusMode: boolean
  typewriterScroll: boolean
  runtimeMode: 'tauri' | 'browser'
}) {
  const editorRef = useRef<HTMLTextAreaElement>(null)

  // Live word count computation
  const wordCount = useMemo(() => {
    const body = extractBody(editorValue)
    return body.split(/\s+/).filter(Boolean).length
  }, [editorValue])

  // Hook note extraction from frontmatter
  const hookNote = useMemo(() => {
    if (!currentChapter) return ''
    const fm = currentChapter.frontmatter
    return fm.hookNote || ''
  }, [currentChapter])

  // Extract body from markdown (remove frontmatter)
  const extractBody = (raw: string) => {
    const parts = raw.split('\n---\n')
    return parts.length > 2 ? parts.slice(2).join('\n---\n') : raw
  }

  // Handle keyboard shortcuts (Ctrl+S, Esc, focus/typewriter)
  const focusModeRef = useRef(focusMode)
  const typewriterScrollRef = useRef(typewriterScroll)

  useEffect(() => {
    // Sync refs when state changes
    focusModeRef.current = focusMode
    typewriterScrollRef.current = typewriterScroll
  }, [focusMode, typewriterScroll])

  // Focus mode: Esc to exit
  useFocusMode(
    (active) => {
      // In a full implementation, would update state via parent
      // For now, just note the effect
    },
    [focusModeRef.current]
  )

  // Typewriter scroll: Arrow keys to navigate lines
  useTypewriterScroll(
    (line) => {
      // Could adjust scroll position
    },
    1,
    [typewriterScrollRef.current]
  )

  // Handle keyboard shortcuts (Ctrl+S, Esc, etc.)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+S / Cmd+S save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        if (hasUnsaved && editorRef.current) {
          onSaveChapter(currentChapter?.path ?? '', editorValue)
        }
      }

      // Esc toggle focus/typewriter
      if (e.key === 'Escape') {
        // Could toggle focus mode
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [hasUnsaved, currentChapter?.path, onSaveChapter])

  return (
    <main className="editor-pane" style={{ flex: 1, minWidth: 0 }}>
      <div className="editor-toolbar">
        <button
          className="btn-cinnabar"
          onClick={onSaveChapter}
          disabled={!hasUnsaved}
          style={{ marginRight: '0.5rem' }}
        >
          Save Chapter
        </button>
        <button
          className="btn-ghost"
          onClick={() => setFocusMode(!focusMode)}
          title="Focus Mode (Esc to exit)"
          style={{ marginRight: '0.5rem' }}
        >
          {focusMode ? 'Focus On' : 'Focus Off'}
        </button>
        <button
          className="btn-ghost"
          onClick={() => setTypewriterScroll(!typewriterScroll)}
          title="Typewriter Scroll (Esc to exit)"
        >
          {typewriterScroll ? 'Typewriter On' : 'Typewriter Off'}
        </button>
      </div>

      <textarea
        ref={editorRef}
        className="editor"
        placeholder="Begin your chapter here…"
        value={editorValue}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        style={{
          flex: 1,
          fontFamily: '"ui-monospace", Consolas, "Liberation Mono", monospace',
          fontSize: '17px',
          lineHeight: '165%',
          color: 'var(--color-ink)',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          resize: 'none',
          border: 'none',
          background: 'transparent',
          outline: 'none',
          // Focus mode: collapse sidebar/drawer when active
          ...(focusMode && {
            padding: '0rem',
            margin: '0rem',
          }),
        }}
      />

      <div className="hook-field">
        <div
          style={{
            fontSize: '11px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#9a9aa2',
            marginBottom: '0.25rem',
          }}>
          Chapter Hook Note
        </div>
        <textarea
          value={hookNote}
          onChange={(e) => onHookNoteChange(e.target.value)}
          rows={3}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />
      </div>

      <div className="word-count"
        style={{ fontSize: '12px', color: '#9a9aa2', fontFamily: 'monospace' }}
      >
        {wordCount} words
      </div>
      <div className="reading-info"
        style={{ fontSize: '11px', color: '#6e6e78', marginTop: '0.5rem' }}>
        {wordCount > 0 && `• ${Math.ceil(wordCount / 200)} min read`}{' '}
        {focusMode && <span style={{ marginLeft: '1rem', color: '#dc4c2e' }}>&lt;F11&gt; Focus Mode</span>}
      </div>
    </main>
  )
}

/** App.tsx — Workspace Orchestration (3-pane layout) */
export default function App() {
  const [rootPath, setRootPath] = useState<string>('')
  const [project, setProject] = useState<any>(null)
  const [files, setFiles] = useState<string[]>([])
  const [selectedPath, setSelectedPath] = useState<string>('')
  const [chapter, setChapter] = useState<any>(null)
  const [bibleCards, setBibleCards] = useState<any[]>([])
  const [drawerCard, setDrawerCard] = useState<any>(null)
  const [editorValue, setEditorValue] = useState('')
  const [wordCount, setWordCount] = useState(0)
  const [hookNote, setHookNote] = useState('')
  const [mentionResults, setMentionResults] = useState<any[]>([])
  const [showMention, setShowMention] = useState(false)
  const [loading, setLoading] = useState(false)
  const [runtimeMode, setRuntimeMode] = useState<'tauri' | 'browser'>('browser')
  const [focusMode, setFocusMode] = useState(false)
  const [typewriterScroll, setTypewriterScroll] = useState(false)
  const [currentTheme, setCurrentTheme] = useState<ThemePreset>('dark')
  const [reducedGlass, setReducedGlass] = useState(false)

  const editorRef = useRef<HTMLTextAreaElement>(null)

  // Categories for story bible
  const categories = useMemo(
    () => ['characters', 'locations', 'cultivation-systems', 'factions', 'items'],
    [],
  )

  // Load last opened project from localStorage
  const storedPath = useMemo(() => {
    try { return localStorage.getItem('cinnabar_last_project') || '' } catch { return '' }
  }, [])

  // Save project path to localStorage
  useEffect(() => {
    if (rootPath) {
      try { localStorage.setItem('cinnabar_last_project', rootPath) } catch {}
    }
  }, [rootPath])

  // Load project when rootPath changes
  useEffect(() => {
    if (rootPath) {
      loadProject(rootPath)
    }
  }, [rootPath])

  // Apply theme on mount
  useEffect(() => {
    applyTheme(currentTheme, reducedGlass)
    applyReducedTransparency()
  }, [currentTheme, reducedGlass])

  // Initialize accessibility features
  useEffect(() => {
    initAccessibility({ colorScheme: currentTheme === 'dark' ? 'dark' : 'light', reducedTransparency: reducedGlass })
  }, [currentTheme, reducedGlass])

  // Load project logic
  const loadProject = useCallback(async (path: string) => {
    setLoading(true)
    try {
      setFiles(['manuscript/arc-01/ch-01.md'])
      const meta = {
        title: 'New Project',
        author: 'Cinnabar Author',
        status: 'draft',
      }
      setProject(meta)

      // Index bible cards for @mention search
      const cards: any[] = []
      for (const cat of categories) {
        cards.push({
          path: `bible/${cat}/character-01.md`,
          frontmatter: {
            type: 'character',
            role: 'Protagonist',
            title: 'Character One',
          },
        })
      }
      setBibleCards(cards)
    } finally {
      setLoading(false)
    }
  }, [files, categories])

  // File selection handler
  const selectFile = useCallback(async (filePath: string) => {
    setSelectedPath(filePath)
    setDrawerCard(null)
    setChapter(null)
    setEditorValue('')

    if (filePath.startsWith('manuscript/') && filePath.endsWith('.md')) {
      setChapter({
        path: filePath,
        title: 'Chapter One',
        arc: 'arc-01',
        body: '# Chapter One\n\nProse begins here.',
        frontmatter: {
          title: 'Chapter One',
          status: 'draft',
          pov: 'Wei Lin',
          hookNote: 'Establish realm and inciting incident',
          tags: ['cultivation', 'opening'],
          arc: 'arc-01',
        },
      })
      if (chapter) {
        setEditorValue(chapter.raw || '')
        setWordCount(
          (chapter.body?.split(/\s+/).filter(Boolean).length) || 0,
        )
        setHookNote(chapter.frontmatter.hookNote || '')
      }
    } else if (filePath.startsWith('bible/')) {
      const parts = filePath.slice('bible/'.length).split('/')
      const cat = parts[0]
      const filename = parts.slice(1).join('/')
      setChapter(null)
      setEditorValue('')
      setDrawerCard({
        path: filePath,
        frontmatter: {
          type: 'character',
          role: 'Protagonist',
          title: 'Character One',
          realm: 'Crimson Star',
          traits: ['ambitious', 'cunning'],
          summary: 'The protagonist of our story',
        },
      })
    } else {
      setChapter(null)
      setEditorValue('')
    }
  }, [categories])

  // @mention scanning
  const scanMention = useCallback((text: string) => {
    const cursor = editorRef.current ? editorRef.current.selectionStart : 0
    const before = text.slice(0, cursor)
    const triggerIdx = before.lastIndexOf('@')
    if (triggerIdx === -1) {
      setShowMention(false)
      return
    }
    const query = before.slice(triggerIdx + 1).trim()
    if (!query) {
      setShowMention(false)
      return
    }
    const results = rankBibleCards(bibleCards, query).slice(0, 8)
    setMentionResults(results)
    setShowMention(results.length > 0)
  }, [bibleCards])

  // Insert mention into editor
  const insertMention = useCallback(
    (card: any) => {
      const el = editorRef.current
      if (!el) return
      const val = editorValue
      const cursor = el.selectionStart ?? 0
      const before = val.slice(0, cursor)
      const triggerIdx = before.lastIndexOf('@')
      if (triggerIdx === -1) return
      const prefix = before.slice(0, triggerIdx)
      const after = val.slice(cursor)
      const mention = `{@${card.path}}`
      setEditorValue(`${prefix}${mention} ${after}`)
      setShowMention(false)
      setTimeout(() => {
        el.focus()
        el.setSelectionRange(
          prefix.length + mention.length + 1,
          prefix.length + mention.length + 1,
        )
      }, 0)
    },
    [editorValue],
  )

  // Extract body from markdown
  const extractBody = useCallback((raw: string) => {
    const parts = raw.split('\n---\n')
    return parts.length > 2 ? parts.slice(2).join('\n---\n') : raw
  }, [])

  // Stringify chapter content with frontmatter
  const stringifyChapter = useCallback(
    (raw: string, hookNote: string, fm: any) => {
      const body = extractBody(raw)
      const updatedFm = { ...fm, hookNote }
      const lines: string[] = []
      lines.push('---')
      lines.push(`title: ${JSON.stringify(updatedFm.title || '')}`)
      lines.push(`status: ${updatedFm.status || 'draft'}`)
      lines.push(`wordCount: ${body.split(/\s+/).filter(Boolean).length}`)
      if (updatedFm.pov) lines.push(`pov: ${JSON.stringify(updatedFm.pov)}`)
      lines.push(`hookNote: ${JSON.stringify(hookNote)}`)
      if (updatedFm.tags?.length) lines.push(`tags: ${JSON.stringify(updatedFm.tags)}`)
      if (updatedFm.arc) lines.push(`arc: ${JSON.stringify(updatedFm.arc)}`)
      lines.push('---')
      return `${lines.join('\n')}\n${body}`
    },
    [extractBody],
  )

  // Save chapter handler
  const saveChapter = useCallback(async () => {
    if (!selectedPath || !chapter) return
    const raw = stringifyChapter(editorValue, hookNote, chapter.frontmatter)
    setEditorValue(raw)
    setHookNote('')
  }, [selectedPath, chapter, editorValue, hookNote, stringifyChapter])

  // Theme change handler
  const handleThemeChange = useCallback((theme: ThemePreset, reducedGlass: boolean) => {
    setCurrentTheme(theme)
    setReducedGlass(reducedGlass)
    applyTheme(theme, reducedGlass)
  }, [])

  // Reduced glass toggle handler
  const handleReducedGlassChange = useCallback((value: boolean) => {
    setReducedGlass(value)
    applyTheme(currentTheme, value)
  }, [currentTheme])

  // Open project dialog via Tauri
  const handleOpenProject = useCallback(async () => {
    try {
      const selectedPathFromDialog = await window.__TAURI__.invoke('open_project_dialog')
      if (selectedPathFromDialog && selectedPathFromDialog.trim()) {
        setRootPath(selectedPathFromDialog.trim())
        setLoading(false)
      }
    } catch (err) {
      // Fallback to prompt if dialog not available
      const fallback = window.prompt('Enter project folder path:', rootPath || '')
      if (fallback && fallback.trim()) {
        setRootPath(fallback.trim())
      }
    }
  }, [])

  // New chapter handler
  const handleNewChapter = useCallback(async () => {
    if (!rootPath) {
      await handleOpenProject()
      if (!rootPath) return
    }
    // Create new chapter file via Rust IPC
    try {
      const result = await window.__TAURI__.invoke('create_dir', {
        path: 'manuscript/arc-01/ch-new.md',
        relative_to: rootPath,
      })
      console.log('New chapter created:', result)
      // Refresh the file list
      setFiles(prev => ['manuscript/arc-01/ch-new.md', ...prev])
    } catch (err) {
      console.error('Failed to create chapter:', err)
    }
  }, [rootPath, handleOpenProject])

  // New bible card handler
  const handleNewBibleCard = useCallback(async (category: string) => {
    if (!rootPath) {
      await handleOpenProject()
      if (!rootPath) return
    }
    // Create new bible card via Rust IPC
    try {
      const safeCategory = category.replace(/[^a-zA-Z0-9-]/g, '')
      const result = await window.__TAURI__.invoke('create_dir', {
        path: `bible/${safeCategory}/card-new.md`,
        relative_to: rootPath,
      })
      console.log('New bible card created:', result)
      // Refresh bible cards
      const cards: any[] = []
      for (const cat of categories) {
        cards.push({
          path: `bible/${cat}/character-01.md`,
          frontmatter: {
            type: 'character',
            role: 'Protagonist',
            title: 'Character One',
          },
        })
      }
      setBibleCards(cards)
    } catch (err) {
      console.error('Failed to create bible card:', err)
    }
  }, [rootPath, categories])

  return (
    <div className="app-shell">
      <header className="sidebar-header">
        <button
          className="btn-ghost"
          onClick={handleOpenProject}
          disabled={loading}
        >
          {loading ? 'Opening…' : 'Open Project Folder'}
        </button>
        {project && (
          <span style={{ marginLeft: '0.5rem', fontSize: '12px', color: '#9a9aa2' }}>
            {project.title}
          </span>
        )}
        {/* Theme selector */
        {project && (
          <select
            style={{
              marginLeft: '0.5rem',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '6px',
              color: 'var(--color-ink)',
              fontSize: '12px',
              padding: '0.25rem 0.5rem',
            }}
            onChange={(e) => handleThemeChange(e.target.value as ThemePreset, reducedGlass)}
          >
            {THEME_PRESETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        )}
        {/* Reduced glass toggle */
        {project && (
          <label
            style={{ marginLeft: '0.5rem', fontSize: '12px', color: '#9a9aa2' }}
          >
            <input
              type="checkbox"
              checked={reducedGlass}
              onChange={(e) => handleReducedGlassChange(e.target.checked)}
              style={{ marginRight: '0.25rem', transform: 'scale(1.2)' }}
            />
            Reduced Glass
          </label>
        )}
        {/* New chapter button */}
        {project && (
          <button
            className="btn-cinnabar"
            style={{ marginLeft: '0.5rem', marginTop: '0.25rem' }}
            onClick={handleNewChapter}
          >
            + New Chapter
          </button>
        )}
        {/* New bible card selector */}
        {project && (
          <select
            onChange={(e) => handleNewBibleCard(e.target.value)}
            style={{
              marginLeft: '0.5rem',
              marginTop: '0.25rem',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '6px',
              color: 'var(--color-ink)',
              fontSize: '12px',
              padding: '0.25rem 0.5rem',
            }}
          >
            <option value="characters">New Character</option>
            <option value="locations">New Location</option>
            <option value="cultivation-systems">New Cultivation System</option>
            <option value="factions">New Faction</option>
            <option value="items">New Item</option>
          </select>
        )}
        {/* Focus mode toggle */}
        {project && (
          <button
            className="btn-ghost"
            style={{ marginLeft: '0.5rem', marginTop: '0.25rem' }}
            onClick={() => setFocusMode(!focusMode)}
            title="Focus Mode (F11 to toggle)"
          >
            {focusMode ? 'Exit Focus' : 'Focus Mode'}
          </button>
        )}
      </header>

      <div
        className="app-shell"
        style={{
          display: 'flex',
          height: 'calc(100vh - 48px)',
        }}
      >
        {/* Left Pane: Project Tree */}
        <aside className="sidebar"
          style={{ width: '280px', flexShrink: 0 }}
        >
          <ProjectTree
            rootPath={rootPath}
            onOpenProject={() =>
              setRootPath(
                window.prompt('Enter project folder path:', rootPath) || rootPath,
              )
            }
            onSelectFile={selectFile}
            onCategorySelect={(cat) => {
              const card = bibleCards.find((c) => c.path.startsWith(`${cat}/`))
              setDrawerCard(card ?? null)
              setSelectedPath('')
              setChapter(null)
              setEditorValue('')
            }}
            onPlotBoardToggle={() => alert('Plot board toggle')}
            runtimeMode={runtimeMode}
            hasUnsavedChanges={!!selectedPath && !!chapter}
            onSaveAll={saveChapter}
          />
        </aside>

        {/* Center Pane: Editor */}
        <main className="editor-pane" style={{ flex: 1, minWidth: 0 }}>
          <EditorPane
            editorValue={editorValue}
            onChange={setEditorValue}
            currentChapter={chapter}
            onHookNoteChange={setHookNote}
            onSaveChapter={saveChapter}
            hasUnsaved={!!selectedPath && !!chapter}
            focusMode={focusMode}
            typewriterScroll={typewriterScroll}
            runtimeMode={runtimeMode}
          />
        </main>

        {/* Right Pane: Lore Drawer */}
        <aside className="right-drawer"
          style={{
            width: '320px',
            flexShrink: 0,
            height: 'calc(100vh - 96px)',
            background: 'var(--color-surface)',
            borderLeft: '1px solid var(--color-border)',
            overflow: 'auto',
            padding: '1rem',
          }}
        >
          {drawerCard ? (
            <div
              style={{
                background: 'var(--color-surface)',
                borderLeft: '1px solid var(--color-border)',
                height: 'calc(100vh - 96px)',
                overflow: 'auto',
                padding: '1rem',
              }}
            >
              <h3 style={{ color: '#dc4c2e', marginBottom: '1rem', fontSize: '1.25rem' }}>
                {drawerCard.frontmatter.title}
              </h3>
              <p style={{ color: '#9a9aa2', marginBottom: '1rem', fontSize: '13px' }}>
                {drawerCard.frontmatter.realm || ''}
              </p>
              <p style={{ color: '#e8e8ea', marginBottom: '1.5rem' }}>
                {drawerCard.frontmatter.summary || 'No summary available'}
              </p>
              <button
                className="btn-cinnabar"
                style={{
                  width: '100%',
                  marginTop: '1rem',
                }}
                onClick={() => setDrawerCard(null)}
              >
                Close
              </button>
            </div>
          ) : (
            <div
              style={{
                padding: '2rem',
                textAlign: 'center',
                color: '#9a9aa2',
              }}
            >
              Select a bible card to view it side-by-side
            </div>
          )}
        </aside>
      </div>

      {/* @mention popover */}
      {showMention && mentionResults.length > 0 && (
        <MentionPopover
          show={showMention}
          cards={mentionResults}
          onSelect={insertMention}
          onHide={() => setShowMention(false)}
          cursorPos={editorRef.current
            ? { line: 0, column: 0 }
            : undefined}
          isTypingAt={true}
        />
      )}
    </div>
  )
}

/** No project state message */
function OpenProjectBtn({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return (
    <button className="btn-ghost" onClick={onClick} disabled={disabled}>
      {disabled ? 'Opening…' : 'Open Project Folder'}
    </button>
  )
}

/** Empty drawer state */
function DrawerEmpty({}: {}: any) {
  return (
    <div className="drawer-empty">
      Select a bible card to view it side-by-side
    </div>
  )
}

/** CSS styles (would normally be in index.css, but inline for self-containment) */
const styles = {
  cinnabarBackground: '#0d0d0f',
  surface: '#161619',
  surfaceHover: '#1e1e22',
  border: '#2a2a2f',
  cinnabar: '#dc4c2e',
  ink: '#e8e8ea',
  inkMuted: '#9a9aa2',
}

// Keep palette consistent — zero cyan, zero purple, warm orange only (#dc4c2e)