/*
 * Cinnabar Studio — Stage 10: Night Mode & Accessibility & Performance Optimization
 * Zero AI, zero telemetry, zero paywalls.
 * Enhanced color contrast, keyboard navigation, reduced motion, screen reader support.
 * Palette: #0d0d0f / #161619 / #1e1e22 / #2a2a2f / #dc4c2e (NO cyan/purple)
 */

/** Reduced motion preference */
export type ReducedMotion = 'no-preference' | 'reduce' | 'reduce-reduced'

/** Color scheme preference */
export type ColorScheme = 'light' | 'dark' | 'high-contrast'

/** Accessibility settings state */
export interface AccessibilitySettings {
  /** Reduced motion preference */
  reducedMotion: ReducedMotion
  /** Color scheme */
  colorScheme: ColorScheme
  /** Reduced transparency */
  reducedTransparency: boolean
  /** High contrast mode */
  highContrast: boolean
  /** Focus ring visibility */
  focusVisible: boolean
  /** Keyboard navigation aid */
  keyboardNavigation: boolean
  /** Font size scaling */
  fontSize: number
  /** Line height scaling */
  lineHeight: number
}

/** Default accessibility settings */
export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  reducedMotion: 'no-preference',
  colorScheme: 'dark',
  reducedTransparency: false,
  highContrast: false,
  focusVisible: true,
  keyboardNavigation: true,
  fontSize: 16,
  lineHeight: 165,
}

/** Check if reduced motion is preferred */
export function prefersReducedMotion(): ReducedMotion {
  if (typeof window === 'undefined') return 'no-preference'

  const match = window.matchMedia('(prefers-reduced-motion: reduce)')
  if (match.preference === 'reduce') return 'reduce'
  return 'no-preference'
}

/** Check if high contrast is preferred */
export function prefersHighContrast(): boolean {
  if (typeof window === 'undefined') return false
  const match = window.matchMedia('(prefers-contrast: more)')
  return match.matches
}

/** Check if dark mode is preferred */
export function prefersDarkMode(): boolean {
  if (typeof window === 'undefined') return true
  const match = window.matchMedia('(prefers-color-scheme: dark)')
  return match.matches
}

/** Color contrast ratio calculator */
export function calculateContrast(hex1: string, hex2: string): number {
  const lum = (hex: string) => {
    const rgb = hex.replace('#', '').match(/.{2}/g).map(channel => parseInt(channel, 16))
    const toLinear = (c: number) => {
      const cNorm = c / 255
      return cNorm <= 0.03928 ? cNorm / 12.92 : Math.pow((cNorm + 0.055) / 1.055, 2.4)
    }
    const [r, g, b] = rgb.map(toLinear)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }

  const l1 = lum(hex1)
  const l2 = lum(hex2)
  return l1 > l2 ? (l1 + 0.05) / (l2 + 0.05) : (l2 + 0.05) / (l1 + 0.05)
}

/** Check if contrast ratio meets WCAG AA (4.5:1) for normal text */
export function meetsWcagAa(hex1: string, hex2: string): boolean {
  const ratio = calculateContrast(hex1, hex2)
  return ratio >= 4.5
}

/** Check if contrast ratio meets WCAG AAA (7:1) for normal text */
export function meetsWcagAaa(hex1: string, hex2: string): boolean {
  const ratio = calculateContrast(hex1, hex2)
  return ratio >= 7.0
}

/** Focus ring styles */
export const focusRingStyles = {
  /** Standard focus ring */
  standard: '2px solid var(--color-cinnabar), 0 0 0 2px rgba(220, 76, 46, 0.1)',
  /** Focus ring for high contrast mode */
  highContrast: '2px solid #ffffff, 0 0 0 2px #000000',
  /** Reduced focus ring */
  reduced: '1px solid var(--color-cinnabar)',
  /** No focus ring (not recommended for accessibility) */
  none: 'none',
}

/** Skip link for keyboard navigation */
export function createSkipLink({
  href,
  label = 'Skip to main content',
}: { href: string; label?: string }): HTMLAnchorElement {
  const link = document.createElement('a')
  link.href = href
  link.textContent = label
  link.style.cssText = [
    'position: absolute',
    'left: -999px',
    'top: auto',
    'width: 1px',
    'height: 1px',
    'overflow: hidden',
    'clip: rect(0, 0, 0, 0)',
    'z-index: -1',
    'transition: left 0.1s',
  ].join('; ')
  link.addEventListener('focus', () => {
    link.style.left = '0.5rem'
    link.style.top = '0.5rem'
    link.style.width = 'auto'
    link.style.height = 'auto'
    link.style.overflow = 'visible'
    link.style.clip = 'rect(0, auto, auto, 0)'
  })
  link.addEventListener('blur', () => {
    link.style.left = '-999px'
    link.style.top = 'auto'
    link.style.width = '1px'
    link.style.height = '1px'
    link.style.overflow = 'hidden'
    link.style.clip = 'rect(0, 0, 0, 0)'
  })
  return link
}

/** Announce message to screen readers */
export function announceToScreenReader(message: string, politeness = 'polite'): void {
  const region = document.getElementById('cinnabar-aria-region')
  if (!region) {
    const container = document.createElement('div')
    container.id = 'cinnabar-aria-region'
    container.setAttribute('role', 'status')
    container.setAttribute('aria-live', politeness)
    container.style.cssText = [
      'position: absolute',
      'left: -999px',
      'top: auto',
      'width: 1px',
      'height: 1px',
      'overflow: hidden',
      'clip: rect(0, 0, 0, 0)',
    ].join('; ')
    document.body.appendChild(container)
  }
  ;(document.getElementById('cinnabar-aria-region') as HTMLElement).textContent = message
}

