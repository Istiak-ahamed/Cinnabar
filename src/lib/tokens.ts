// Theme system semantic tokens and presets — Cinnabar Studio
// Accent: #dc4c2e cinnabar (warm orange — NO cyan, NO purple)

// ============================================================
// Semantic Token Definitions
// ============================================================

export type TokenCategory = 
  | 'background'       // #0d0d0f - darkest base
  | 'surface'          // #161619 - card/surface base
  | 'surface-hover'    // #1e1e22 - hover state
  | 'border'           // #2a2a2f - input/border
  | 'cinnabar'         // #dc4c2e - primary accent (warm orange)
  | 'cinnabar-dark'    // #a33620 - pressed/dimmed accent
  | 'ink'              // #e8e8ea - primary text
  | 'ink-muted'        // #9a9aa2 - secondary text

export interface TokenSet {
  readonly background: string
  readonly surface: string
  readonly surfaceHover: string
  readonly border: string
  readonly cinnabar: string
  readonly cinnabarDark: string
  readonly ink: string
  readonly inkMuted: string
}

// Default dark token set — Obsidian Cinnabar preset
export const DARK_TOKENS: TokenSet = {
  background: '#0d0d0f',
  surface: '#161619',
  surfaceHover: '#1e1e22',
  border: '#2a2a2f',
  cinnabar: '#dc4c2e',
  cinnabarDark: '#a33620',
  ink: '#e8e8ea',
  inkMuted: '#9a9aa2',
}

// Light token set — Cinnabar Light
export const LIGHT_TOKENS: TokenSet = {
  background: '#f7f7f9',
  surface: '#ffffff',
  surfaceHover: '#efeff2',
  border: '#dcdce2',
  cinnabar: '#dc4c2e',
  cinnabarDark: '#b83a1f',
  ink: '#1a1a1e',
  inkMuted: '#6e6e78',
}

// Editorial (sepia) token set
export const EDITORIAL_TOKENS: TokenSet = {
  background: '#fbf0d9',
  surface: '#f4e4c1',
  surfaceHover: '#ecd8ae',
  border: '#d8c29a',
  cinnabar: '#c43e20',
  cinnabarDark: '#9e2f15',
  ink: '#2c241d',
  inkMuted: '#786556',
}

// High contrast token set
export const HIGH_CONTRAST_TOKENS: TokenSet = {
  background: '#000000',
  surface: '#121212',
  surfaceHover: '#222222',
  border: '#ffffff',
  cinnabar: '#ff3300',
  cinnabarDark: '#cc2900',
  ink: '#ffffff',
  inkMuted: '#cccccc',
}

// ============================================================
// Theme Presets mapping tokens to CSS variables
// ============================================================

export type ThemePreset = 'dark' | 'light' | 'editorial' | 'high-contrast'

export interface ThemeConfig {
  id: ThemePreset
  label: string
  tokens: TokenSet
}

export const THEME_PRESETS: ThemeConfig[] = [
  { 
    id: 'dark', 
    label: 'Obsidian Dark', 
    tokens: DARK_TOKENS 
  },
  { 
    id: 'light', 
    label: 'Cinnabar Light', 
    tokens: LIGHT_TOKENS 
  },
  { 
    id: 'editorial', 
    label: 'Editorial Sepia', 
    tokens: EDITORIAL_TOKENS 
  },
  { 
    id: 'high-contrast', 
    label: 'High Contrast', 
    tokens: HIGH_CONTRAST_TOKENS 
  },
]

// ============================================================
// Theme application — applies CSS vars + reduced glass toggle
// ============================================================

export function applyTheme(theme: ThemePreset, reducedGlass: boolean = false) {
  const root = document.documentElement
  
  // Remove all theme classes
  root.classList.remove(
    'theme-dark', 'theme-light', 'theme-editorial', 'theme-high-contrast',
    'reduced-glass'
  )
  
  // Add selected theme
  root.classList.add(`theme-${theme}`)
  
  // Apply reduced glass if toggled (overrides surface to solid background)
  if (reducedGlass) {
    root.classList.add('reduced-glass')
  }
  
  // Fire custom event for any listeners
  root.dispatchEvent(new CustomEvent('themechange', {
    detail: { theme, reducedGlass },
    bubbles: true,
  }))
}

// ============================================================
// CSS custom properties (linked to Tailwind v4 @theme)
// ============================================================

/*
  The following CSS variables are automatically applied by the 
  Tailwind v4 @theme rule in src/index.css. Theme colors are defined
  above and applied via the `applyTheme()` function.
  
  NOTE: No cyan or purple accents used. Warm orange only (#dc4c2e).
  Supports prefers-reduced-transparency media query.
*/
