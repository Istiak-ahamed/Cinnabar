export { applyTheme, ThemePreset } from './theme'

export type { TokenCategory, TokenSet }
export { DARK_TOKENS, LIGHT_TOKENS, EDITORIAL_TOKENS, HIGH_CONTRAST_TOKENS } from './tokens'

export const THEME_PRESETS: ThemeConfig[] = [
  { id: 'dark', label: 'Obsidian Dark', tokens: DARK_TOKENS },
  { id: 'light', label: 'Cinnabar Light', tokens: LIGHT_TOKENS },
  { id: 'editorial', label: 'Editorial Sepia', tokens: EDITORIAL_TOKENS },
  { id: 'high-contrast', label: 'High Contrast', tokens: HIGH_CONTRAST_TOKENS },
]
