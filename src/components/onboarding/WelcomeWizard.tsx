import React, { useEffect, useState } from 'react'
import { pickVaultFolder } from '../../lib/storage'
import { THEME_PRESETS } from '../../lib/theme'
import { useVaultStore } from '../../store/useVaultStore'
import type { WorkflowPreset } from './types'
import { useOnboarding } from './useOnboarding'

const WORKFLOWS: Array<{ id: WorkflowPreset; title: string; desc: string }> = [
  { id: 'all', title: 'Balanced Studio', desc: 'All 11 views surfaced evenly for exploring everything.' },
  { id: 'novelist', title: 'Pure Novelist / Pantser', desc: 'Manuscript Editor, Focus Mode, Sprint Timer & Snapshots.' },
  { id: 'planner', title: 'Architect / Outliner', desc: 'Story Architecture, Plot Board, Timeline & Spatial Canvas.' },
  { id: 'worldbuilder', title: 'Worldbuilder (Fantasy / Xianxia)', desc: '10-module World Bible, Lore Graph, Relationships & Maps.' },
]

export const WelcomeWizard: React.FC = () => {
  const wizardOpen = useOnboarding((s) => s.wizardOpen)
  const selectedWorkflow = useOnboarding((s) => s.selectedWorkflow)
  const setWorkflow = useOnboarding((s) => s.setWorkflow)
  const startTour = useOnboarding((s) => s.startTour)
  const skipTour = useOnboarding((s) => s.skipTour)
  const closeWizard = useOnboarding((s) => s.closeWizard)

  const theme = useVaultStore((s) => s.theme)
  const reducedGlass = useVaultStore((s) => s.reducedGlass)
  const setTheme = useVaultStore((s) => s.setTheme)
  const toggleReducedGlass = useVaultStore((s) => s.toggleReducedGlass)
  const openVault = useVaultStore((s) => s.openVault)
  const createDemoVault = useVaultStore((s) => s.createDemoVault)
  const updateProjectMeta = useVaultStore((s) => s.updateProjectMeta)
  const runtimeMode = useVaultStore((s) => s.runtimeMode)

  const [step, setStep] = useState(1)
  const [choice, setChoice] = useState<'showcase' | 'new' | 'open'>('showcase')
  const [newTitle, setNewTitle] = useState('Untitled Novel')
  const [newAuthor, setNewAuthor] = useState('Author')
  const [newGenre, setNewGenre] = useState('Xianxia / Epic Fantasy')
  const [runTourAfter, setRunTourAfter] = useState(true)

  useEffect(() => {
    if (!wizardOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skipTour()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wizardOpen, skipTour])

  if (!wizardOpen) return null

  const handleFinish = async () => {
    if (choice === 'showcase') {
      await createDemoVault()
      startTour()
      return
    }
    if (choice === 'open') {
      const picked = await pickVaultFolder()
      if (picked) {
        await openVault(picked, false)
        closeWizard(true)
      }
      return
    }
    // Create new novel
    if (runtimeMode === 'tauri') {
      const picked = await pickVaultFolder()
      if (!picked) return
      await openVault(picked, true)
    } else {
      await createDemoVault()
    }
    await updateProjectMeta({
      title: newTitle.trim() || 'Untitled Novel',
      author: newAuthor.trim() || 'Author',
      genre: newGenre,
    })
    if (runTourAfter) startTour()
    else closeWizard(true)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Cinnabar Studio"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'var(--color-background)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 740,
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 14,
          padding: '2rem 2.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.4rem',
          boxShadow: '0 24px 64px rgba(0,0,0,0.45)',
        }}
      >
        {/* Header Seal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--color-cinnabar)' }} />
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', color: 'var(--color-cinnabar)' }}>
              CINNABAR STUDIO
            </span>
          </div>
          <button type="button" className="btn-ghost" style={{ fontSize: 11 }} onClick={skipTour}>
            Skip setup
          </button>
        </div>

        {/* Step Body */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ margin: 0, fontSize: 28, fontFamily: 'var(--font-serif)' }}>Your world belongs on your disk.</h1>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--color-ink-muted)', lineHeight: 1.65 }}>
              A quiet, offline-first writing studio for long-form novelists, serial authors, and worldbuilders. No accounts. No cloud lock-in. No AI rewriting your prose.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginTop: 6 }}>
              {[
                ['Plain Markdown', 'Human-readable .md + .json folders you own forever.'],
                ['11 Connected Views', 'Manuscript, Bible, Plot Board, Graph, Maps & Exports.'],
                ['Built for Long Books', 'Atomic autosave, snapshots, backlinks & zero lag.'],
              ].map(([t, d]) => (
                <div key={t} style={{ background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '0.85rem' }}>
                  <strong style={{ fontSize: 12.5, display: 'block', marginBottom: 4 }}>{t}</strong>
                  <span style={{ fontSize: 11.5, color: 'var(--color-ink-muted)' }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ margin: 0, fontSize: 24, fontFamily: 'var(--font-serif)' }}>Set the paper and ink.</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-ink-muted)' }}>
              Every theme updates live right now. Switch anytime from the sidebar footer.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {THEME_PRESETS.map((t) => {
                const active = theme === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.85rem',
                      borderRadius: 10,
                      cursor: 'pointer',
                      background: t.tokens.background,
                      color: t.tokens.ink,
                      border: `2px solid ${active ? 'var(--color-cinnabar)' : t.tokens.border}`,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{t.label}</div>
                    <div style={{ fontSize: 11.5, fontFamily: 'var(--font-serif)', opacity: 0.8 }}>
                      Rain turned the slate steps into black mirrors…
                    </div>
                  </button>
                )
              })}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
              <input type="checkbox" checked={reducedGlass} onChange={toggleReducedGlass} />
              Reduced Glass (100% solid surfaces)
            </label>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ margin: 0, fontSize: 24, fontFamily: 'var(--font-serif)' }}>Tailor your starting focus.</h1>
            <p style={{ margin: 0, fontSize: 13.5, color: 'var(--color-ink-muted)' }}>
              Every tool stays unlocked—this just picks the focus that matches your rhythm.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {WORKFLOWS.map((w) => {
                const active = selectedWorkflow === w.id
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWorkflow(w.id)}
                    style={{
                      textAlign: 'left',
                      padding: '0.9rem',
                      borderRadius: 10,
                      cursor: 'pointer',
                      background: active ? 'rgba(220,76,46,0.12)' : 'var(--color-background)',
                      color: 'var(--color-ink)',
                      border: `1.5px solid ${active ? 'var(--color-cinnabar)' : 'var(--color-border)'}`,
                    }}
                  >
                    <strong style={{ fontSize: 13, display: 'block', marginBottom: 4 }}>{w.title}</strong>
                    <span style={{ fontSize: 11.5, color: 'var(--color-ink-muted)' }}>{w.desc}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {step === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <h1 style={{ margin: 0, fontSize: 24, fontFamily: 'var(--font-serif)' }}>Open a story world.</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                onClick={() => setChoice('showcase')}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: choice === 'showcase' ? 'rgba(220,76,46,0.12)' : 'var(--color-background)',
                  color: 'var(--color-ink)',
                  border: `1.5px solid ${choice === 'showcase' ? 'var(--color-cinnabar)' : 'var(--color-border)'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Explore &ldquo;Sunken Ink&rdquo; Showcase</strong>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-cinnabar)', textTransform: 'uppercase' }}>Best for First Launch</span>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--color-ink-muted)', marginTop: 3 }}>
                  Loads the interconnected sample vault and launches the 60-second spotlight tour.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setChoice('new')}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: choice === 'new' ? 'rgba(220,76,46,0.12)' : 'var(--color-background)',
                  color: 'var(--color-ink)',
                  border: `1.5px solid ${choice === 'new' ? 'var(--color-cinnabar)' : 'var(--color-border)'}`,
                }}
              >
                <strong>Create a New Novel</strong>
                <div style={{ fontSize: 11.5, color: 'var(--color-ink-muted)', marginTop: 3 }}>
                  Pick a folder on disk and initialize your project metadata.
                </div>
              </button>

              {choice === 'new' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: '0.75rem', background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 8 }}>
                  <input className="cinnabar-input" placeholder="Novel title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                  <input className="cinnabar-input" placeholder="Author name" value={newAuthor} onChange={(e) => setNewAuthor(e.target.value)} />
                  <select className="cinnabar-select" value={newGenre} onChange={(e) => setNewGenre(e.target.value)}>
                    <option>Xianxia / Epic Fantasy</option>
                    <option>General Fiction</option>
                    <option>Sci-Fi</option>
                    <option>Mystery / Thriller</option>
                  </select>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                    <input type="checkbox" checked={runTourAfter} onChange={(e) => setRunTourAfter(e.target.checked)} />
                    Start quick tour after
                  </label>
                </div>
              )}

              <button
                type="button"
                onClick={() => setChoice('open')}
                style={{
                  textAlign: 'left',
                  padding: '0.85rem 1rem',
                  borderRadius: 10,
                  cursor: 'pointer',
                  background: choice === 'open' ? 'rgba(220,76,46,0.12)' : 'var(--color-background)',
                  color: 'var(--color-ink)',
                  border: `1.5px solid ${choice === 'open' ? 'var(--color-cinnabar)' : 'var(--color-border)'}`,
                }}
              >
                <strong>Open Existing Folder</strong>
                <div style={{ fontSize: 11.5, color: 'var(--color-ink-muted)', marginTop: 3 }}>
                  Select an existing Cinnabar vault folder on disk.
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {[1, 2, 3, 4].map((p) => (
              <span
                key={p}
                style={{
                  width: p === step ? 22 : 8,
                  height: 6,
                  borderRadius: 99,
                  background: p === step ? 'var(--color-cinnabar)' : 'var(--color-border)',
                  transition: 'width 0.15s',
                }}
              />
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {step > 1 && (
              <button type="button" className="btn-ghost" onClick={() => setStep((s) => s - 1)}>
                ← Back
              </button>
            )}
            {step < 4 ? (
              <button type="button" className="btn-cinnabar" onClick={() => setStep((s) => s + 1)}>
                {step === 1 ? 'Get Started →' : 'Continue →'}
              </button>
            ) : (
              <button type="button" className="btn-cinnabar" onClick={() => void handleFinish()}>
                {choice === 'showcase' ? 'Launch Showcase & Tour →' : choice === 'new' ? 'Create Novel →' : 'Choose Folder →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
