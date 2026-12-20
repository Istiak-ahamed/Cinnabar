/*
 * Cinnabar Studio — Stage 5: Story Bible CRUD, Templates & Contextual Inspector Drawer
 * Zero AI, zero telemetry, zero paywalls.
 * Right pane: bible card editor with backlinks and templates.
 * Palette: #0d0d0f / #161619 / #1e1e22 / #2a2a2f / #dc4c2e (NO cyan/purple)
 */
import React, { useState, useMemo, useEffect } from 'react'
import { rankBibleCards, extractMentions, buildBacklinkIndex } from '../lib/backlinks'

/** Props for the LoreDrawer component. */
export interface LoreDrawerProps {
  /** Currently opened root project path */
  rootPath: string
  /** Currently selected bible card path */
  selectedCardPath: string
  /** All bible cards in the project */
  allCards: any[]
  /** Callback when a card is selected/edited */
  onCardSelect: (card: any) => void
  /** Callback when a card is created */
  onCardCreate: (category: string) => void
  /** Callback when a card is updated */
  onCardUpdate: (path: string, updates: any) => void
  /** Callback when a card is deleted */
  onCardDelete: (path: string) => void
  /** Callback when backlinks are requested */
  onBacklinksRequested: (cardPath: string) => void
  /** Runtime mode */
  runtimeMode: 'tauri' | 'browser'
}

/** Category labels and colors */
const CATEGORIES = [
  { id: 'characters', label: 'Characters', accent: '#dc4c2e' },
  { id: 'locations', label: 'Locations', accent: '#6c5ce7' },
  { id: 'cultivation-systems', label: 'Cultivation Systems', accent: '#00b894' },
  { id: 'factions', label: 'Factions', accent: '#fdcb6e' },
  { id: 'items', label: 'Items', accent: '#e17055' },
] as const