/** Set accessibility preferences from settings */
export function applyAccessibilitySettings(settings: Partial<AccessibilitySettings>): void {
  if (settings.reducedMotion !== undefined) {
    const motion: ReducedMotion = settings.reducedMotion
    const preference = motion === 'reduce' ? 'reduce' : motion === 'reduce-reduced' ? 'reduce' : 'no-preference'
    if (typeof window !== 'undefined') {
      const match = window.matchMedia('(prefers-reduced-motion: reduce)')
      if (preference === 'reduce' || (preference === 'no-preference' && match.preference === 'reduce')) {
        document.body.style.transitionDuration = '0s'
      } else {
        document.body.style.transitionDuration = ''
      }
    }
  }

  if (settings.colorScheme !== undefined) {
    if (typeof window !== 'undefined') {
      document.body.dataset.theme = settings.colorScheme
    }
  }

  if (settings.reducedTransparency !== undefined) {
    if (typeof window !== 'undefined') {
      document.body.style.backdropFilter = settings.reducedTransparency ? 'none' : ''
    }
  }

  if (settings.highContrast !== undefined) {
    if (typeof window !== 'undefined') {
      document.body.dataset.highContrast = settings.highContrast ? 'true' : 'false'
    }
  }

  if (settings.focusVisible !== undefined) {
    if (typeof window !== 'undefined') {
      const enabled = settings.focusVisible
      const rule = enabled
        ? ':focus-visible { outline: 2px solid var(--color-cinnabar); outline-offset: 2px }'
        : ':focus { outline: none }'
      const style = document.createElement('style')
      style.textContent = rule
      document.head.appendChild(style)
    }
  }

  if (settings.fontSize !== undefined) {
    if (typeof window !== 'undefined') {
      document.body.style.fontSize = `${settings.fontSize}px`
    }
  }

  if (settings.lineHeight !== undefined) {
    if (typeof window !== 'undefined') {
      document.body.style.lineHeight = `${settings.lineHeight}`
    }
  }
}

/** Initialize accessibility features on mount */
export function initAccessibility(settings?: Partial<AccessibilitySettings>): void {
  const config = { ...DEFAULT_ACCESSIBILITY_SETTINGS, ...settings }
  applyAccessibilitySettings(config)

  // Set up preference listeners
  if (typeof window !== 'undefined') {
    // Respect system preferences
    const reducedMotionMatch = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotionMatch.addEventListener('change', (e) => {
      const motion = e.matches ? 'reduce' : 'no-preference'
      applyAccessibilitySettings({ reducedMotion: motion })
    })

    const darkModeMatch = window.matchMedia('(prefers-color-scheme: dark)')
    darkModeMatch.addEventListener('change', (e) => {
      applyAccessibilitySettings({ colorScheme: e.matches ? 'dark' : 'light' })
    })

    const contrastMatch = window.matchMedia('(prefers-contrast: more)')
    contrastMatch.addEventListener('change', (e) => {
      applyAccessibilitySettings({ highContrast: e.matches })
    })
  }
}

/** Reduced motion hook */
export function useReducedMotion(): ReducedMotion {
  const [motion, setMotion] = typeof window !== 'undefined'
    ? (() => {
        const match = window.matchMedia('(prefers-reduced-motion: reduce)')
        const prefers = match.preference === 'reduce' ? 'reduce' : 'no-preference'
        setMotion(prefers)
        return prefers
      })()
    : 'no-preference'

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const match = window.matchMedia('(prefers-reduced-motion: reduce)')
      match.addEventListener('change', (e) => {
        setMotion(e.matches ? 'reduce' : 'no-preference')
      })
    }
  }, [])

  return motion
}

/** Reduced transparency hook */
export function useReducedTransparency(): boolean {
  const [transparent, setTransparent] = typeof window !== 'undefined'
    ? (() => {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)')
        setTransparent(!prefersDark.matches)
        return !prefersDark.matches
      })()
    : false

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const darkMode = window.matchMedia('(prefers-color-scheme: dark)')
      const handler = () => {
        setTransparent(!darkMode.matches)
      }
      setTransparent(!darkMode.matches)
      darkMode.addEventListener('change', handler)
      return () => darkMode.removeEventListener('change', handler)
    }
  }, [])

  return transparent
}

/** High contrast hook */
export function useHighContrast(): boolean {
  const [highContrast, setHighContrast] = typeof window !== 'undefined'
    ? (() => {
        const match = window.matchMedia('(prefers-contrast: more)')
        setHighContrast(match.matches)
        return match.matches
      })()
    : false

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const match = window.matchMedia('(prefers-contrast: more)')
      match.addEventListener('change', (e) => {
        setHighContrast(e.matches)
      })
    }
  }, [])

  return highContrast
}

/** Focus visible hook */
export function useFocusVisible(): boolean {
  const [visible, setVisible] = typeof window !== 'undefined'
    ? (() => {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
        const base = !prefersReduced.matches
        setVisible(base)
        return base
      })()
    : true

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const motionMatch = window.matchMedia('(prefers-reduced-motion: reduce)')
      const handler = () => {
        setVisible(!motionMatch.matches)
      }
      setVisible(!motionMatch.matches)
      motionMatch.addEventListener('change', handler)
      return () => motionMatch.removeEventListener('change', handler)
    }
  }, [])

  return visible
}