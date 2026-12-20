import React from 'react'
import { COACHMARK_TIPS } from './tourSteps'
import { useOnboarding } from './useOnboarding'

interface CoachmarkBannerProps {
  tipId: string
  message?: string
}

export const CoachmarkBanner: React.FC<CoachmarkBannerProps> = ({ tipId, message }) => {
  const dismissedTips = useOnboarding((s) => s.dismissedTips)
  const dismissTip = useOnboarding((s) => s.dismissTip)

  if (dismissedTips.includes(tipId)) return null
  const text = message || COACHMARK_TIPS[tipId]
  if (!text) return null

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.75rem',
        padding: '0.45rem 0.9rem',
        fontSize: 12,
        color: 'var(--color-ink)',
        background: 'rgba(220,76,46,0.09)',
        borderBottom: '1px solid var(--color-border)',
        borderLeft: '3px solid var(--color-cinnabar)',
      }}
    >
      <span>{text}</span>
      <button
        type="button"
        onClick={() => dismissTip(tipId)}
        className="btn-ghost"
        style={{ padding: '2px 8px', fontSize: 11, flexShrink: 0 }}
      >
        Got it
      </button>
    </div>
  )
}
