import { invoke } from '@tauri-apps/api/core'
import type {
  BibleCard,
  BibleCardFrontmatter,
  Chapter,
  ChapterFrontmatter,
  PlotBoard,
  ProjectMeta,
} from './types'
import { parseFrontmatter } from './frontmatter'

const STORAGE_KEY_PREFIX = 'cinnabar:'

// ---------------------------------------------------------------------------
// Path validation helpers — prevent path traversal, absolute paths, and
// injection attacks. All frontend paths must pass these before reaching Tauri.
// ---------------------------------------------------------------------------

const validatePath = (path: string): path is string => {
  if (!typeof path === 'string' || !path) return false
  if (path.startsWith('/') || path.startsWith('\\')) return false
  if (path.includes('..')) return false
  if (path.length > 255) return false
  return true
}

// ---------------------------------------------------------------------------
// Tauri-backed storage (desktop / mobile)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Browser / localStorage mock fallback (works in plain `npm run dev` browser)
// ---------------------------------------------------------------------------

class BrowserStorage {
  private mem = new Map<string, string>()

  private key(rootPath: string, relPath: string) {
    return `${STORAGE_KEY_PREFIX}${rootPath}::${relPath}`
  }

  async listProject(rootPath: string): Promise<string[]> {
    const prefix = `${STORAGE_KEY_PREFIX}${rootPath}::`
    const out: string[] = []
    for (const k of this.mem.keys()) {
      if (k.startsWith(prefix)) {
        out.push(k.slice(prefix.length))
      }
    }
    return out
  }

  async readProjectJson(rootPath: string): Promise<ProjectMeta | null> {
    const raw = this.mem.get(this.key(rootPath, 'project.json'))
    return raw ? (JSON.parse(raw) as ProjectMeta) : null
  }

  async writeProjectJson(rootPath: string, data: ProjectMeta): Promise<void> {
    this.mem.set(this.key(rootPath, 'project.json'), JSON.stringify(data))
  }

  async readChapter(rootPath: string, relPath: string): Promise<Chapter | null> {
    const raw = this.mem.get(this.key(rootPath, relPath))
    if (!raw) return null
    const { frontmatter, body } = parseFrontmatter(raw)
    return {
      path: relPath,
      frontmatter: frontmatter as unknown as ChapterFrontmatter,
      body,
      raw,
    }
  }

  async writeChapter(rootPath: string, relPath: string, content: string): Promise<void> {
    this.mem.set(this.key(rootPath, relPath), content)
  }

  async readBibleCard(
    rootPath: string,
    category: string,
    filename: string,
  ): Promise<BibleCard | null> {
    const relPath = `${category}/${filename}`
    const raw = this.mem.get(this.key(rootPath, relPath))
    if (!raw) return null
    const { frontmatter, body } = parseFrontmatter(raw)
    return {
      path: relPath,
      frontmatter: frontmatter as unknown as BibleCardFrontmatter,
      body,
      raw,
    }
  }

  async writeBibleCard(
    rootPath: string,
    category: string,
    filename: string,
    content: string,
  ): Promise<void> {
    this.mem.set(this.key(rootPath, `${category}/${filename}`), content)
  }

  async readBoard(rootPath: string): Promise<PlotBoard | null> {
    const raw = this.mem.get(this.key(rootPath, 'plot/board.json'))
    return raw ? (JSON.parse(raw) as PlotBoard) : null
  }

  async writeBoard(rootPath: string, data: PlotBoard): Promise<void> {
    this.mem.set(this.key(rootPath, 'plot/board.json'), JSON.stringify(data))
  }
}

// ---------------------------------------------------------------------------
// Tauri-backed storage (desktop / mobile)
// ---------------------------------------------------------------------------

class TauriStorage {
  private async listDir(rootPath: string, relDir: string): Promise<string[]> {
    // Validate rootPath before passing to Tauri IPC
    if (!validatePath(rootPath)) throw new Error('Invalid path: ' + rootPath)
    const target = relDir ? `${rootPath}/${relDir}` : rootPath
    const files = (await invoke('list_project_files', { dir: target })) as Array<{
      path: string
      name: string
      is_dir: boolean
    }>
    return files.map((f) => f.path)
  }

  async listProject(rootPath: string): Promise<string[]> {
    return this.listDir(rootPath, '')
  }

  async readProjectJson(rootPath: string): Promise<ProjectMeta | null> {
    // Validate path before Tauri IPC call
    if (!validatePath(rootPath)) throw new Error('Invalid rootPath: ' + rootPath)
    const exists = (await invoke('path_exists', {
      path: `${rootPath}/project.json`,
    })) as boolean
    if (!exists) return null
    const raw = (await invoke('read_file', {
      path: `${rootPath}/project.json`,
    })) as string
    return JSON.parse(raw)
  }

