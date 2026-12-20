/*
 * Cinnabar Studio — Stage 2: Semantic Token Definitions (already committed)
 * Warm orange #dc4c2e accent — NO cyan, NO purple
 */

/** Semantic token categories used across all 4 token presets */
export type TokenCategory =
  | 'background'
  | 'surface'
  | 'surface-hover'
  | 'border'
  | 'cinnabar'
  | 'cinnabar-dark'
  | 'ink'
  | 'ink-muted'

/** Token value interface matching a preset theme */
export interface TokenSet {
  background: string
  surface: string
  surfaceHover: string
  border: string
  cinnabar: string
  cinnabarDark: string
  ink: string
  inkMuted: string
}

/** 4 preset token sets, all using #dc4c2e cinnabar accent */
export const DARK_TOKENS: TokenSet = {
  background: '#0d0d0f',
  surface: '#161619',
  surfaceHover: '#1e1e22',
  border: '#2a2a2f',
  cinnabar: '#dc4c2e',
  cinnabarDark: '#c43f24',
  ink: '#e8e8ea',
  inkMuted: '#9a9aa2',
}

export const LIGHT_TOKENS: TokenSet = {
  background: '#f7f7f9',
  surface: '#ffffff',
  surfaceHover: '#f0f0f5',
  border: '#d1d1d6',
  cinnabar: '#dc4c2e',
  cinnabarDark: '#c43f24',
  ink: '#1e1e2f',
  inkMuted: '#6e6e78',
}

export const EDITORIAL_TOKENS: TokenSet = {
  background: '#fbf0d9',
  surface: '#f4e4c1',
  surfaceHover: '#e8dad0',
  border: '#c43e20',
  cinnabar: '#dc4c2e',
  cinnabarDark: '#a7301e',
  ink: '#3e2723',
  inkMuted: '#7b685c',
}

export const HIGH_CONTRAST_TOKENS: TokenSet = {
  background: '#000000',
  surface: '#121212',
  surfaceHover: '#1e1e1e',
  border: '#ffffff',
  cinnabar: '#ff3300',
  cinnabarDark: '#cc2a00',
  ink: '#ffffff',
  inkMuted: '#b3b3b3',
}