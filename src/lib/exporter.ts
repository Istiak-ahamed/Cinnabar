/*
 * Cinnabar Studio — Stage 7: Manuscript Compiler, Export Pipeline & Focus/Typewriter Ergonomics
 * Zero AI, zero telemetry, zero paywalls.
 * Multi-chapter .md compiler with clean heading/frontmatter options.
 * Focus mode and typewriter scroll ergonomics.
 * Palette: #0d0d0f / #161619 / #1e1e22 / #2a2a2f / #dc4c2e (NO cyan/purple)
 */

/** Export options for multi-chapter manuscripts */
export type ExportOptions = {
  /** Include frontmatter for each chapter */
  includeFrontmatter: boolean
  /** Include word count for each chapter */
  includeWordCount: boolean
  /** Include hook notes for each chapter */
  includeHookNotes: boolean
  /** Sort chapters by arc order or creation order */
  sortBy: 'arc' | 'creation'
  /** Filter by status */
  statusFilter: 'all' | 'draft' | 'in-progress' | 'completed' | 'on-hold'
}

/** Compile multiple chapters into a single manuscript file */
export function compileManuscript(
  chapters: Array<{ path: string; raw: string; frontmatter: any }>,
  options: ExportOptions
): string {
  // Sort chapters by arc order or creation order
  const sorted = chapters.sort((a, b) => {
    if (options.sortBy === 'arc') {
      const aArc = a.frontmatter.arc || ''
      const bArc = b.frontmatter.arc || ''
      return aArc.localeCompare(bArc)
    }
    return 0 // creation order
  })

  // Filter by status if needed
  const filtered = options.statusFilter !== 'all'
    ? sorted.filter((ch) => ch.frontmatter.status === options.statusFilter)
    : sorted

  // Compile each chapter
  const compiledChapters = filtered.map((chapter, index) => {
    const body = extractBody(chapter.raw)
    const fm = chapter.frontmatter

    const lines: string[] = []

    // Frontmatter
    if (options.includeFrontmatter) {
      lines.push('---')
      if (fm.title) lines.push(`title: ${JSON.stringify(fm.title)}`)
      if (fm.status) lines.push(`status: ${fm.status}`)
      if (options.includeWordCount && fm.wordCount !== undefined)
        lines.push(`wordCount: ${fm.wordCount}`)
      if (options.includeHookNotes && fm.hookNote)
        lines.push(`hookNote: ${JSON.stringify(fm.hookNote)}`)
      if (fm.tags?.length)
        lines.push(`tags: ${JSON.stringify(fm.tags)}`)
      if (fm.pov) lines.push(`pov: ${JSON.stringify(fm.pov)}`)
      if (fm.arc) lines.push(`arc: ${JSON.stringify(fm.arc)}`)
      lines.push('---')
    }

    // Body
    lines.push(body || '')

    return lines.join('\n')
  })

  return compiledChapters.join('\n\n---\n\n')
}

/** Extract body from markdown (remove frontmatter) */
function extractBody(raw: string): string {
  const parts = raw.split('\n---\n')
  return parts.length > 2 ? parts.slice(2).join('\n---\n') : raw
}

/** Focus mode state management */
export interface FocusState {
  /** Whether focus mode is active */
  isActive: boolean
  /** Timeout reference */
  timeoutId: NodeJS.Timeout | null
  /** Request to exit focus mode */
  requestExit: () => void
  /** Request to enter focus mode */
  requestEnter: () => void
}

/** Typewriter scroll state management */
export interface TypewriterState {
  /** Whether typewriter scroll is active */
  isActive: boolean
  /** Current line number */
  currentLine: number
  /** Advance to next line */
  advanceLine: () => void
  /** Reset to first line */
  resetLine: () => void
}

/** Set up focus mode keyboard handling */
export function useFocusMode(
  onToggle: (active: boolean) => void,
  deps: any[] = []
) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggle(false)
        e.preventDefault()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, deps)
}

/** Set up typewriter scroll */
export function useTypewriterScroll(
  onLineChange: (line: number) => void,
  initialLine = 1,
  deps: any[] = []
) {
  const [currentLine, setCurrentLine] = useState(initialLine)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        setCurrentLine((prev) => prev + 1)
        onLineChange(currentLine)
        e.preventDefault()
      }
      if (e.key === 'ArrowUp') {
        setCurrentLine((prev) => Math.max(1, prev - 1))
        onLineChange(currentLine)
        e.preventDefault()
      }
      if (e.key === 'Home') {
        setCurrentLine(1)
        onLineChange(1)
        e.preventDefault()
      }
      if (e.key === 'End') {
        // Could set to last line
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, deps)

  return { currentLine, setCurrentLine }
}