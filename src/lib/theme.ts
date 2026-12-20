import {
  BAMBOO_NIGHT_TOKENS,
  CRIMSON_ARCHIVE_TOKENS,
  DARK_TOKENS,
  EDITORIAL_TOKENS,
  HIGH_CONTRAST_TOKENS,
  LIGHT_TOKENS,
  RICE_PAPER_TOKENS,
  WARM_SLATE_TOKENS,
  type TokenSet,
} from './tokens'

export type ThemePreset =
  | 'dark'
  | 'light'
  | 'editorial'
  | 'high-contrast'
  | 'bamboo-night'
  | 'warm-slate'
  | 'rice-paper'
  | 'crimson-archive'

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
  { id: 'bamboo-night', label: 'Bamboo Night', tokens: BAMBOO_NIGHT_TOKENS },
  { id: 'warm-slate', label: 'Warm Slate', tokens: WARM_SLATE_TOKENS },
  { id: 'rice-paper', label: 'Rice Paper', tokens: RICE_PAPER_TOKENS },
  { id: 'crimson-archive', label: 'Crimson Archive', tokens: CRIMSON_ARCHIVE_TOKENS },
]

export function applyTheme(theme: ThemePreset, reducedGlass = false): void {
  if (typeof document === 'undefined') return
  const html = document.documentElement
  const classes = THEME_PRESETS.map((t) => `theme-${t.id}`)
  html.classList.remove(...classes, 'reduced-glass')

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
