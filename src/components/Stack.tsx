import { useCallback, useMemo, useRef, useState } from 'react'
import type { Lang } from '../i18n'
import { graphEdges, graphNodes } from '../data/skills'
import GraphScene from './stack/GraphScene'
import SkillList from './stack/SkillList'
import { highlighter } from './stack/highlight'
import '../styles/stack.css'

// Skills list beside the 3D graph: hovering either side previews a node and its
// first-level relations in both; a click (list or graph) pins them.
export default function Stack({ lang = 'en' }: { lang?: Lang }) {
  const nodes = useMemo(() => graphNodes.map((n) => (lang === 'es' && n.es ? { ...n, title: n.es } : n)), [lang])
  const focusRef = useRef<string | null>(null)
  const [listHover, setFocus] = useState<string | null>(null)
  const [canvasHover, setCanvasHover] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const active = canvasHover ?? listHover ?? selected
  focusRef.current = listHover ?? selected // read by the canvas every frame

  const onHover = useCallback((id: string | null) => setCanvasHover(id), [])
  const onSelect = useCallback((id: string) => setSelected((s) => (s === id ? null : id)), [])
  const lit = useMemo(() => highlighter(active, graphEdges), [active])
  const ctx = useMemo(() => ({ lit, selected, setFocus, onSelect }), [lit, selected, onSelect])

  return (
    <div className="stack">
      <SkillList nodes={nodes} lang={lang} ctx={ctx} />
      <GraphScene nodes={nodes} edges={graphEdges} focusRef={focusRef} onHover={onHover} onSelect={onSelect} />
    </div>
  )
}
