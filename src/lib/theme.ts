export type ThemePreset = 'dark' | 'light' | 'editorial' | 'high-contrast'

export interface ThemeConfig {
  id: ThemePreset
  label: string
}

export const THEME_PRESETS: ThemeConfig[] = [
  { id: 'dark', label: 'Obsidian Dark' },
  { id: 'light', label: 'Cinnabar Light' },
  { id: 'editorial', label: 'Editorial Sepia' },
  { id: 'high-contrast', label: 'High Contrast' },
]

export function applyTheme(theme: ThemePreset, reducedGlass: boolean) {
  const root = document.documentElement
  root.classList.remove('theme-dark', 'theme-light', 'theme-editorial', 'theme-high-contrast', 'reduced-glass')
  root.classList.add(`theme-${theme}`)
  if (reducedGlass) {
    root.classList.add('reduced-glass')
  }
}
