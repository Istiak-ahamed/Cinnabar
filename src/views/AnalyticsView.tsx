import React, { useMemo } from 'react'
import { computeAnalytics } from '../lib/analytics'
import { useVaultStore } from '../store/useVaultStore'

export const AnalyticsView: React.FC = () => {
  const project = useVaultStore((s) => s.project)
  const scenes = useVaultStore((s) => s.scenes)
  const loreCards = useVaultStore((s) => s.loreCards)
  const strands = useVaultStore((s) => s.strands)
  const stats = useVaultStore((s) => s.stats)
  const openFileInTab = useVaultStore((s) => s.openFileInTab)

  const data = useMemo(() => computeAnalytics(scenes, loreCards, strands), [scenes, loreCards, strands])
  const target = project?.targetWordCount || 80000
  const pct = Math.min(100, Math.round((data.totalWords / target) * 100))

  // Last 14 days velocity
  const recentDays = useMemo(() => {
    const out: Array<{ date: string; words: number }> = []
    const now = Date.now()
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now - i * 86400000).toISOString().slice(0, 10)
      out.push({ date: d, words: stats.dailyWords[d] || 0 })
    }
    return out
  }, [stats.dailyWords])
  const maxDayWords = Math.max(100, ...recentDays.map((d) => d.words))

  return (
    <div style={{ height: '100%', overflowY: 'auto', padding: '1.75rem 2.25rem' }}>
      <div style={{ maxWidth: 1020, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-cinnabar)' }}>
            Bibisco Craft Diagnostics
          </div>
          <h1 style={{ margin: '0.2rem 0 0', fontSize: 24 }}>Manuscript Analytics &amp; Prose Radar</h1>
        </div>

        {/* KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.9rem' }}>
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
            <div style={{ fontSize: 10.5, color: 'var(--color-ink-muted)', textTransform: 'uppercase' }}>Total Words</div>
            <div style={{ fontSize: 26, fontWeight: 700, margin: '4px 0' }}>{data.totalWords.toLocaleString()}</div>
            <div style={{ fontSize: 11, color: 'var(--color-cinnabar)' }}>{pct}% of {target.toLocaleString()}</div>
          </div>
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
            <div style={{ fontSize: 10.5, color: 'var(--color-ink-muted)', textTransform: 'uppercase' }}>Avg Sentence</div>
            <div style={{ fontSize: 26, fontWeight: 700, margin: '4px 0' }}>{data.prose.avgSentenceLength}w</div>
            <div style={{ fontSize: 11, color: 'var(--color-ink-muted)' }}>{data.prose.totalSentences} sentences</div>
          </div>
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
            <div style={{ fontSize: 10.5, color: 'var(--color-ink-muted)', textTransform: 'uppercase' }}>Dialogue Ratio</div>
            <div style={{ fontSize: 26, fontWeight: 700, margin: '4px 0' }}>{data.prose.dialogueRatio}%</div>
            <div style={{ fontSize: 11, color: 'var(--color-ink-muted)' }}>Quoted speech share</div>
          </div>
          <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
            <div style={{ fontSize: 10.5, color: 'var(--color-ink-muted)', textTransform: 'uppercase' }}>Scenes / Lore</div>
            <div style={{ fontSize: 26, fontWeight: 700, margin: '4px 0' }}>{scenes.length} / {loreCards.length}</div>
            <div style={{ fontSize: 11, color: 'var(--color-jade)' }}>{data.byStatus.polished.scenes} polished</div>
          </div>
        </div>

        {/* Daily Velocity */}
        <section style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
          <h3 style={{ margin: '0 0 0.8rem', fontSize: 13.5 }}>14-Day Writing Velocity</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 110 }}>
            {recentDays.map((d) => (
              <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div
                  title={`${d.date}: ${d.words} words`}
                  style={{
                    width: '100%',
                    height: Math.max(4, Math.round((d.words / maxDayWords) * 84)),
                    borderRadius: 4,
                    background: d.words > 0 ? 'var(--color-cinnabar)' : 'var(--color-border)',
                  }}
                />
                <span style={{ fontSize: 9, color: 'var(--color-ink-muted)' }}>{d.date.slice(8)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* POV + Strands */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <section style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: 13.5 }}>POV Distribution</h3>
            {data.byPov.map((p) => {
              const wPct = data.totalWords ? Math.round((p.words / data.totalWords) * 100) : 0
              return (
                <div key={p.pov} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                    <span>{p.pov}</span>
                    <span style={{ color: 'var(--color-ink-muted)' }}>{p.words}w ({wPct}%)</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'var(--color-border)', overflow: 'hidden' }}>
                    <div style={{ width: `${wPct}%`, height: '100%', background: 'var(--color-cinnabar)' }} />
                  </div>
                </div>
              )
            })}
          </section>

          <section style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
            <h3 style={{ margin: '0 0 0.75rem', fontSize: 13.5 }}>Narrative Strand Coverage</h3>
            {data.byStrand.map((s) => {
              const sPct = scenes.length ? Math.round((s.scenes / scenes.length) * 100) : 0
              return (
                <div key={s.strand.id} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 3 }}>
                    <span>{s.strand.name}</span>
                    <span style={{ color: 'var(--color-ink-muted)' }}>{s.scenes} scenes ({sPct}%)</span>
                  </div>
                  <div style={{ height: 6, borderRadius: 3, background: 'var(--color-border)', overflow: 'hidden' }}>
                    <div style={{ width: `${sPct}%`, height: '100%', background: s.strand.color }} />
                  </div>
                </div>
              )
            })}
          </section>
        </div>

        {/* Character × Scene Appearance Heatmap */}
        <section style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem', overflowX: 'auto' }}>
          <h3 style={{ margin: '0 0 0.75rem', fontSize: 13.5 }}>Character Appearance Matrix</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11.5 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '0.4rem', color: 'var(--color-ink-muted)' }}>Character</th>
                {data.characterMatrix.scenes.map((sc, i) => (
                  <th key={sc.path} title={sc.frontmatter.title} style={{ padding: '0.4rem', color: 'var(--color-ink-muted)' }}>
                    S{i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.characterMatrix.characters.map((ch, rIdx) => (
                <tr key={ch.path} style={{ borderTop: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.45rem', fontWeight: 600 }}>{ch.frontmatter.name}</td>
                  {data.characterMatrix.counts[rIdx].map((cnt, cIdx) => (
                    <td key={cIdx} style={{ padding: '0.35rem', textAlign: 'center' }}>
                      <span
                        title={`${ch.frontmatter.name} in ${scenes[cIdx].frontmatter.title}: ${cnt}`}
                        style={{
                          display: 'inline-block',
                          width: 20,
                          height: 20,
                          lineHeight: '20px',
                          borderRadius: 4,
                          fontSize: 10,
                          background: cnt === 0 ? 'var(--color-background)' : `rgba(220,76,46,${Math.min(1, 0.25 + cnt * 0.25)})`,
                          color: cnt === 0 ? 'transparent' : '#fff',
                        }}
                      >
                        {cnt}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Crutch Word Radar */}
        <section style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10, padding: '1rem' }}>
          <h3 style={{ margin: '0 0 0.7rem', fontSize: 13.5 }}>Crutch-Word &amp; Echo Radar (Local, Zero AI)</h3>
          {data.prose.crutchCounts.length === 0 ? (
            <p style={{ fontSize: 12, color: 'var(--color-jade)' }}>No overused crutch words detected.</p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {data.prose.crutchCounts.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => item.topScenePath && openFileInTab('scene', item.topScenePath, item.word)}
                  className="btn-ghost"
                  style={{ fontSize: 11.5 }}
                >
                  <strong>{item.word}</strong> ×{item.count}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
