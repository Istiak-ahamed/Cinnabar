export type ProjectStatus = 'draft' | 'planning' | 'writing' | 'revising' | 'completed'

export interface ProjectMeta {
  title: string
  author: string
  genre: string
  targetWordsPerChapter?: number
  status: ProjectStatus
  createdAt: string
  updatedAt: string
}

export interface ChapterFrontmatter {
  title: string
  status: 'outline' | 'draft' | 'writing' | 'revising' | 'done'
  wordCount?: number
  pov?: string
  hookNote?: string
  tags?: string[]
  arc?: string
}

export interface Chapter {
  path: string          // relative path within manuscript/, e.g. "arc-01/ch-01.md"
  frontmatter: ChapterFrontmatter
  body: string          // raw prose after frontmatter
  raw: string           // full file contents
}

export interface BibleCardFrontmatter {
  role?: string           // character: protagonist, antagonist, mentor...
  realm?: string          // cultivation realm
  faction?: string
  traits?: string[]
  relations?: string[]    // related card ids/names
  type: 'character' | 'location' | 'cultivation-system' | 'faction' | 'item'
}

export interface BibleCard {
  path: string            // relative path within bible/, e.g. "characters/wei-lin.md"
  frontmatter: BibleCardFrontmatter
  body: string
  raw: string
}

export interface BoardNode {
  id: string
  title: string
  status: 'todo' | 'in-progress' | 'done'
  chapter?: string        // links to a chapter path
  subplot?: string
  foreshadowing?: string[]
  position: { x: number; y: number }
}

export interface PlotBoard {
  nodes: BoardNode[]
  updatedAt: string
}

export interface Mention {
  id: string
  type: 'character' | 'location' | 'cultivation-system' | 'faction' | 'item'
  label: string
}
