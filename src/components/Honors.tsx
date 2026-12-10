import { useEffect, useState } from 'react'
import AsciiPortrait from './AsciiPortrait'
import { loadImage } from '../lib/ascii'
import type { Honor } from '../data/cv'

// Honors table (row inverts on hover) + a sticky photo panel that replays the
// ASCII reveal for whichever row is hovered, focused or tapped (sticky on top on phones).
export default function Honors({ items, noPhoto }: { items: Honor[]; noPhoto: string }) {
  const [active, setActive] = useState(0)
  const current = items[active]

  useEffect(() => {
    // warm the cache so hovering feels instant
    items.forEach((h) => h.photo && loadImage(h.photo).catch(() => {}))
  }, [items])

  return (
    <div className="honors">
      <table className="honors__table">
        <tbody>
          {items.map((h, i) => (
            <tr
              key={h.event}
              tabIndex={0}
              aria-current={i === active}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <td>{h.date}</td>
              <td>
                <span className="honors__place">{h.place}</span>
                {h.event}
              </td>
              <td>{h.org}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figure className="honors__panel">
        <AsciiPortrait src={current.photo} alt={`${current.place}, ${current.event}`} seed={active} pace={0.72} className="honors__frame" />
        <figcaption>
          {current.project ?? current.event}
          {!current.photo && <span className="honors__nophoto">{noPhoto}</span>}
        </figcaption>
      </figure>
    </div>
  )
}
