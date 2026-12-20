import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Plus, Save } from 'lucide-react'
import React, { useEffect } from 'react'
import { studioDialog } from '../components/ui/useStudioDialog'
import type { CanvasData } from '../lib/types'
import { useVaultStore } from '../store/useVaultStore'
import { CoachmarkBanner } from '../components/onboarding/CoachmarkBanner'

export const SpatialCanvasView: React.FC = () => {
  const canvases = useVaultStore((s) => s.canvases)
  const saveCanvas = useVaultStore((s) => s.saveCanvas)
  const openFileInTab = useVaultStore((s) => s.openFileInTab)
  const setActiveLore = useVaultStore((s) => s.setActiveLore)
  const setActiveView = useVaultStore((s) => s.setActiveView)

  const activeCanvas: CanvasData = canvases[0] ?? {
    id: 'main-arc',
    name: 'Main Spatial Canvas',
    nodes: [],
    edges: [],
    updatedAt: '',
  }

  const toFlowNodes = (c: CanvasData): Node[] =>
    c.nodes.map((n) => ({
      id: n.id,
      position: { x: n.x, y: n.y },
      data: { label: `${n.title}${n.body ? `\n${n.body}` : ''}`, refPath: n.refPath, kind: n.kind },
      style: {
        background: n.kind === 'group' ? 'rgba(42,42,47,0.35)' : 'var(--color-surface)',
        border: `1.5px solid ${n.color || 'var(--color-border)'}`,
        color: 'var(--color-ink)',
        borderRadius: 8,
        padding: '10px 12px',
        width: n.width || (n.kind === 'group' ? 420 : 210),
        height: n.height,
        fontSize: 12,
        whiteSpace: 'pre-wrap' as const,
        zIndex: n.kind === 'group' ? -1 : 1,
      },
    }))

  const toFlowEdges = (c: CanvasData): Edge[] =>
    c.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
      style: { stroke: '#dc4c2e', strokeWidth: 1.5 },
      labelStyle: { fill: '#e8e8ea', fontSize: 10 },
      labelBgStyle: { fill: '#161619' },
    }))

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(toFlowNodes(activeCanvas))
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(toFlowEdges(activeCanvas))

  useEffect(() => {
    setNodes(toFlowNodes(activeCanvas))
    setEdges(toFlowEdges(activeCanvas))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCanvas.id])

  const onConnect = (conn: Connection) => {
    setEdges((eds) =>
      addEdge({ ...conn, style: { stroke: '#dc4c2e', strokeWidth: 1.5 } }, eds),
    )
  }

  const persist = async () => {
    const nextNodes = nodes.map((fn) => {
      const existing = activeCanvas.nodes.find((x) => x.id === fn.id)
      const rawLabel = String(fn.data?.label || '')
      const [title, ...rest] = rawLabel.split('\n')
      return {
        id: fn.id,
        kind: (existing?.kind || 'note') as 'note' | 'scene' | 'lore' | 'group',
        x: Math.round(fn.position.x),
        y: Math.round(fn.position.y),
        width: existing?.width,
        height: existing?.height,
        title: title || 'Note',
        body: rest.join('\n'),
        color: existing?.color || '#dc4c2e',
        refPath: existing?.refPath,
      }
    })
    const nextEdges = edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label ? String(e.label) : undefined,
    }))
    await saveCanvas({ ...activeCanvas, nodes: nextNodes, edges: nextEdges })
  }

  const addNote = async () => {
    const res = await studioDialog.form({
      title: 'New Sticky Note',
      confirmText: 'Add Note',
      fields: [
        { key: 'title', label: 'Note Title', placeholder: 'e.g. Foreshadowing Twist', required: true },
        { key: 'body', label: 'Details (Optional)', type: 'textarea', placeholder: 'Short scene reminder…' },
      ],
    })
    if (!res) return
    const id = `cn-${Date.now()}`
    const content = res.body?.trim() ? `${res.title.trim()}\n${res.body.trim()}` : res.title.trim()
    setNodes((ns) => [
      ...ns,
      {
        id,
        position: { x: 240 + (ns.length % 4) * 32, y: 160 + (ns.length % 4) * 28 },
        data: { label: content, kind: 'note' },
        style: {
          background: 'var(--color-surface)',
          border: '1.5px solid #3b8c6e',
          color: 'var(--color-ink)',
          borderRadius: 8,
          padding: '12px 14px',
          width: 220,
          minHeight: 110,
          fontSize: 12,
          whiteSpace: 'pre-wrap' as const,
        },
      },
    ])
    studioDialog.notify('Sticky note added', res.title.trim(), 'success')
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CoachmarkBanner
        id="canvas-coachmark"
        title="Spatial Canvas"
        description="Place nodes on the infinite canvas and connect them with edges. Great for story beats, scene relationships, or visual brainstorming."
        onDismiss={() => {}}
        autoShow={true}
      />
      <div style={{ padding: '0.65rem 1.25rem', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <strong style={{ fontSize: 13 }}>{activeCanvas.name}</strong>
          <span style={{ fontSize: 11, color: 'var(--color-ink-muted)', marginLeft: 10 }}>
            Drag nodes · Connect handles · Double-click linked card to open
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn-ghost" onClick={() => void addNote()}>
            <Plus size={12} /> Sticky Note
          </button>
          <button type="button" className="btn-cinnabar" onClick={() => void persist()}>
            <Save size={12} /> Save Canvas
          </button>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={(_, node) => {
            const refPath = node.data?.refPath as string | undefined
            if (!refPath) return
            if (refPath.startsWith('manuscript/')) {
              openFileInTab('scene', refPath, String(node.data?.label || refPath).split('\n')[0])
            } else if (refPath.startsWith('bible/')) {
              setActiveLore(refPath, true)
              setActiveView('bible')
            }
          }}
          fitView
        >
          <Background color="#2a2a2f" gap={24} />
          <MiniMap />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  )
}
