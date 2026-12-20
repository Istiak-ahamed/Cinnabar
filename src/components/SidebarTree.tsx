import {
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Download,
  FileText,
  FolderOpen,
  GitBranch,
  Layers,
  LayoutGrid,
  Map as MapIcon,
  Network,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import React, { useState } from 'react'
import { pickVaultFolder } from '../lib/storage'
import { THEME_PRESETS, type ThemePreset } from '../lib/theme'
import { LORE_CATEGORIES, type ActiveView, type SceneStatus } from '../lib/types'
import { useVaultStore } from '../store/useVaultStore'

const STATUS_COLOR: Record<SceneStatus, string> = {
  outline: '#6e6e78',
  draft: '#d98a2b',
  revision: '#dc4c2e',
  polished: '#3b8c6e',
}

export const SidebarTree: React.FC = () => {
  const project = useVaultStore((s) => s.project)
  const runtimeMode = useVaultStore((s) => s.runtimeMode)
  const order = useVaultStore((s) => s.order)
  const scenes = useVaultStore((s) => s.scenes)
  const loreCards = useVaultStore((s) => s.loreCards)
  const activeView = useVaultStore((s) => s.activeView)
  const activeTabPath = useVaultStore((s) => s.activeTabPath)
  const theme = useVaultStore((s) => s.theme)
  const reducedGlass = useVaultStore((s) => s.reducedGlass)

  const setActiveView = useVaultStore((s) => s.setActiveView)
  const openFileInTab = useVaultStore((s) => s.openFileInTab)
  const openVault = useVaultStore((s) => s.openVault)
  const createVolume = useVaultStore((s) => s.createVolume)
  const createChapter = useVaultStore((s) => s.createChapter)
  const createScene = useVaultStore((s) => s.createScene)
  const deleteScene = useVaultStore((s) => s.deleteScene)
  const saveOrder = useVaultStore((s) => s.saveOrder)
  const setTheme = useVaultStore((s) => s.setTheme)
  const toggleReducedGlass = useVaultStore((s) => s.toggleReducedGlass)
  const setQuickSwitcherOpen = useVaultStore((s) => s.setQuickSwitcherOpen)

  const [collapsedVols, setCollapsedVols] = useState<Record<string, boolean>>({})
  const [collapsedChs, setCollapsedChs] = useState<Record<string, boolean>>({})
  const [dragScene, setDragScene] = useState<{ path: string; volId: string; chId: string } | null>(null)

  const sceneMap = new Map(scenes.map((s) => [s.path, s]))
  const totalWords = scenes.reduce((sum, s) => sum + s.wordCount, 0)

  const handleOpenFolder = async () => {
    const picked = await pickVaultFolder()
    if (picked) await openVault(picked, true)
  }

  const handleDropOnScene = async (targetVolId: string, targetChId: string, targetIdx: number) => {
    if (!dragScene) return
    const nextVolumes = order.volumes.map((v) => ({
      ...v,
      chapters: v.chapters.map((c) => ({
        ...c,
        scenes: c.scenes.filter((p) => p !== dragScene.path),
      })),
    }))
    const destVol = nextVolumes.find((v) => v.id === targetVolId)
    const destCh = destVol?.chapters.find((c) => c.id === targetChId)
    if (destCh) {
      destCh.scenes.splice(targetIdx, 0, dragScene.path)
      await saveOrder({ volumes: nextVolumes })
    }
    setDragScene(null)
  }

  const navItems: Array<{ id: ActiveView; label: string; icon: React.ReactNode }> = [
    { id: 'editor', label: 'Manuscript', icon: <FileText size={14} /> },
    { id: 'architecture', label: 'Story Architecture', icon: <Compass size={14} /> },
    { id: 'bible', label: 'World Bible', icon: <BookOpen size={14} /> },
    { id: 'plot', label: 'Plot Board', icon: <LayoutGrid size={14} /> },
    { id: 'canvas', label: 'Spatial Canvas', icon: <Layers size={14} /> },
    { id: 'graph', label: 'Lore Graph', icon: <Network size={14} /> },
    { id: 'relationships', label: 'Relationships', icon: <Users size={14} /> },
    { id: 'maps', label: 'World Maps', icon: <MapIcon size={14} /> },
    { id: 'timeline', label: 'Timelines', icon: <Clock size={14} /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={14} /> },
    { id: 'export', label: 'Export & Git', icon: <Download size={14} /> },
  ]

  return (
    <aside
      style={{
        width: 268,
        flexShrink: 0,
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Brand / Project Header */}
      <div style={{ padding: '0.85rem 0.9rem', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: 'var(--color-cinnabar)', display: 'inline-block' }} />
            <span style={{ fontWeight: 700, fontSize: 13, letterSpacing: '0.03em' }}>
              {project?.title || 'Cinnabar Studio'}
            </span>
          </div>
          <span
            style={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: '0.06em',
              padding: '2px 5px',
              borderRadius: 4,
              background: 'var(--color-surface-hover)',
              color: runtimeMode === 'tauri' ? 'var(--color-jade)' : 'var(--color-amber)',
            }}
          >
            {runtimeMode === 'tauri' ? 'DISK' : 'DEMO'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-ink-muted)', marginBottom: 8 }}>
          <span>{totalWords.toLocaleString()} words</span>
          <span>{loreCards.length} lore cards</span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" onClick={() => setQuickSwitcherOpen(true)} className="btn-ghost" style={{ flex: 1, justifyContent: 'center', fontSize: 11, padding: '0.3rem 0.5rem' }}>
            <Search size={12} /> Jump (Ctrl+O)
          </button>
          {runtimeMode === 'tauri' && (
            <button type="button" onClick={() => void handleOpenFolder()} className="btn-ghost" style={{ padding: '0.3rem 0.45rem' }} title="Open Novel Folder">
              <FolderOpen size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Studio Views Navigation */}
      <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--color-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        {navItems.map((item) => {
          const active = activeView === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '0.34rem 0.5rem',
                borderRadius: 5,
                border: 'none',
                cursor: 'pointer',
                fontSize: 11.5,
                fontWeight: active ? 600 : 400,
                textAlign: 'left',
                background: active ? 'rgba(220,76,46,0.14)' : 'transparent',
                color: active ? 'var(--color-cinnabar)' : 'var(--color-ink-muted)',
              }}
            >
              {item.icon}
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Scrollable Manuscript Tree & Lore Summary */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.6rem 0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.2rem 0.4rem 0.4rem' }}>
          <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-ink-muted)' }}>
            Manuscript
          </span>
          <button
            type="button"
            onClick={() => {
              const title = window.prompt('New volume title:', `Volume ${order.volumes.length + 1}`)
              if (title?.trim()) void createVolume(title.trim())
            }}
            style={{ background: 'none', border: 'none', color: 'var(--color-ink-muted)', cursor: 'pointer', padding: 2 }}
            title="New Volume"
          >
            <Plus size={13} />
          </button>
        </div>

        {order.volumes.map((vol) => {
          const vCollapsed = collapsedVols[vol.id]
          return (
            <div key={vol.id} style={{ marginBottom: 6 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.28rem 0.35rem',
                  borderRadius: 5,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--color-ink)',
                }}
                onClick={() => setCollapsedVols((s) => ({ ...s, [vol.id]: !s[vol.id] }))}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
                  {vCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{vol.title}</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    const t = window.prompt('New chapter title:', `Chapter ${vol.chapters.length + 1}`)
                    if (t?.trim()) void createChapter(vol.id, t.trim())
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--color-ink-muted)', cursor: 'pointer', padding: 2 }}
                  title="Add Chapter"
                >
                  <Plus size={12} />
                </button>
              </div>

              {!vCollapsed && (
                <div style={{ paddingLeft: 10 }}>
                  {vol.chapters.map((ch) => {
                    const cCollapsed = collapsedChs[ch.id]
                    const chWords = ch.scenes.reduce((sum, p) => sum + (sceneMap.get(p)?.wordCount || 0), 0)
                    return (
                      <div key={ch.id} style={{ marginBottom: 4 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.24rem 0.35rem',
                            cursor: 'pointer',
                            fontSize: 11.5,
                            color: 'var(--color-ink-muted)',
                          }}
                          onClick={() => setCollapsedChs((s) => ({ ...s, [ch.id]: !s[ch.id] }))}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}>
                            {cCollapsed ? <ChevronRight size={11} /> : <ChevronDown size={11} />}
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.title}</span>
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                            <span style={{ fontSize: 10, opacity: 0.7 }}>{chWords}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                const t = window.prompt('New scene title:', 'Untitled Scene')
                                if (t?.trim()) void createScene(vol.id, ch.id, t.trim())
                              }}
                              style={{ background: 'none', border: 'none', color: 'var(--color-ink-muted)', cursor: 'pointer', padding: 1 }}
                              title="Add Scene"
                            >
                              <Plus size={11} />
                            </button>
                          </span>
                        </div>

                        {!cCollapsed && (
                          <div style={{ paddingLeft: 12 }}>
                            {ch.scenes.map((sPath, sIdx) => {
                              const sc = sceneMap.get(sPath)
                              if (!sc) return null
                              const active = activeTabPath === sc.path && activeView === 'editor'
                              return (
                                <div
                                  key={sc.path}
                                  draggable
                                  onDragStart={() => setDragScene({ path: sc.path, volId: vol.id, chId: ch.id })}
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={() => void handleDropOnScene(vol.id, ch.id, sIdx)}
                                  onClick={(e) => openFileInTab('scene', sc.path, sc.frontmatter.title, e.ctrlKey || e.metaKey)}
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '0.28rem 0.45rem',
                                    borderRadius: 5,
                                    cursor: 'pointer',
                                    fontSize: 12,
                                    background: active ? 'rgba(220,76,46,0.14)' : 'transparent',
                                    color: active ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                                    borderLeft: active ? '2px solid var(--color-cinnabar)' : '2px solid transparent',
                                  }}
                                >
                                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                                    <span
                                      style={{
                                        width: 6,
                                        height: 6,
                                        borderRadius: '50%',
                                        background: STATUS_COLOR[sc.frontmatter.status] || '#6e6e78',
                                        flexShrink: 0,
                                      }}
                                      title={sc.frontmatter.status}
                                    />
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {sc.frontmatter.title}
                                    </span>
                                  </span>
                                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                                    <span style={{ fontSize: 10, opacity: 0.6 }}>{sc.wordCount}</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        if (window.confirm(`Delete scene "${sc.frontmatter.title}"?`)) {
                                          void deleteScene(sc.path)
                                        }
                                      }}
                                      style={{ background: 'none', border: 'none', color: 'var(--color-ink-muted)', cursor: 'pointer', opacity: 0.5, padding: 1 }}
                                      title="Delete scene"
                                    >
                                      <Trash2 size={10} />
                                    </button>
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}

        {/* World Bible Quick Counts */}
        <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--color-border)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-ink-muted)', padding: '0 0.4rem 0.35rem' }}>
            Story Bible
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            {LORE_CATEGORIES.map((cat) => {
              const count = loreCards.filter((c) => c.category === cat.id).length
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveView('bible')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'none',
                    border: 'none',
                    padding: '0.24rem 0.4rem',
                    borderRadius: 4,
                    cursor: 'pointer',
                    color: 'var(--color-ink-muted)',
                    fontSize: 11,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: cat.color }} />
                    {cat.label}
                  </span>
                  <span style={{ opacity: 0.65 }}>{count}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Footer Theme Controls */}
      <div style={{ padding: '0.55rem 0.7rem', borderTop: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <select
          className="cinnabar-select"
          value={theme}
          onChange={(e) => setTheme(e.target.value as ThemePreset)}
          style={{ flex: 1, fontSize: 11, padding: '0.28rem 0.4rem' }}
          aria-label="Theme preset"
        >
          {THEME_PRESETS.map((t) => (
            <option key={t.id} value={t.id}>{t.label}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={toggleReducedGlass}
          className="btn-ghost"
          style={{ padding: '0.28rem 0.45rem', fontSize: 10, borderColor: reducedGlass ? 'var(--color-cinnabar)' : undefined }}
          title="Toggle reduced glass"
        >
          <GitBranch size={11} />
        </button>
      </div>
    </aside>
  )
}
