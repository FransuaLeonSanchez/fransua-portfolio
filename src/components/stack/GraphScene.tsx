import { lazy, memo, Suspense, useEffect, useRef, useState, type RefObject } from 'react'
import type { GraphNode } from '../../data/skills'

const BrainCanvas = lazy(() => import('../brain/BrainCanvas'))

type Props = {
  nodes: GraphNode[]
  edges: { from: string; to: string }[]
  focusRef: RefObject<string | null>
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}

/** The 3D graph, loaded after hydration, plus the DOM callout that labels its focused node. */
function GraphScene(props: Props) {
  const calloutRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false) // three-forcegraph touches window at import time
  useEffect(() => setMounted(true), [])
  return (
    <div className="stack__scene" aria-hidden="true">
      {mounted && (
        <Suspense fallback={null}>
          <BrainCanvas {...props} calloutRef={calloutRef} />
        </Suspense>
      )}
      <div ref={calloutRef} className="scene-callout" hidden>
        <span className="scene-callout-dot" />
        <span className="scene-callout-line" />
        <span className="scene-callout-label" />
      </div>
    </div>
  )
}

// Stack re-renders on every hover; the scene's props stay the same.
export default memo(GraphScene)
