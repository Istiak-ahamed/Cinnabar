import { MapPin, Ruler, Upload } from 'lucide-react'
import React, { useState } from 'react'
import type { MapData, MapPin as MapPinType } from '../lib/types'
import { useVaultStore } from '../store/useVaultStore'
import { CoachmarkBanner } from '../components/onboarding/CoachmarkBanner'

export const MapsView: React.FC = () => {
  const maps = useVaultStore((s) => s.maps)
  const loreCards = useVaultStore((s) => s.loreCards)
  const saveMap = useVaultStore((s) => s.saveMap)
  const setActiveLore = useVaultStore((s) => s.setActiveLore)
  const setActiveView = useVaultStore((s) => s.setActiveView)

  const activeMap: MapData | undefined = maps[0]
  const [selectedPin, setSelectedPin] = useState<MapPinType | null>(null)
  const [rulerMode, setRulerMode] = useState(false)
  const [rulerPts, setRulerPts] = useState<Array<{ x: number; y: number }>>([])
  const [dropMode, setDropMode] = useState(false)

  if (!activeMap) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-ink-muted)' }}>
        No map found in this vault yet.
      </div>
    )
  }

  const handleMapClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000) / 10
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 1000) / 10

    if (rulerMode) {
      setRulerPts((prev) => (prev.length >= 2 ? [{ x, y }] : [...prev, { x, y }]))
      return
    }
    if (dropMode) {
      const label = window.prompt('Pin label:')
      if (!label?.trim()) {
        setDropMode(false)
        return
      }
      const pin: MapPinType = {
        id: `pin-${Date.now()}`,
        layerId: activeMap.layers[0]?.id || 'sects',
        x,
        y,
        label: label.trim(),
        kind: 'city',
        color: '#dc4c2e',
      }
      await saveMap({ ...activeMap, pins: [...activeMap.pins, pin] })
      setSelectedPin(pin)
      setDropMode(false)
    }
  }

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        void saveMap({ ...activeMap, imagePath: reader.result })
      }
    }
    reader.readAsDataURL(file)
  }

  const distKm =
    rulerPts.length === 2
      ? Math.round(
          Math.hypot(rulerPts[1].x - rulerPts[0].x, rulerPts[1].y - rulerPts[0].y) *
            activeMap.scaleKmPerPercent *
            10,
        ) / 10
      : null

  const visibleLayerIds = new Set(activeMap.layers.filter((l) => l.visible).map((l) => l.id))

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <CoachmarkBanner
        id="maps-coachmark"
        title="Map Pins"
        description="Click 'Drop Pin' in the map toolbar to place locators. Each pin has a color (#dc4c2e cinnabar) and can be linked to a lore card."
        onDismiss={() => {}}
        autoShow={true}
      />
      <div style={{ padding: '0.65rem 1.25rem', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <strong style={{ fontSize: 13 }}>{activeMap.name}</strong>
          {distKm !== null && (
            <span style={{ marginLeft: 12, fontSize: 11.5, color: 'var(--color-gold)', fontWeight: 600 }}>
              Distance: {distKm} km (~{Math.max(1, Math.round(distKm / 35))}d on foot · ~{Math.max(1, Math.round(distKm / 120))}d riding)
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            type="button"
            className={dropMode ? 'btn-cinnabar' : 'btn-ghost'}
            onClick={() => { setDropMode((v) => !v); setRulerMode(false) }}
          >
            <MapPin size={12} /> {dropMode ? 'Click Map…' : 'Drop Pin'}
          </button>
          <button
            type="button"
            className={rulerMode ? 'btn-cinnabar' : 'btn-ghost'}
            onClick={() => { setRulerMode((v) => !v); setDropMode(false); setRulerPts([]) }}
          >
            <Ruler size={12} /> Ruler
          </button>
          <label className="btn-ghost" style={{ cursor: 'pointer' }}>
            <Upload size={12} /> Import Map
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUploadImage} />
          </label>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        {/* Map Canvas */}
        <div style={{ flex: 1, padding: '1rem', overflow: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-background)' }}>
          <div
            onClick={(e) => void handleMapClick(e)}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 1080,
              borderRadius: 10,
              overflow: 'hidden',
              border: '1px solid var(--color-border)',
              cursor: dropMode || rulerMode ? 'crosshair' : 'default',
            }}
          >
            <img src={activeMap.imagePath} alt={activeMap.name} style={{ width: '100%', display: 'block', userSelect: 'none' }} />

            {/* Ruler Line */}
            {rulerPts.length === 2 && (
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                <line
                  x1={`${rulerPts[0].x}%`}
                  y1={`${rulerPts[0].y}%`}
                  x2={`${rulerPts[1].x}%`}
                  y2={`${rulerPts[1].y}%`}
                  stroke="#c49a3a"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
              </svg>
            )}

            {/* Pins */}
            {activeMap.pins
              .filter((p) => visibleLayerIds.has(p.layerId))
              .map((pin) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedPin(pin)
                  }}
                  style={{
                    position: 'absolute',
                    left: `${pin.x}%`,
                    top: `${pin.y}%`,
                    transform: 'translate(-50%, -100%)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: 0,
                  }}
                >
                  <span style={{ background: 'rgba(13,13,15,0.88)', color: '#e8e8ea', fontSize: 11, fontWeight: 600, padding: '2px 7px', borderRadius: 4, border: `1px solid ${pin.color}`, whiteSpace: 'nowrap', marginBottom: 2 }}>
                    {pin.label}
                  </span>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: pin.color, border: '2px solid #fff', boxShadow: '0 2px 6px rgba(0,0,0,0.6)' }} />
                </button>
              ))}
          </div>
        </div>

        {/* Layers + Pin Inspector */}
        <aside style={{ width: 260, borderLeft: '1px solid var(--color-border)', background: 'var(--color-surface)', padding: '0.9rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-ink-muted)', marginBottom: 6 }}>
              Map Layers
            </div>
            {activeMap.layers.map((layer) => (
              <label key={layer.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, marginBottom: 5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={layer.visible}
                  onChange={() => {
                    void saveMap({
                      ...activeMap,
                      layers: activeMap.layers.map((l) => (l.id === layer.id ? { ...l, visible: !l.visible } : l)),
                    })
                  }}
                />
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: layer.color }} />
                {layer.name}
              </label>
            ))}
          </div>

          {selectedPin && (
            <div style={{ background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '0.75rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <strong style={{ fontSize: 13 }}>{selectedPin.label}</strong>
              <select
                className="cinnabar-select"
                style={{ fontSize: 11.5 }}
                value={selectedPin.lorePath || ''}
                onChange={(e) => {
                  const updated = { ...selectedPin, lorePath: e.target.value }
                  setSelectedPin(updated)
                  void saveMap({
                    ...activeMap,
                    pins: activeMap.pins.map((p) => (p.id === updated.id ? updated : p)),
                  })
                }}
              >
                <option value="">Link to Lore Card…</option>
                {loreCards.map((c) => <option key={c.path} value={c.path}>{c.frontmatter.name}</option>)}
              </select>
              {selectedPin.lorePath && (
                <button
                  type="button"
                  className="btn-cinnabar"
                  onClick={() => {
                    setActiveLore(selectedPin.lorePath!, true)
                    setActiveView('bible')
                  }}
                >
                  Open Lore Article
                </button>
              )}
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  void saveMap({ ...activeMap, pins: activeMap.pins.filter((p) => p.id !== selectedPin.id) })
                  setSelectedPin(null)
                }}
              >
                Delete Pin
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
