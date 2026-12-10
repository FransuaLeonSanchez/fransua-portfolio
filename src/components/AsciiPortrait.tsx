import { useEffect, useRef } from 'react'
import { cellSize, gridFor, imageToMatrix, loadImage, makeScrambleMatrix, randomGlyph, renderMatrix, type Matrix } from '../lib/ascii'

// Photo reveal: scramble -> noise burst resolving into the ASCII portrait ->
// hold -> cross-fade to the grayscale photo.
const BURST_MS = 900
const HOLD_MS = 420
const ART_CLASS = 'ascii-art' // sets the glyph size measured by cellSize()

type Props = {
  src?: string
  alt: string
  /** 'view' plays once when scrolled into view; 'change' replays on every src change. */
  trigger?: 'view' | 'change'
  seed?: number
  className?: string
  /** Duration multiplier for burst and hold (CSS fade is scaled by the caller). */
  pace?: number
}

export default function AsciiPortrait({ src, alt, trigger = 'change', seed = 0, className = '', pace = 1 }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const artRef = useRef<HTMLPreElement>(null)
  const photoRef = useRef<HTMLImageElement>(null)
  const seen = useRef(trigger === 'change')

  useEffect(() => {
    const frame = frameRef.current!
    const art = artRef.current!
    const photo = photoRef.current!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    let hold = 0
    let cancelled = false
    let io: IntersectionObserver | undefined

    frame.classList.remove('photo-in')

    const reveal = (matrix: Matrix) => {
      const finish = () => {
        art.textContent = renderMatrix(matrix)
        hold = window.setTimeout(() => {
          photo.src = src!
          frame.classList.add('photo-in')
        }, reduce ? 0 : HOLD_MS * pace)
      }
      if (reduce) return finish()
      const t0 = performance.now()
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / (BURST_MS * pace))
        if (p >= 1) return finish()
        const intensity = Math.pow(1 - p, 1.7)
        art.textContent = renderMatrix(matrix.map((row) => row.map((ch) => (Math.random() < intensity ? randomGlyph() : ch))))
        raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }

    document.fonts.ready.then(async () => {
      if (cancelled) return
      const cell = cellSize(ART_CLASS)
      const { cols, rows } = gridFor(frame, cell)
      // placeholder on first paint, and the only art when there is no photo
      if (!src || !art.textContent) art.textContent = renderMatrix(makeScrambleMatrix(cols, rows, seed))
      if (!src) return
      let matrix: Matrix
      try {
        matrix = imageToMatrix(await loadImage(src), cols, rows, cell)
      } catch {
        return // keep the scramble when the photo fails
      }
      if (cancelled) return
      if (seen.current) return reveal(matrix)
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return
        io!.disconnect()
        seen.current = true
        reveal(matrix)
      }, { threshold: 0.25 })
      io.observe(frame)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      clearTimeout(hold)
      io?.disconnect()
    }
  }, [src])

  return (
    <div ref={frameRef} className={`ascii-frame ${className}`}>
      <img ref={photoRef} className="ascii-photo" alt={alt} />
      <pre ref={artRef} className={`ascii-pre ${ART_CLASS}`} aria-hidden="true" />
    </div>
  )
}
