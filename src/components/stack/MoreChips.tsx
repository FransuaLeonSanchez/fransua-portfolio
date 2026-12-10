import { useEffect, useId, useRef, useState } from 'react'
import type { GraphNode } from '../../data/skills'
import Chip, { type SetFocus } from './Chip'

type Props = {
  label: string
  listLabel: string
  hidden: GraphNode[]
  isOn: (id: string) => boolean
  setFocus: SetFocus
}

// "+k" chip: hover, focus or tap unfolds the remaining skills as plain text on the next line.
export default function MoreChips({ label, listLabel, hidden, isOn, setFocus }: Props) {
  const [open, setOpen] = useState(false)
  const pinned = useRef(false)
  const skipFocus = useRef(false) // Escape returns focus to the button without reopening
  const li = useRef<HTMLLIElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const id = useId()
  const close = () => { pinned.current = false; setOpen(false) }
  const leaveTimer = useRef(0)
  useEffect(() => () => clearTimeout(leaveTimer.current), [])

  // tap/click outside closes a pinned popover; Escape closes it even when it was opened by hover
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!li.current?.contains(e.target as Node)) close() }
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const inside = li.current?.contains(document.activeElement)
      close()
      if (inside && document.activeElement !== btn.current) { skipFocus.current = true; btn.current?.focus() }
    }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key) }
  }, [open])

  const lit = hidden.some((n) => isOn(n.id))
  return (
    <li
      ref={li}
      className="stack__more"
      data-open={open || undefined}
      data-lit={lit || undefined}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') { clearTimeout(leaveTimer.current); setOpen(true) } }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'mouse' || pinned.current) return
        leaveTimer.current = window.setTimeout(() => setOpen(false), 160)
      }}
      onFocus={() => { if (skipFocus.current) skipFocus.current = false; else setOpen(true) }}
      onBlur={(e) => {
        if (li.current?.contains(e.relatedTarget as Node)) return
        // a click on the popover's padding (or any chip in Safari) blurs to nothing: keep it while the pointer is inside
        if (!e.relatedTarget && li.current?.matches(':hover')) return
        close()
      }}
    >
      <button
        ref={btn}
        type="button"
        className="stack__more-btn"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={(e) => {
          // keyboard (detail 0): focus already opened it, so Enter/Space simply toggles
          if (open && (pinned.current || e.detail === 0)) close()
          else { pinned.current = true; setOpen(true) }
        }}
      >
        +{hidden.length}
      </button>
      <div id={id} className="stack__pop" role="group" aria-label={listLabel} hidden={!open}>
        <ul>
          {hidden.map((n) => <Chip key={n.id} node={n} on={isOn(n.id)} setFocus={setFocus} />)}
        </ul>
      </div>
    </li>
  )
}
