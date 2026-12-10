import { memo } from 'react'
import type { GraphNode } from '../../data/skills'

export type SetFocus = (id: string | null) => void

type Props = { node: GraphNode; on: boolean; setFocus: SetFocus }

/** One skill or place in the list; hover and keyboard focus make it the active node. */
function Chip({ node, on, setFocus }: Props) {
  return (
    <li data-on={on || undefined}>
      <button type="button" onMouseEnter={() => setFocus(node.id)} onMouseLeave={() => setFocus(null)} onFocus={() => setFocus(node.id)} onBlur={() => setFocus(null)}>
        {node.title}
      </button>
    </li>
  )
}

export default memo(Chip)