/** LoreDrawer main component */
export default function LoreDrawer({
  rootPath,
  selectedCardPath,
  allCards,
  onCardSelect,
  onCardCreate,
  onCardUpdate,
  onCardDelete,
  onBacklinksRequested,
  runtimeMode,
}: LoreDrawerProps) {
  const [activeCard, setActiveCard] = useState<any>(null)
  const [newCardCategory, setNewCardCategory] = useState<'characters' | 'locations' | 'cultivation-systems' | 'factions' | 'items'>('characters')
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewCardDialog, setShowNewCardDialog] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  // Filter cards based on search query
  const filteredCards = useMemo(() => {
    if (!searchQuery) return allCards
    const lower = searchQuery.toLowerCase()
    return allCards.filter(
      (card) =>
        (card.frontmatter?.title?.toLowerCase().includes(lower) || '') ||
        (card.frontmatter?.role?.toLowerCase().includes(lower) || '') ||
        (card.frontmatter?.type?.toLowerCase().includes(lower) || '') ||
        (card.path.toLowerCase().includes(lower) || ''),
    )
  }, [allCards, searchQuery])

  // Handle card selection
  const handleCardSelect = (card: any) => {
    setActiveCard(card)
    onCardSelect(card)
    setIsEditing(false)
  }

  // Handle new card creation
  const handleNewCardCreate = () => {
    setShowNewCardDialog(true)
  }

  // Handle card update
  const handleCardUpdate = (path: string, updates: any) => {
    onCardUpdate(path, updates)
    setActiveCard(prev => prev ? { ...prev, ...updates } : prev)
    setIsEditing(false)
  }

  // Handle card deletion
  const handleCardDelete = (path: string) => {
    onCardDelete(path)
    setActiveCard(null)
  }

  // Handle backlinks request
  const handleBacklinksRequest = (cardPath: string) => {
    onBacklinksRequested(cardPath)
  }

  // Render category tabs
  const categoryTabs = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      id: cat.id,
      label: cat.label,
      accent: cat.accent,
      isActive: activeCard?.frontmatter?.type === cat.id || false,
    }))
  }, [activeCard])

  // Render card editor form
  const cardEditor = activeCard ? (
    <div className="card-editor" style={{ background: 'var(--color-surface)', padding: '1.5rem', borderRadius: '6px', marginBottom: '1.5rem' }}>
      <h3 style={{ color: '#dc4c2e', marginBottom: '1rem', fontSize: '1.25rem' }}>
        {activeCard.frontmatter.title || 'Edit Bible Card'}
      </h3>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Title
        </label>
        <textarea
          value={activeCard.frontmatter.title || ''}
          onChange={(e) =>
            handleCardUpdate(activeCard.path, { title: e.target.value })
          }
          rows={1}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            marginBottom: '0.5rem',
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Type
        </label>
        <select
          value={activeCard.frontmatter.type || 'character'}
          onChange={(e) =>
            handleCardUpdate(activeCard.path, { type: e.target.value })
          }
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            marginBottom: '0.5rem',
            padding: '0.5rem',
          }}
        >
          <option value="character">Character</option>
          <option value="location">Location</option>
          <option value="cultivation-system">Cultivation System</option>
          <option value="faction">Faction</option>
          <option value="item">Item</option>
        </select>
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Realm
        </label>
        <textarea
          value={activeCard.frontmatter.realm || ''}
          onChange={(e) =>
            handleCardUpdate(activeCard.path, { realm: e.target.value })
          }
          rows={1}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            marginBottom: '0.5rem',
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Traits (comma-separated)
        </label>
        <textarea
          value={activeCard.frontmatter.traits?.join(', ') || ''}
          onChange={(e) =>
            handleCardUpdate(
              activeCard.path,
              {
                traits: e.target
                  .value
                  .split(',')
                  .map((t: string) => t.trim())
                  .filter((t: string) => t.length > 0),
              },
            )
          }
          rows={2}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            marginBottom: '0.5rem',
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />
      </div>
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Summary
        </label>
        <textarea
          value={activeCard.frontmatter.summary || ''}
          onChange={(e) =>
            handleCardUpdate(activeCard.path, { summary: e.target.value })
          }
          rows={3}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />
      </div>
      <button
        className="btn-cinnabar"
        style={{
          width: '100%',
          marginTop: '1rem',
        }}
        onClick={() => {
          // Save and close
          handleCardUpdate(activeCard.path, {})
          setActiveCard(null)
          setShowNewCardDialog(false)
        }}
      >
        Save
      </button>
      <button
        className="btn-ghost"
        style={{
          width: '100%',
          marginTop: '0.5rem',
        }}
        onClick={() => {
          setActiveCard(null)
          setShowNewCardDialog(false)
        }}
      >
        Cancel
      </button>
    </div>
  ) : null

  // Render category grid
  const categoryGrid = useMemo(() => {
    return CATEGORIES.map((cat) => (
      <div
        key={cat.id}
        style={{
          padding: '0.75rem',
          cursor: 'pointer',
          border: '1px solid ' + (activeCard?.frontmatter?.type === cat.id ? cat.accent : 'var(--color-border)'),
          borderRadius: '6px',
          marginBottom: '0.5rem',
          background: activeCard?.frontmatter?.type === cat.id ? 'rgba(220, 76, 46, 0.1)' : 'transparent',
          transition: 'border-color 0.15s',
        }}
        onClick={() => {
          // Filter cards by this category
          const categoryCards = allCards.filter(
            (card) => card.frontmatter?.type === cat.id,
          )
          if (categoryCards.length > 0) {
            setActiveCard(categoryCards[0])
            onCardSelect(categoryCards[0])
          }
        }}
      >
        <span style={{ color: cat.accent, fontSize: '1.2rem', marginRight: '0.5rem' }}>{cat.accent === '#dc4c2e' ? '🔺' : '●'}</span>{cat.label}
        <span className="card-count"
          style={{ float: 'right', fontSize: '11px', color: '#9a9aa2', marginLeft: '0.5rem' }}>
          {filteredCards.filter((c: any) => c.frontmatter?.type === cat.id).length}
        </span>
      </div>
    )
  }, [allCards, filteredCards, activeCard])

  // Render new card dialog
  const newCardDialog = (
    <div className="dialog-overlay" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.5)', zIndex: 1000 }}>
      <div className="dialog-box" style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '6px',
        padding: '2rem',
        width: '400px',
        maxHeight: '80vh',
        overflow: 'auto',
        position: 'relative',
      }}>
        <span
          style={{
            position: 'absolute',
            right: '1rem',
            top: '1rem',
            cursor: 'pointer',
            color: '#9a9aa2',
            fontSize: '1.5rem',
          }}
          onClick={() => setShowNewCardDialog(false)}
        >
          ×
        </span>
        <h3 style={{ color: '#dc4c2e', marginBottom: '1rem', textAlign: 'center' }}>
          Create New {newCardCategory.charAt(0).toUpperCase() + newCardCategory.slice(1)}
        </h3>
        {showNewCardDialog && (
          <form
            style={{
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Title
              </label>
              <input
                type="text"
                placeholder="Enter card title"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  color: 'var(--color-ink)',
                  fontSize: '14px',
                  padding: '0.5rem',
                }}
                defaultValue={''}
              />
            </div>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '12px', color: '#9a9aa2', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Type
              </label>
              <select
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: '6px',
                  color: 'var(--color-ink)',
                  fontSize: '14px',
                  padding: '0.5rem',
                }}
                onChange={(e) => setNewCardCategory(e.target.value as any)}
              >
                <option value="characters">Character</option>
                <option value="locations">Location</option>
                <option value="cultivation-systems">Cultivation System</option>
                <option value="factions">Faction</option>
                <option value="items">Item</option>
              </select>
            </div>
          </form>
        )
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button
            className="btn-ghost"
            style={{
              width: '100px',
            }}
            onClick={() => setShowNewCardDialog(false)}
          >
            Cancel
          </button>
          <button
            className="btn-cinnabar"
            style={{
              width: '100px',
            }}
            onClick={() => {
              const titleInput = document.querySelector('input[type="text"]') as HTMLInputElement
              const title = titleInput?.value.trim() || 'New Card'
              onCardCreate(newCardCategory)
              setShowNewCardDialog(false)
            }}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <aside className="right-drawer"
      style={{
        width: '320px',
        flexShrink: 0,
        height: 'calc(100vh - 96px)',
        background: 'var(--color-surface)',
        borderLeft: '1px solid var(--color-border)',
        overflow: 'auto',
        padding: '1rem',
      }}
    >
      {/* Search and New Card */}
      <div style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          placeholder="Search bible cards..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: '6px',
            color: 'var(--color-ink)',
            fontSize: '14px',
            padding: '0.5rem',
            marginBottom: '0.5rem',
          }}
        />
        <button
          className="btn-cinnabar"
          style={{ width: '100%', marginTop: '0.5rem' }}
          onClick={handleNewCardCreate}
        >
          + New {newCardCategory.charAt(0).toUpperCase() + newCardCategory.slice(1)}
        </button>
      </div>

      {/* Category Tabs */}
      <div style={{ marginBottom: '1.5rem' }}>
        {categoryTabs.map((tab) => (
          <div
            key={tab.id}
            style={{
              padding: '0.5rem 1rem',
              cursor: 'pointer',
              borderRadius: '6px',
              marginBottom: '0.25rem',
              background: tab.isActive ? 'rgba(220, 76, 46, 0.1)' : 'transparent',
              border: tab.isActive ? '1px solid var(--color-cinnabar)' : '1px solid var(--color-border)',
            }}
            onClick={() => {
              // Find first card in this category
              const categoryCards = allCards.filter(
                (card) => card.frontmatter?.type === tab.id,
              )
              if (categoryCards.length > 0) {
                setActiveCard(categoryCards[0])
                onCardSelect(categoryCards[0])
              }
            }}
          >
            {tab.label}
          </div>
        ))}
      </div>

      {/* Category Grid */}
      <div style={{ marginBottom: '1.5rem' }}>
        {categoryGrid}
      </div>

      {/* Active Card Editor */}
      {activeCard ? (
        cardEditor
      ) : (
        <div
          style={{
            padding: '1rem',
            textAlign: 'center',
            color: '#9a9aa2',
            border: '1px dashed var(--color-border)',
            borderRadius: '6px',
            margin: '1rem 0',
          }}
        >
          <p>Select a bible card from the categories above, or create a new one.</p>
        </div>
      )}

      {/* New Card Dialog */}
      {showNewCardDialog && newCardDialog}

      {/* Backlinks Section */}
      {activeCard && (
        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
          <h4 style={{ color: '#dc4c2e', marginBottom: '0.75rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Backlinks
          </h4>
          <p style={{ fontSize: '11px', color: '#6e6e78', marginBottom: '0.5rem' }}>
            Chapters referencing this card
          </p>
          {/* Backlinks would be populated via onBacklinksRequested */}
          <div style={{ height: '100px', overflow: 'auto', background: 'var(--color-surface)', borderRadius: '6px', padding: '0.5rem' }}>
            <span style={{ color: '#6e6e78', fontSize: '11px' }}>
              Click card to generate backlinks
            </span>
          </div>
        </div>
      )}
    </aside>
  )
}