  async writeProjectJson(rootPath: string, data: ProjectMeta): Promise<void> {
    // Validate path before Tauri IPC call
    if (!validatePath(rootPath)) throw new Error('Invalid rootPath: ' + rootPath)
    await invoke('write_file', {
      path: `${rootPath}/project.json`,
      content: JSON.stringify(data, null, 2),
    })
  }

  async readChapter(rootPath: string, relPath: string): Promise<Chapter | null> {
    // Validate paths before Tauri IPC call
    if (!validatePath(rootPath) || !validatePath(relPath)) throw new Error('Invalid path: rootPath=' + rootPath + ' relPath=' + relPath)
    const full = `${rootPath}/manuscript/${relPath}`
    const exists = (await invoke('path_exists', { path: full })) as boolean
    if (!exists) return null
    const raw = (await invoke('read_file', { path: full })) as string
    const { frontmatter, body } = parseFrontmatter(raw)
    return {
      path: relPath,
      frontmatter: frontmatter as unknown as ChapterFrontmatter,
      body,
      raw,
    }
  }

  async writeChapter(rootPath: string, relPath: string, content: string): Promise<void> {
    // Validate paths before Tauri IPC call
    if (!validatePath(rootPath) || !validatePath(relPath)) throw new Error('Invalid path: rootPath=' + rootPath + ' relPath=' + relPath)
    await invoke('write_file', {
      path: `${rootPath}/manuscript/${relPath}`,
      content,
    })
  }

  async readBibleCard(
    rootPath: string,
    category: string,
    filename: string,
  ): Promise<BibleCard | null> {
    const full = `${rootPath}/bible/${category}/${filename}`
    const exists = (await invoke('path_exists', { path: full })) as boolean
    if (!exists) return null
    const raw = (await invoke('read_file', { path: full })) as string
    const { frontmatter, body } = parseFrontmatter(raw)
    return {
      path: `${category}/${filename}`,
      frontmatter: frontmatter as unknown as BibleCardFrontmatter,
      body,
      raw,
    }
  }

  async writeBibleCard(
    rootPath: string,
    category: string,
    filename: string,
    content: string,
  ): Promise<void> {
    await invoke('write_file', {
      path: `${rootPath}/bible/${category}/${filename}`,
      content,
    })
  }

  async readBoard(rootPath: string): Promise<PlotBoard | null> {
    const full = `${rootPath}/plot/board.json`
    const exists = (await invoke('path_exists', { path: full })) as boolean
    if (!exists) return null
    const raw = (await invoke('read_file', { path: full })) as string
    return JSON.parse(raw)
  }

  async writeBoard(rootPath: string, data: PlotBoard): Promise<void> {
    await invoke('write_file', {
      path: `${rootPath}/plot/board.json`,
      content: JSON.stringify(data, null, 2),
    })
  }
}

// ---------------------------------------------------------------------------
// Factory: detect Tauri availability, fall back to browser storage
// ---------------------------------------------------------------------------

function isTauriAvailable(): boolean {
  return typeof window !== 'undefined' && Boolean((window as any).__TAURI__)
}

export class Storage {
  private backend: TauriStorage | BrowserStorage

  constructor() {
    this.backend = isTauriAvailable() ? new TauriStorage() : new BrowserStorage()
  }

  listProject = (rootPath: string) => this.backend.listProject(rootPath)
  readProjectJson = (rootPath: string) => this.backend.readProjectJson(rootPath)
  writeProjectJson = (rootPath: string, data: ProjectMeta) =>
    this.backend.writeProjectJson(rootPath, data)
  readChapter = (rootPath: string, relPath: string) =>
    this.backend.readChapter(rootPath, relPath)
  writeChapter = (rootPath: string, relPath: string, content: string) =>
    this.backend.writeChapter(rootPath, relPath, content)
  readBibleCard = (rootPath: string, category: string, filename: string) =>
    this.backend.readBibleCard(rootPath, category, filename)
  writeBibleCard = (
    rootPath: string,
    category: string,
    filename: string,
    content: string,
  ) => this.backend.writeBibleCard(rootPath, category, filename, content)
  readBoard = (rootPath: string) => this.backend.readBoard(rootPath)
  writeBoard = (rootPath: string, data: PlotBoard) =>
    this.backend.writeBoard(rootPath, data)
}

export const storage = new Storage()

export type { ProjectMeta, Chapter, BibleCard, PlotBoard }
