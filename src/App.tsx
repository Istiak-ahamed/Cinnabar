import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { storage } from './lib/storage'
import type { BibleCard, Chapter, ProjectMeta } from './lib/storage'
import { THEME_PRESETS, applyTheme, ThemePreset } from './lib/theme'

const MENTION_TRIGGER = '@'

function App() {
  const [rootPath, setRootPath] = useState<string>('')
  const [project, setProject] = useState<ProjectMeta | null>(null)
  const [files, setFiles] = useState<string[]>([])
  const [selectedPath, setSelectedPath] = useState<string>('')
  const [chapter, setChapter] = useState<Chapter | null>(null)
  const [bibleCards, setBibleCards] = useState<BibleCard[]>([])
  const [drawerCard, setDrawerCard] = useState<BibleCard | null>(null)
  const [editorValue, setEditorValue] = useState('')
  const [wordCount, setWordCount] = useState(0)
  const [hookNote, setHookNote] = useState('')
  const [mentionResults, setMentionResults] = useState<BibleCard[]>([])
  const [showMention, setShowMention] = useState(false)
  const [loading, setLoading] = useState(false)
  const [currentTheme, setCurrentTheme] = useState<ThemePreset>('dark')
  const [reducedGlass, setReducedGlass] = useState(false)

  const editorRef = useRef<HTMLTextAreaElement>(null)

  const categories = useMemo(
    () => ['characters', 'locations', 'cultivation-systems', 'factions', 'items'],
    [],
  )

  useEffect(() => {
    applyTheme(currentTheme, reducedGlass)
  }, [currentTheme, reducedGlass])

  // ------------------------------------------------------------------
  // Project lifecycle
  // ------------------------------------------------------------------
  const openProject = useCallback(async () => {
    let path = rootPath
    if (typeof window !== 'undefined') {
      path = window.prompt('Enter project folder path:', rootPath) || rootPath
    }
    if (!path) return
    setRootPath(path)
    await loadProject(path)
  }, [rootPath])

  const loadProject = useCallback(async (path: string) => {
    setLoading(true)
    try {
      setFiles(await storage.listProject(path))
      const meta = await storage.readProjectJson(path)
      setProject(meta)
      // index bible cards for @mention search
      const cards: BibleCard[] = []
      for (const cat of categories) {
        for (const f of files) {
          if (f.startsWith(`bible/${cat}/`) && f.endsWith('.md')) {
            const card = await storage.readBibleCard(path, cat, f.slice(`bible/${cat}/`.length))
            if (card) cards.push(card)
          }
        }
      }
      setBibleCards(cards)
    } finally {
      setLoading(false)
    }
  }, [files, categories])

  // ------------------------------------------------------------------
  // File selection
  // ------------------------------------------------------------------
  const selectFile = useCallback(async (filePath: string) => {
    setSelectedPath(filePath)
    setDrawerCard(null)
    if (filePath.startsWith('manuscript/') && filePath.endsWith('.md')) {
      const ch = await storage.readChapter(rootPath, filePath.slice('manuscript/'.length))
      setChapter(ch)
      if (ch) {
        setEditorValue(ch.raw)
        setWordCount(ch.body.split(/\s+/).filter(Boolean).length)
        setHookNote(ch.frontmatter.hookNote || '')
      }
    } else if (filePath.startsWith('bible/')) {
      const parts = filePath.slice('bible/'.length).split('/')
      const cat = parts[0]
      const filename = parts.slice(1).join('/')
      const card = await storage.readBibleCard(rootPath, cat, filename)
      setChapter(null)
      setEditorValue('')
      setDrawerCard(card ?? null)
    } else {
      setChapter(null)
      setEditorValue('')
    }
  }, [rootPath])

  // ------------------------------------------------------------------
  // Editor changes
  // ------------------------------------------------------------------
  const handleEditorChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value
      setEditorValue(val)
      const body = extractBody(val)
      setWordCount(body.split(/\s+/).filter(Boolean).length)
      scanMention(val)
    },
    [],
  )

  const handleHookChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setHookNote(e.target.value)
    },
    [],
  )

  const saveChapter = useCallback(async () => {
    if (!selectedPath || !chapter) return
    const raw = stringifyChapter(editorValue, hookNote, chapter.frontmatter)
    await storage.writeChapter(rootPath, selectedPath.slice('manuscript/'.length), raw)
  }, [selectedPath, chapter, editorValue, hookNote, rootPath])

  // ------------------------------------------------------------------
  // @mention autocomplete
  // ------------------------------------------------------------------
  const scanMention = useCallback((text: string) => {
    const cursor = editorRef.current ? editorRef.current.selectionStart : 0
    const before = text.slice(0, cursor)
    const triggerIdx = before.lastIndexOf(MENTION_TRIGGER)
    if (triggerIdx === -1) {
      setShowMention(false)
      return
    }
    const query = before.slice(triggerIdx + 1).trim()
    if (!query) {
      setShowMention(false)
      return
    }
    const results = bibleCards.filter(
      (c) =>
        c.frontmatter.type === 'character' ||
        c.frontmatter.type === 'location' ||
        c.frontmatter.type === 'faction' ||
        c.frontmatter.type === 'cultivation-system' ||
        c.frontmatter.type === 'item',
    ).filter(
      (c) =>
        c.path.toLowerCase().includes(query.toLowerCase()) ||
        (c.frontmatter as any).traits?.some((t: string) =>
          t.toLowerCase().includes(query.toLowerCase()),
        ) ||
        c.frontmatter.role?.toLowerCase().includes(query.toLowerCase()),
    )
    setMentionResults(results.slice(0, 8))
    setShowMention(results.length > 0)
  }, [bibleCards])

  const insertMention = useCallback(
    (card: BibleCard) => {
      const el = editorRef.current
      if (!el) return
      const val = editorValue
      const cursor = el.selectionStart ?? 0
      const before = val.slice(0, cursor)
      const triggerIdx = before.lastIndexOf(MENTION_TRIGGER)
      if (triggerIdx === -1) return
      const prefix = before.slice(0, triggerIdx)
      const after = val.slice(cursor)
      const mention = `{@${card.path}}`
      setEditorValue(`${prefix}${mention} ${after}`)
      setShowMention(false)
      // move cursor after inserted mention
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

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  const extractBody = useCallback((raw: string) => {
    const parts = raw.split('\n---\n')
    return parts.length > 2 ? parts.slice(2).join('\n---\n') : raw
  }, [])

  const stringifyChapter = useCallback(
    (raw: string, hookNote: string, fm: Chapter['frontmatter']) => {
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

  const cardLabel = useCallback((card: BibleCard) => {
    const fm = card.frontmatter as any
    return fm.role || fm.type || card.path.split('/').pop() || card.path
  }, [])

  useEffect(() => {
    if (rootPath) {
      loadProject(rootPath)
    }
  }, [rootPath, loadProject])

  useEffect(() => {
    if (drawerCard) {
      const el = editorRef.current
      if (el) el.focus()
    }
  }, [drawerCard])

  return (
    <div className="app-shell">
      <header className="sidebar-header" style={{ display: 'flex', flexDirection: 'column', gap: '0.5iraem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <button className="btn-ghost" onClick={openProject} disabled={loading}>
            {loading ? 'Opening…' : 'Open Project Folder'}
          </button>
          <select
            value={currentTheme}
            onChange={(e) => setCurrentTheme(e.target.value as ThemePreset)}
            style={{
              background: 'var(--color-surface)',
              color: 'var(--color-ink)',
              border: '1px solid var(--color-border)',
              borderRadius: '4px',
              padding: '0.25rem 0.5rem',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            {THEME_PRESETS.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', fontSize: '11px', color: 'var(--color-ink-muted)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={reducedGlass}
              onChange={(e) => setReducedGlass(e.target.checked)}
              style={{ cursor: 'pointer' }}
            />
            Reduced Glass
          </label>
          {project && (
            <span style={{ fontSize: '12px', color: 'var(--color-ink)', fontWeight: 500 }}>
              {project.title}
            </span>
          )}
        </div>
      </header>

      <aside className="sidebar">
        <div style={{ padding: '0.75rem 1.25rem', fontWeight: 600, fontSize: '13px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Manuscript
        </div>
        {files
          .filter((f) => f.startsWith('manuscript/'))
          .map((f) => (
            <div
              key={f}
              className={`sidebar-item ${selectedPath === f ? 'active' : ''}`}
              onClick={() => selectFile(f)}
            >
              {f.split('/').pop()}
            </div>
          ))}
        <div style={{ padding: '0.5rem 1.25rem', fontWeight: 600, fontSize: '13px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.5rem' }}>
          Story Bible
        </div>
        {categories.map((cat) => (
          <div
            key={cat}
            className={`sidebar-item ${drawerCard?.path?.startsWith(cat) ? 'active' : ''}`}
            onClick={() => {
              const card = bibleCards.find((c) => c.path.startsWith(`${cat}/`))
              setDrawerCard(card ?? null)
              setSelectedPath('')
              setChapter(null)
              setEditorValue('')
            }}
          >
            {cat} <span className="count">{bibleCards.filter((c) => c.path.startsWith(`${cat}/`)).length}</span>
          </div>
        ))}
        <div style={{ padding: '0.5rem 1.25rem', fontWeight: 600, fontSize: '13px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.5rem' }}>
          Plot Board
        </div>
      </aside>

      <main className="editor-pane">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 2.5rem 0.5rem', borderBottom: '1px solid #2a2a2f' }}>
          <span style={{ fontSize: '12px', color: '#9a9aa2', fontFamily: 'monospace' }}>
            {selectedPath || 'No chapter selected'}
          </span>
          <span style={{ marginLeft: 'auto', fontSize: '12px', color: '#dc4c2e', fontWeight: 600 }}>
            {wordCount} words
          </span>
        </div>
        <textarea
          ref={editorRef}
          className="editor"
          placeholder="Begin your chapter here… Type @ to mention a bible card."
          value={editorValue}
          onChange={handleEditorChange}
          spellCheck={false}
        />
        <div className="hook-field">
          <div style={{ fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#9a9aa2', marginBottom: '0.25rem' }}>
            Chapter Hook Note
          </div>
          <textarea
            value={hookNote}
            onChange={handleHookChange}
            rows={3}
            placeholder="Hook note for this chapter…"
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              color: '#e8e8ea',
              fontSize: '14px',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
          />
        </div>
        <button className="btn-cinnabar" style={{ margin: '1rem 2.5rem' }} onClick={saveChapter} disabled={!selectedPath}>
          Save Chapter
        </button>
        {showMention && mentionResults.length > 0 && (
          <div style={{
            position: 'absolute',
            background: '#161619',
            border: '1px solid #2a2a2f',
            borderRadius: '6px',
            marginTop: '4px',
            zIndex: 50,
            maxHeight: '200px',
            overflow: 'auto',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)',
          }}>
            {mentionResults.map((card) => (
              <div
                key={card.path}
                style={{
                  padding: '0.6rem 1rem',
                  cursor: 'pointer',
                  fontSize: '13px',
                  color: '#e8e8ea',
                  borderBottom: '1px solid #2a2a2f',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#1e1e22' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
                onClick={() => insertMention(card)}
              >
                {cardLabel(card)} <span style={{ float: 'right', fontSize: '11px', opacity: 0.6 }}>{card.frontmatter.type}</span>
              </div>
            ))}
          </div>
        )}
      </main>

      <aside className="right-drawer">
        {drawerCard ? (
          <div className="card-view">
            <button
              className="btn-ghost"
              onClick={() => { setDrawerCard(null); setSelectedPath(''); setChapter(null); setEditorValue('') }}
              style={{ position: 'absolute', top: '0.75rem', right: '1rem', fontSize: '11px', padding: '0.25rem 0.5rem' }}
            >
              Close
            </button>
            <div className="card-title">{cardLabel(drawerCard)}</div>
            <div className="card-field">
              <span className="card-label">Type</span>
              <p className="card-value">{(drawerCard.frontmatter as any).type || 'card'}</p>
            </div>
            <div className="card-field">
              <span className="card-label">Content</span>
              <p className="card-value">{drawerCard.body || '(empty)'}</p>
            </div>
            <div className="card-field">
              <span className="card-label">Path</span>
              <p className="card-value" style={{ fontSize: '11px', color: '#9a9aa2', fontFamily: 'monospace' }}>{drawerCard.path}</p>
            </div>
          </div>
        ) : (
          <div className="drawer-empty">Select a bible card to view it side-by-side</div>
        )}
      </aside>
    </div>
  )
}

export default App
