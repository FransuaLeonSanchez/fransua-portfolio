import { memo } from 'react'
import type { GraphNode } from '../../data/skills'
import type { Lit } from './highlight'

export type SetFocus = (id: string | null) => void
/** What every chip needs from the Stack: hover/focus, click-to-pin and how each id is lit. */
export type ChipCtx = { lit: (id: string) => Lit; selected: string | null; setFocus: SetFocus; onSelect: (id: string) => void }

type Props = { node: GraphNode; lit: Lit; pressed: boolean; setFocus: SetFocus; onSelect: (id: string) => void }

/** One skill or place: hover or focus previews its relations, a click pins them. */
function Chip({ node, lit, pressed, setFocus, onSelect }: Props) {
  return (
    <li data-on={lit}>
      <button
        type="button"
        aria-pressed={pressed}
        onMouseEnter={() => setFocus(node.id)}
        onMouseLeave={() => setFocus(null)}
        onFocus={() => setFocus(node.id)}
        onBlur={() => setFocus(null)}
        onClick={() => onSelect(node.id)}
      >
        {node.title}
      </button>
    </li>
  )
}

export default memo(Chip)

/** Renders a chip wired to the shared context. */
export const chipFor = (n: GraphNode, c: ChipCtx) => (
  <Chip key={n.id} node={n} lit={c.lit(n.id)} pressed={c.selected === n.id} setFocus={c.setFocus} onSelect={c.onSelect} />
)
