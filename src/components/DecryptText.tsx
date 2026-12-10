import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react'

// "Decrypt" text: a sliding window resolves each char UPPER -> lower -> final,
// in random order, with a two-tone flicker.
const LOWER = 'abcdefghijklmnopqrstuvwxyz-.,+*!?@&%/='
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%&'
const COLOR = 'currentColor'
const ACCENT = 'color-mix(in srgb, currentColor 20%, transparent)'
const ACCENT_2 = 'var(--muted)'

// layout lives in base.css (.dx*): only the animating glyph carries an inline style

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
  const done = useRef(false)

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

  // Hover glitch: once decrypted, the letters under the pointer scramble for a moment.
  // It writes to the glyph spans directly, so React never re-renders on mouse move.
  useEffect(() => {
    const node = el.current
    if (!node || !matchMedia('(hover: hover)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const until = new Map<HTMLElement, number>() // .dx__s -> when it settles
    let frame = 0
    let last = 0
    const loop = (now: number) => {
      const swap = now - last > 45
      if (swap) last = now
      for (const [s, t] of until) {
        if (now >= t) {
          s.textContent = s.previousElementSibling!.textContent // back to the real letter
          s.style.color = COLOR
          until.delete(s)
        } else if (swap) {
          s.textContent = pick(Math.random() < 0.5 ? UPPER : LOWER)
          s.style.color = Math.random() < 0.5 ? ACCENT : ACCENT_2
        }
      }
      frame = until.size ? requestAnimationFrame(loop) : 0
    }
    const move = (e: PointerEvent) => {
      if (!done.current) return
      const now = performance.now()
      for (const c of node.querySelectorAll<HTMLElement>('.dx__c')) {
        const r = c.getBoundingClientRect()
        const s = c.lastElementChild as HTMLElement
        if (!s.textContent?.trim()) continue // spaces (nbsp) stay put
        if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.height * 0.75) {
          until.set(s, now + 160 + Math.random() * 240)
        }
      }
      if (!frame && until.size) frame = requestAnimationFrame(loop)
    }
    node.addEventListener('pointermove', move)
    return () => { node.removeEventListener('pointermove', move); cancelAnimationFrame(frame) }
  }, [])

  done.current = progress >= 1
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
      <span key={i} className="dx__c">
        <span className="dx__g">{glyph(ch)}</span>
        <span className="dx__s" style={idle ? undefined : { opacity: Math.min(1, local * 3), color: c }}>
          {glyph(shown)}
        </span>
      </span>
    )
  }

  const out: ReactNode[] = []
  let word: ReactNode[] = []
  let w = 0
  const flush = () => {
    if (word.length) out.push(<span key={`w${w++}`} className="dx__w">{word}</span>)
    word = []
  }
  ;[...text].forEach((ch, i) => {
    if (ch === '\n') { flush(); out.push(<br key={`br${i}`} />) }
    else if (isSpace(ch)) { flush(); out.push(cell(ch, i)) }
    else word.push(cell(ch, i))
  })
  flush()

  return (
    <Tag ref={el} aria-label={text} className={className ? `dx ${className}` : 'dx'}>
      <span aria-hidden="true">{out}</span>
    </Tag>
  )
}
