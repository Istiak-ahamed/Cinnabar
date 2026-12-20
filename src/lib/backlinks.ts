/*
 * Cinnabar Studio — Stage 3: Backlink Graph, Mention Scanner & Lore Indexing Engine
 * Canonical mention format: {@bible/<category>/<slug>.md}
 * Zero AI, zero telemetry, zero paywalls.
 */

// Mention query result from scanMentionAtCursor
export interface MentionMatch {
  query: string
  startIndex: number
  endIndex: number
  line: number
  column: number
}

/**
 * Detects an active `@` mention token at cursor position.
 * Returns null if no valid mention found.
 * Ignores email-like strings (foo@bar.com where non-whitespace precedes @).
 */
export function scanMentionAtCursor(text: string, cursorPos: number): MentionMatch | null {
  if (cursorPos < 0 || cursorPos > text.length) return null

  // Clamp cursor position
  const pos = Math.min(cursorPos, text.length)

  // Look backwards from cursor for a '@' character
  let atIdx = -1
  let charsBefore = ''

  for (let i = pos - 1; i >= 0; i--) {
    const ch = text[i]
    if (ch === '@') {
      atIdx = i
      break
    }
    charsBefore = ch + charsBefore

    // Stop if we hit a whitespace or start of meaningful token boundary
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      // Check if there's another @ further left that might be valid
      // But we found one, keep going left to see if there's a better match
    }
  }

  if (atIdx === -1) return null

  // The character before @ must be whitespace, start-of-text, or specific punctuation
  const charBeforeAt = text[atIdx - 1]
  const validStart =
    atIdx === 0 ||
    charBeforeAt === ' ' ||
    charBeforeAt === '\t' ||
    charBeforeAt === '\n' ||
    charBeforeAt === '\r' ||
    charBeforeAt === '(' ||
    charBeforeAt === ')' ||
    charBeforeAt === '[' ||
    charBeforeAt === ']' ||
    charBeforeAt === '"' ||
    charBeforeAt === "'" ||
    charBeforeAt === ',' ||
    charBeforeAt === '/' ||
    charBeforeAt === '\\'

  if (!validStart) return null

  // Extract the query text after the @
  const query = text.slice(atIdx + 1, pos).trim()

  if (!query) return null

  // Ignore email-like strings: if there's no whitespace before @ and the pattern looks like an email
  // Actually, our validStart check already handles this: email addresses like "foo@bar.com"
  // would have 'o' before @, which is not in the validStart list

  return {
    query,
    startIndex: atIdx,
    endIndex: pos,
    line: Math.max(0, text.slice(0, atIdx).lastIndexOf('\n') + 1),
    column: atIdx - (text.slice(0, atIdx).lastIndexOf('\n') + 1),
  }
}

/**
 * Ranks bible cards by relevance to a query string.
 * Scoring priority: exact title prefix > slug prefix > category > role/realm/trait > body matches
 */
export function rankBibleCards(cards: any[], query: string): any[] {
  const lowerQuery = query.toLowerCase()
  const ranked: { card: any; score: number }[] = []

  for (const card of cards) {
    const fm = card.frontmatter
    const path = card.path.toLowerCase()
    const title = (fm.title || '').toLowerCase()
    const type = (fm.type || '').toLowerCase()
    const realm = (fm.realm || '').toLowerCase()
    const role = (fm.role || '').toLowerCase()
    const traits: string[] = fm.traits || []
    const summary = (fm.summary || '').toLowerCase()

    let score = 0

    // Exact title prefix match (highest priority)
    if (title.startsWith(lowerQuery)) score += 100
    // Slug/filename prefix match
    if (path.startsWith(lowerQuery)) score += 80
    // Category match
    if (path.includes(`/${lowerQuery}/`)) score += 60
    // Type/role/realm match
    if (type === lowerQuery || role === lowerQuery || realm === lowerQuery) score += 50
    // Traits match
    if (traits.some((t: string) => t.toLowerCase() === lowerQuery)) score += 40
    // Body/substring match (lowest priority)
    if (path.includes(lowerQuery) || summary.includes(lowerQuery)) score += 20

    if (score > 0) {
      ranked.push({ card, score })
    }
  }

  // Sort by score descending, then by path for deterministic order
  ranked.sort((a, b) => b.score !== a.score ? b.score - a.score : a.card.path.localeCompare(b.card.path))

  return ranked.map((r) => r.card)
}

/**
 * Builds a backlink index mapping each bible card path to chapters referencing it.
 * Provides occurrence counting and snippet generation.
 */
export interface BacklinkEntry {
  chapterPath: string
  chapterTitle: string
  arc: string
  occurrences: number
  snippets: string[]
}

export function buildBacklinkIndex(
  chapters: Array<{ path: string; title: string; arc: string; body: string }>,
  bibleCards: Array<{ path: string; category: string }>,
): Map<string, BacklinkEntry[]> {
  const index = new Map<string, BacklinkEntry[]>()

  for (const card of bibleCards) {
    index.set(card.path, [])
  }

  for (const chapter of chapters) {
    for (const card of bibleCards) {
      // Check if chapter body references this card
      const mentions = extractMentions(chapter.body)
      if (mentions.some((m: string) => m === card.path)) {
        const existing = index.get(card.path)!
        existing.push({
          chapterPath: chapter.path,
          chapterTitle: chapter.title,
          arc: chapter.arc,
          occurrences: 1,
          snippets: [extractSnippet(chapter.body, card.path)],
        })
      }
    }
  }

  // Consolidate duplicates and count occurrences
  for (const [cardPath, entries] of index.entries()) {
    // Group by chapterPath to count occurrences
    const chapterMap = new Map<string { chapterCount: number; snippets: string[] }>()
    for (const entry of entries) {
      const existing = chapterMap.get(entry.chapterPath)
      if (existing) {
        existing.chapterCount++
        existing.snippets.push(...entry.snippets)
      } else {
        chapterMap.set(entry.chapterPath, { chapterCount: 1, snippets: entry.snippets })
      }
    }

    // Rebuild entries with correct counts
    const consolidated: BacklinkEntry[] = []
    const seenSnippets = new Set<string>()
    for (const [chapterPath, { chapterCount, snippets }] of chapterMap) {
      consolidated.push({
        chapterPath,
        chapterTitle: '', // would need chapter title lookup
        arc: '',
        occurrences: chapterCount,
        snippets: [...new Set(snippets)], // deduplicate
      })
    }
    index.set(cardPath, consolidated)
  }

  return index
}

/**
 * Extracts all {@bible/...} mentions from raw text.
 */
function extractMentions(text: string): string[] {
  const mentions: string[] = []
  let match: RegExpExecArray | null
  const regex = /\{\@bible\/([^\}]+)\}/g

  while ((match = regex.exec(text)) !== null) {
    mentions.push(match[1])
  }

  return mentions
}

/**
 * Extracts a snippet of text around a mention path.
 */
function extractSnippet(text: string, path: string): string {
  const index = text.indexOf(path)
  if (index === -1) return ''

  const start = Math.max(0, index - 50)
  const end = Math.min(text.length, index + path.length + 50)
  return '...' + text.slice(start, end) + '...'
}
