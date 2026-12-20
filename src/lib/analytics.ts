import { extractLinks, resolveLoreCard } from './links'
import type { LoreCard, NarrativeStrand, SceneDoc, SceneStatus } from './types'

export const CRUTCH_WORDS = [
  'suddenly',
  'just',
  'very',
  'really',
  'seemed',
  'felt',
  'almost',
  'slightly',
  'quite',
  'perhaps',
  'maybe',
  'began',
  'started',
  'somehow',
  'actually',
  'literally',
]

export interface ProseDiagnostics {
  totalWords: number
  totalSentences: number
  avgSentenceLength: number
  dialogueRatio: number // 0..100
  crutchCounts: Array<{ word: string; count: number; topScenePath?: string }>
  sentenceBuckets: Array<{ label: string; count: number }>
}

export interface CharacterMatrix {
  characters: LoreCard[]
  scenes: SceneDoc[]
  counts: number[][] // [charIdx][sceneIdx]
}

export interface ManuscriptAnalytics {
  totalWords: number
  byStatus: Record<SceneStatus, { scenes: number; words: number }>
  byPov: Array<{ pov: string; scenes: number; words: number }>
  byStrand: Array<{ strand: NarrativeStrand; scenes: number; words: number }>
  characterMatrix: CharacterMatrix
  prose: ProseDiagnostics
}

export function computeAnalytics(
  scenes: SceneDoc[],
  loreCards: LoreCard[],
  strands: NarrativeStrand[],
): ManuscriptAnalytics {
  const byStatus: Record<SceneStatus, { scenes: number; words: number }> = {
    outline: { scenes: 0, words: 0 },
    draft: { scenes: 0, words: 0 },
    revision: { scenes: 0, words: 0 },
    polished: { scenes: 0, words: 0 },
  }

  const povMap = new Map<string, { scenes: number; words: number }>()
  const strandMap = new Map<string, { scenes: number; words: number }>()
  for (const s of strands) strandMap.set(s.id, { scenes: 0, words: 0 })

  let totalWords = 0
  let totalSentences = 0
  let totalDialogueChars = 0
  let totalChars = 0
  const buckets = { short: 0, medium: 0, long: 0, epic: 0 }
  const crutchTotals = new Map<string, { count: number; topScenePath?: string; topSceneCount: number }>()
  for (const w of CRUTCH_WORDS) crutchTotals.set(w, { count: 0, topSceneCount: 0 })

  const characters = loreCards.filter((c) => c.category === 'characters')
  const matrixCounts: number[][] = characters.map(() => scenes.map(() => 0))

  scenes.forEach((scene, sIdx) => {
    totalWords += scene.wordCount
    const st = (scene.frontmatter.status || 'draft') as SceneStatus
    if (byStatus[st]) {
      byStatus[st].scenes += 1
      byStatus[st].words += scene.wordCount
    }

    const povRaw = scene.frontmatter.pov || 'Unassigned'
    const povCard = povRaw !== 'Unassigned' ? resolveLoreCard(povRaw, loreCards) : undefined
    const povLabel = povCard?.frontmatter.name || povRaw
    const p = povMap.get(povLabel) ?? { scenes: 0, words: 0 }
    p.scenes += 1
    p.words += scene.wordCount
    povMap.set(povLabel, p)

    for (const stId of scene.frontmatter.strands || []) {
      const entry = strandMap.get(stId) ?? { scenes: 0, words: 0 }
      entry.scenes += 1
      entry.words += scene.wordCount
      strandMap.set(stId, entry)
    }

    // Character appearance matrix
    const links = extractLinks(scene.body)
    const bodyLower = scene.body.toLowerCase()
    characters.forEach((ch, cIdx) => {
      let hits = 0
      const nameLower = (ch.frontmatter.name || '').toLowerCase()
      const aliases = (ch.frontmatter.aliases || []).map((a) => a.toLowerCase())
      for (const l of links) {
        const t = l.target.toLowerCase()
        if (
          t === ch.path.toLowerCase() ||
          t === nameLower ||
          t === (ch.frontmatter.id || '').toLowerCase() ||
          aliases.includes(t)
        ) {
          hits += 1
        }
      }
      if (hits === 0 && nameLower.length >= 3 && bodyLower.includes(nameLower)) {
        hits = 1
      }
      if (povCard && povCard.path === ch.path && hits === 0) hits = 1
      matrixCounts[cIdx][sIdx] = hits
    })

    // Prose diagnostics
    const plain = scene.body
      .replace(/:::secret[\s\S]*?:::/g, '')
      .replace(/\{@[^}]+\}/g, '')
      .replace(/\[\[([^|\]]+)\|?([^\]]*)\]\]/g, (_, a, b) => b || a)
    totalChars += plain.length
    const quotes = plain.match(/"[^"]*"|“[^”]*”/g) || []
    for (const q of quotes) totalDialogueChars += q.length

    const sentences = plain
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
    totalSentences += sentences.length
    for (const s of sentences) {
      const wc = s.split(/\s+/).length
      if (wc <= 8) buckets.short++
      else if (wc <= 18) buckets.medium++
      else if (wc <= 30) buckets.long++
      else buckets.epic++
    }

    for (const w of CRUTCH_WORDS) {
      const re = new RegExp(`\\b${w}\\b`, 'gi')
      const matches = plain.match(re)
      if (matches && matches.length > 0) {
        const entry = crutchTotals.get(w)!
        entry.count += matches.length
        if (matches.length > entry.topSceneCount) {
          entry.topSceneCount = matches.length
          entry.topScenePath = scene.path
        }
      }
    }
  })

  return {
    totalWords,
    byStatus,
    byPov: [...povMap.entries()]
      .map(([pov, v]) => ({ pov, ...v }))
      .sort((a, b) => b.words - a.words),
    byStrand: strands.map((strand) => ({
      strand,
      ...(strandMap.get(strand.id) ?? { scenes: 0, words: 0 }),
    })),
    characterMatrix: { characters, scenes, counts: matrixCounts },
    prose: {
      totalWords,
      totalSentences,
      avgSentenceLength: totalSentences ? Math.round((totalWords / totalSentences) * 10) / 10 : 0,
      dialogueRatio: totalChars ? Math.round((totalDialogueChars / totalChars) * 100) : 0,
      crutchCounts: [...crutchTotals.entries()]
        .map(([word, v]) => ({ word, count: v.count, topScenePath: v.topScenePath }))
        .filter((x) => x.count > 0)
        .sort((a, b) => b.count - a.count),
      sentenceBuckets: [
        { label: '1–8w (Short)', count: buckets.short },
        { label: '9–18w (Medium)', count: buckets.medium },
        { label: '19–30w (Long)', count: buckets.long },
        { label: '31+w (Epic)', count: buckets.epic },
      ],
    },
  }
}
