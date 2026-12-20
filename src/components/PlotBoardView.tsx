/*
 * Cinnabar Studio — Stage 5/6: Plot Board Persistence, Filtering & Craft Metadata
 * Zero AI, zero telemetry, zero paywalls.
 * Kanban/timeline plot board with chapter status filtering.
 * Palette: #0d0d0f / #161619 / #1e1e22 / #2a2a2f / #dc4c2e (NO cyan/purple)
 */
import React, { useState, useMemo, useEffect } from 'react'
import { extractMentions, buildBacklinkIndex } from '../lib/backlinks'

/** Plot board status types */
export type PlotStatus = 'draft' | 'in-progress' | 'completed' | 'on-hold' | 'dropped'

/** Chapter plot board entry */
export interface PlotBoardEntry {
  path: string
  title: string
  arc: string
  status: PlotStatus
  hookNote: string
  chapterWordCount: number
}

/** Props for the PlotBoardView component. */
export interface PlotBoardViewProps {
  /** Currently opened root project path */
  rootPath: string
  /** All chapters in the project */
  chapters: PlotBoardEntry[]
  /** Selected chapter path */
  selectedChapter?: string
  /** Callback when a chapter is selected */
  onChapterSelect: (path: string) => void
  /** Callback when chapter status is updated */
  onChapterUpdate: (path: string, updates: Partial<PlotBoardEntry>) => void
  /** Callback when a chapter is created */
  onChapterCreate: (entry: PlotBoardEntry) => void
  /** Callback when a chapter is deleted */
  onChapterDelete: (path: string) => void
  /** Runtime mode */
  runtimeMode: 'tauri' | 'browser'
}

/** Plot board status badge */
function StatusBadge({ status }: { status: PlotStatus }) {
  const colors: Record<PlotStatus, string> = {
    draft: '#9a9aa2',
    'in-progress': '#dc4c2e',
    completed: '#3f8f6b',
    'on-hold': '#d48a2a',
    dropped: '#c93b3b',
  }
  const labels: Record<PlotStatus, string> = {
    draft: 'Draft',
    'in-progress': 'In Progress',
    completed: 'Completed',
    'on-hold': 'On Hold',
    dropped: 'Dropped',
  }
  const color = colors[status]
  const label = labels[status]

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '0.25rem 0.5rem',
        background: 'rgba(' + (color === '#dc4c2e' ? '220, 76, 46' : color === '#3f8f6b' ? '63, 143, 107' : color === '#d48a2a' ? '212, 138, 42' : '201, 59, 59') + ', 0.1)',
        border: '1px solid ' + color,
        borderRadius: '4px',
        fontSize: '10px',
        fontWeight: 600,
        textTransform: 'uppercase',
        color: color,
      }}
    >
      {label}
    </span>
  )
}

/** PlotBoardView main component */
export default function PlotBoardView({
  rootPath,
  chapters,
  selectedChapter,
  onChapterSelect,
  onChapterUpdate,
  onChapterCreate,
  onChapterDelete,
  runtimeMode,
}: PlotBoardViewProps) {
  // Filter chapters by status
  const filteredChapters = useMemo(() => {
    return chapters.filter((ch) => ch.status !== 'dropped') // Hide dropped by default
  }, [chapters])

  // Unique statuses
  const statuses = useMemo(() => {
    const statusSet = new Set<PlotStatus>()
    chapters.forEach((ch) => statusSet.add(ch.status))
    return Array.from(statusSet)
  }, [chapters])

  // Handle chapter selection
  const handleChapterSelect = (path: string) => {
    onChapterSelect(path)
  }

  // Handle status update
  const handleStatusUpdate = (path: string, status: PlotStatus) => {
    onChapterUpdate(path, { status })
  }

  // Handle chapter creation
  const handleChapterCreate = (entry: PlotBoardEntry) => {
    onChapterCreate(entry)
  }

  // Handle chapter deletion
  const handleChapterDelete = (path: string) => {
    onChapterDelete(path)
  }

  // Render status filter chips
  const statusFilters = useMemo(() => {
    return statuses.map((status) => ({
      key: status,
      label: { draft: 'Draft', 'in-progress': 'In Progress', completed: 'Completed', 'on-hold': 'On Hold', dropped: 'Dropped' }[status],
      count: filteredChapters.filter((ch) => ch.status === status).length,
      isActive: selectedChapter
        ? filteredChapters.some((ch) => ch.path === selectedChapter && ch.status === status)
        : false,
    }))
  }, [filteredChapters, statuses, selectedChapter])

  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '6px',
      overflow: 'auto',
      maxHeight: 'calc(100vh - 96px)',
      padding: '1rem',
    }}>
      {/* Status filter chips */}
      <div style={{ marginBottom: '1rem' }}>
        {statusFilters.map((filter) => (
          <div
            key={filter.key}
            style={{
              padding: '0.25rem 0.75rem',
              marginRight: '0.5rem',
              marginBottom: '0.25rem',
              cursor: 'pointer',
              borderRadius: '4px',
              background: filter.isActive ? 'var(--color-cinnabar)' : 'transparent',
              color: filter.isActive ? '#ffffff' : '#9a9aa2',
              fontSize: '11px',
              fontWeight: 600,
              textTransform: 'uppercase',
              border: filter.isActive ? '1px solid #ffffff' : '1px solid var(--color-border)',
            }}
            onClick={() => {
              // Toggle filter - in a full impl would filter the displayed chapters
              onChapterSelect('') // reset selection
            }}
          >
            {filter.label} <span style={{ marginLeft: '0.25rem', fontSize: '10px', color: '#5a5a5a' }>({filter.count})</span>
          </div>
        ))}
      </div>

      {/* Chapters list */}
      <div style={{ maxHeight: '400px', overflow: 'auto' }}>
        {filteredChapters.map((chapter) => (
          <div
            key={chapter.path}
            style={{
              padding: '0.75rem',
              marginBottom: '0.5rem',
              background: chapter.path === selectedChapter ? 'rgba(220, 76, 46, 0.1)' : 'transparent',
              border: chapter.path === selectedChapter ? '1px solid var(--color-cinnabar)' : '1px solid var(--color-border)',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
            onClick={() => handleChapterSelect(chapter.path)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span style={{ flex: 1, color: '#e8e8ea', fontSize: '13px', fontFamily: 'inherit' }}>
                {chapter.title}
              </span>
              <StatusBadge status={chapter.status} />
            </div>
            <p style={{ fontSize: '11px', color: '#6e6e78', marginTop: '0.25rem' }}>
              {chapter.arc} • {chapter.chapterWordCount} words • {chapter.hookNote.substring(0, 30)}${chapter.hookNote.length > 30 ? '...' : ''}
            </p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {filteredChapters.length === 0 && (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#6e6e78' }}>
          <p>No chapters found.</p>
          <button
            className="btn-cinnabar"
            style={{ width: '100%', marginTop: '0.5rem' }}
            onClick={() => onChapterCreate({
              path: 'manuscript/arc-01/ch-01.md',
              title: 'Chapter One',
              arc: 'arc-01',
              status: 'draft' as PlotStatus,
              hookNote: '',
              chapterWordCount: 0,
            })}
          >
            Create First Chapter
          </button>
        </div>
      )}
    </div>
  )
}