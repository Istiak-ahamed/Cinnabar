/*
 * Cinnabar Studio — Stage 2: Theme Application (already committed)
 * 4 preset themes with reduced glass toggle and prefers-reduced-transparency
 */

/** Theme preset identifier */
export type ThemePreset = 'dark' | 'light' | 'editorial' | 'high-contrast'

/** Theme configuration with ID, label, and token mapping */
export interface ThemeConfig {
  id: ThemePreset
  label: string
  tokens: any
}

/** All 4 theme presets using Cinnabar semantic tokens */
export const THEME_PRESETS: ThemeConfig[] = [
  {
    id: 'dark',
    label: 'Obsidian Dark',
    tokens: require('../lib/tokens').DARK_TOKENS,
  },
  {
    id: 'light',
    label: 'Cinnabar Light',
    tokens: require('../lib/tokens').LIGHT_TOKENS,
  },
  {
    id: 'editorial',
    label: 'Editorial Sepia',
    tokens: require('../lib/tokens').EDITORIAL_TOKENS,
  },
  {
    id: 'high-contrast',
    label: 'High Contrast',
    tokens: require('../lib/tokens').HIGH_CONTRAST_TOKENS,
  },
]

/**
 * Applies a theme preset to the document, with optional reduced glass toggle.
 * Dispatches a `themechange` custom event after applying.
 */
export function applyTheme(
  theme: ThemePreset,
  reducedGlass = false
): void {
  // Remove all theme classes
  const html = document.documentElement
  html.classList.remove('theme-dark', 'theme-light', 'theme-editorial', 'theme-high-contrast')
  html.classList.remove('reduced-glass')

  // Add selected theme class
  if (theme && THEME_PRESETS.some((t) => t.id === theme)) {
    html.classList.add(`theme-${theme}`)
  }

  // Conditionally add reduced glass class
  if (reducedGlass) {
    html.classList.add('reduced-glass')
  }

  // Dispatch theme change event
  const event = new CustomEvent('themechange', {
    detail: { theme, reducedGlass },
    bubbles: true,
    cancelable: true,
  })
  html.dispatchEvent(event)
}

/**
 * Applies prefers-reduced-transparency media query handling.
 * Adjusts surface transparency when user prefers reduced transparency.
 */
export function applyReducedTransparency(): void {
  const style = document.createElement('style')
  style.textContent = `
    @media (prefers-reduced-transparency: reduce) {
      :root {
        --color-surface: var(--color-background) !important;
      }
    }
  `
  document.head.appendChild(style)
}