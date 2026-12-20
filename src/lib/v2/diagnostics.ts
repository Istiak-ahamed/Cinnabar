import { extractLinks, resolveLoreCard } from '../links'
import type { LoreCard, SceneDoc } from '../types'

export const FILTER_WORDS = ['saw', 'heard', 'felt', 'noticed', 'wondered', 'seemed', 'realized', 'watched', 'knew']
const STOPWORDS = new Set([
  'the', 'and', 'that', 'have', 'for', 'not', 'with', 'you', 'this', 'but', 'his', 'her', 'from',
  'they', 'were', 'been', 'their', 'said', 'what', 'when', 'make', 'like', 'time', 'just', 'know',
  'take', 'into', 'your', 'some', 'could', 'them', 'other', 'than', 'then', 'only', 'come', 'over',
  'also', 'after', 'back', 'there', 'would', 'about', 'which', 'where', 'while', 'through', 'before',
])

export function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  if (w.length <= 3) return 1
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '')
  const groups = trimmed.match(/[aeiouy]{1,2}/g)
  return Math.max(1, groups ? groups.length : 1)
}

export interface ReadabilityReport {
  fleschReadingEase: number
  fleschKincaidGrade: number
  adverbCount: number
  passiveVoiceCount: number
  filterWordTotals: Array<{ word: string; count: number; topScenePath?: string }>
}

export function computeReadability(scenes: SceneDoc[]): ReadabilityReport {
  let words = 0
  let sentences = 0
  let syllables = 0
  let adverbCount = 0
  let passiveVoiceCount = 0
  const filterMap = new Map<string, { count: number; topCount: number; topScenePath?: string }>()
  for (const fw of FILTER_WORDS) filterMap.set(fw, { count: 0, topCount: 0 })

  const passiveRe = /\b(was|were|is|are|been|being|be)\s+[a-z]+ed\b/gi

  for (const sc of scenes) {
    const clean = sc.body.replace(/:::secret[\s\S]*?:::/gi, '').replace(/\[\[([^|\]]+)\|?([^\]]*)\]\]/g, (_, a, b) => b || a)
    const sArr = clean.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)
    sentences += sArr.length
    const wArr = clean.match(/\b[A-Za-z']+\b/g) || []
    words += wArr.length
    for (const w of wArr) {
      syllables += countSyllables(w)
      if (w.length > 4 && w.toLowerCase().endsWith('ly')) adverbCount++
    }
    passiveVoiceCount += (clean.match(passiveRe) || []).length

    for (const fw of FILTER_WORDS) {
      const m = clean.match(new RegExp(`\\b${fw}\\b`, 'gi'))
      if (m && m.length > 0) {
        const cur = filterMap.get(fw)!
        cur.count += m.length
        if (m.length > cur.topCount) {
          cur.topCount = m.length
          cur.topScenePath = sc.path
        }
      }
    }
  }

  const wPerS = sentences > 0 ? words / sentences : 0
  const sPerW = words > 0 ? syllables / words : 0
  const ease = words > 0 ? Math.round((206.835 - 1.015 * wPerS - 84.6 * sPerW) * 10) / 10 : 0
  const grade = words > 0 ? Math.round((0.39 * wPerS + 11.8 * sPerW - 15.59) * 10) / 10 : 0

  return {
    fleschReadingEase: ease,
    fleschKincaidGrade: Math.max(0, grade),
    adverbCount,
    passiveVoiceCount,
    filterWordTotals: [...filterMap.entries()]
      .map(([word, v]) => ({ word, count: v.count, topScenePath: v.topScenePath }))
      .filter((x) => x.count > 0)
      .sort((a, b) => b.count - a.count),
  }
}

export interface EchoWord {
  word: string
  count: number
  paragraphIndex: number
}

export function findEchoWords(text: string, minRepeats = 3): EchoWord[] {
  const results: EchoWord[] = []
  const paras = text.split(/\n\s*\n/)
  paras.forEach((para, idx) => {
    const counts = new Map<string, number>()
    const tokens = para.toLowerCase().match(/\b[a-z]{4,}\b/g) || []
    for (const t of tokens) {
      if (STOPWORDS.has(t)) continue
      counts.set(t, (counts.get(t) || 0) + 1)
    }
    for (const [word, count] of counts.entries()) {
      if (count >= minRepeats) results.push({ word, count, paragraphIndex: idx + 1 })
    }
  })
  return results.sort((a, b) => b.count - a.count).slice(0, 25)
}

export interface TimelineConflict {
  characterPath: string
  characterName: string
  tick: number
  locations: string[]
  scenePaths: string[]
}

export function detectTimelineConflicts(scenes: SceneDoc[], loreCards: LoreCard[]): TimelineConflict[] {
  const map = new Map<string, { char: LoreCard; tick: number; locs: Set<string>; scenes: string[] }>()
  for (const sc of scenes) {
    if (sc.frontmatter.timeline_tick === undefined || !sc.frontmatter.location || !sc.frontmatter.pov) continue
    const ch = resolveLoreCard(sc.frontmatter.pov, loreCards)
    if (!ch) continue
    const key = `${ch.path}::${sc.frontmatter.timeline_tick}`
    const cur = map.get(key) ?? { char: ch, tick: sc.frontmatter.timeline_tick, locs: new Set<string>(), scenes: [] }
    cur.locs.add(sc.frontmatter.location)
    cur.scenes.push(sc.path)
    map.set(key, cur)
  }
  const out: TimelineConflict[] = []
  for (const entry of map.values()) {
    if (entry.locs.size > 1) {
      out.push({
        characterPath: entry.char.path,
        characterName: entry.char.frontmatter.name,
        tick: entry.tick,
        locations: [...entry.locs],
        scenePaths: entry.scenes,
      })
    }
  }
  return out
}

export function computeLoreCompletion(card: LoreCard): number {
  let score = 0
  const total = 6
  if (card.frontmatter.name?.trim()) score++
  if (card.frontmatter.role?.trim()) score++
  if ((card.frontmatter.aliases || []).length > 0) score++
  if (Object.keys(card.frontmatter.infobox || {}).length >= 2) score++
  if (card.body.trim().length >= 80) score++
  if ((card.frontmatter.panels || []).length > 0 || (card.frontmatter.secrets || []).length > 0) score++
  return Math.round((score / total) * 100)
}

export function computeCoAppearanceMatrix(scenes: SceneDoc[], characters: LoreCard[]): number[][] {
  const mat = characters.map(() => characters.map(() => 0))
  for (const sc of scenes) {
    const present = new Set<number>()
    const links = extractLinks(sc.body)
    characters.forEach((ch, idx) => {
      const nameL = ch.frontmatter.name.toLowerCase()
      if (
        sc.frontmatter.pov === ch.path ||
        links.some((l) => resolveLoreCard(l.target, characters)?.path === ch.path) ||
        (nameL.length >= 3 && sc.body.toLowerCase().includes(nameL))
      ) {
        present.add(idx)
      }
    })
    const arr = [...present]
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        mat[arr[i]][arr[j]]++
        mat[arr[j]][arr[i]]++
      }
    }
  }
  return mat
}
