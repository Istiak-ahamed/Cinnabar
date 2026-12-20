import {
  DARK_TOKENS,
  EDITORIAL_TOKENS,
  HIGH_CONTRAST_TOKENS,
  LIGHT_TOKENS,
  type TokenSet,
} from './tokens'

export type ThemePreset = 'dark' | 'light' | 'editorial' | 'high-contrast'

export interface ThemeConfig {
  id: ThemePreset
  label: string
  tokens: TokenSet
}

export const THEME_PRESETS: ThemeConfig[] = [
  { id: 'dark', label: 'Obsidian Dark', tokens: DARK_TOKENS },
  { id: 'light', label: 'Cinnabar Light', tokens: LIGHT_TOKENS },
  { id: 'editorial', label: 'Editorial Sepia', tokens: EDITORIAL_TOKENS },
  { id: 'high-contrast', label: 'High Contrast', tokens: HIGH_CONTRAST_TOKENS },
]

export function applyTheme(theme: ThemePreset, reducedGlass = false): void {
  if (typeof document === 'undefined') return
  const html = document.documentElement
  html.classList.remove('theme-dark', 'theme-light', 'theme-editorial', 'theme-high-contrast')
  html.classList.remove('reduced-glass')

  const valid = THEME_PRESETS.some((t) => t.id === theme) ? theme : 'dark'
  html.classList.add(`theme-${valid}`)

  if (reducedGlass) {
    html.classList.add('reduced-glass')
  }

  html.dispatchEvent(
    new CustomEvent('themechange', {
      detail: { theme: valid, reducedGlass },
      bubbles: true,
    }),
  )
}
