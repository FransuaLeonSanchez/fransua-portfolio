import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'

// "Decrypt" text: a sliding window resolves each char UPPER -> lower -> final,
// in random order, with a two-tone flicker.
const LOWER = 'abcdefghijklmnopqrstuvwxyz-.,+*!?@&%/='
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&'
const COLOR = 'currentColor'
const ACCENT = 'color-mix(in srgb, currentColor 20%, transparent)'
const ACCENT_2 = 'var(--muted)'

const ROOT_STYLE: CSSProperties = { position: 'relative', margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }
const WORD_STYLE: CSSProperties = { display: 'inline-block', whiteSpace: 'nowrap', verticalAlign: 'top' }
const CELL_STYLE: CSSProperties = { display: 'inline-block', position: 'relative' }
const GHOST_STYLE: CSSProperties = { opacity: 0, userSelect: 'none', pointerEvents: 'none', whiteSpace: 'pre' }

const pick = (s: string) => s[Math.floor(Math.random() * s.length)]
const isSpace = (c: string) => c === ' ' || c === '\t'
const glyph = (g: string) => (isSpace(g) ? '\u00a0' : g) // nbsp keeps the cell width

/** rank[i] = when char i resolves; a Fisher-Yates shuffle of 0..n-1. */
function shuffledRanks(n: number) {
  const idx = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  const rank: number[] = Array(n)
  idx.forEach((charIdx, r) => (rank[charIdx] = r))
  return rank
}

type Props = {
  text: string
  as?: ElementType
  trigger?: 'appear' | 'inView'
  duration?: number
  className?: string
}

export default function DecryptText({ text, as: Tag = 'p', trigger = 'inView', duration = 1200, className }: Props) {
  const [progress, setProgress] = useState(0)
  const started = useRef(false)
  const raf = useRef(0)
  const el = useRef<HTMLElement>(null)
  const order = useRef<number[]>([])

  const start = () => {
    if (started.current) return
    started.current = true
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setProgress(1)
    order.current = shuffledRanks(text.length)
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1)
      setProgress(p)
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  useEffect(() => {
    if (trigger === 'appear') return start()
    const node = el.current
    if (!node) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { io.disconnect(); start() }
    }, { threshold: 1 })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  useEffect(() => () => { cancelAnimationFrame(raf.current); started.current = false }, [])

  const N = text.length
  const W = Math.max(11, Math.ceil(N * 0.5) + 1)
  const head = progress * (Math.max(N - 1, 0) + W)
  const now = typeof performance === 'undefined' ? 0 : performance.now()

  const cell = (ch: string, i: number) => {
    const rank = order.current[i] ?? i
    const local = Math.max(0, Math.min(1, (head - rank) / W))
    const done = local >= 1
    // before the first frame (and on the server) render deterministically so hydration matches
    const idle = progress === 0
    const shown = isSpace(ch) || done || idle ? ch : local > 0.6 ? pick(LOWER) : pick(UPPER)
    const c = done ? COLOR : idle ? ACCENT : (Math.floor(now / 120) + i * 7) % 2 === 0 ? ACCENT : ACCENT_2
    return (
      <span key={i} style={CELL_STYLE}>
        <span style={GHOST_STYLE} data-ghost>{glyph(ch)}</span>
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, local * 3), color: c }}>
          {glyph(shown)}
        </span>
      </span>
    )
  }

  const out: ReactNode[] = []
  let word: ReactNode[] = []
  let w = 0
  const flush = () => {
    if (word.length) out.push(<span key={`w${w++}`} style={WORD_STYLE}>{word}</span>)
    word = []
  }
  ;[...text].forEach((ch, i) => {
    if (ch === '\n') { flush(); out.push(<br key={`br${i}`} />) }
    else if (isSpace(ch)) { flush(); out.push(cell(ch, i)) }
    else word.push(cell(ch, i))
  })
  flush()

  return (
    <Tag ref={el} aria-label={text} className={className} style={ROOT_STYLE} data-decrypt>
      <span aria-hidden="true">{out}</span>
    </Tag>
  )
}
