import { useEffect, useRef } from 'react'
import { CURSOR_REACH, WAVE_LIFETIME, breathing, layoutGrid, nudgeDot, paletteFromCss, type Nudge, type Palette, type Vec, type Wave } from '../lib/heroField'

const FALLBACK_PALETTE: Palette = { ink: '255, 255, 255', soft: '232, 232, 232' }
const AMBIENT_AFTER = 6000 // ms with no mouse activity before a ripple starts by itself
const INTRO_DELAY = 300 // ms before the opening ripple leaves the centre

/**
 * Canvas of softly pulsing dots behind the hero. Dots near the mouse are pushed
 * aside and lit, a click or tap sends a ripple across the grid, and when the
 * mouse is away a ripple starts by itself every few seconds.
 */
export default function HeroField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => (ref.current ? runField(ref.current) : undefined), [])
  return <canvas ref={ref} aria-hidden="true" className={className} />
}

/** Wires the field to `el`; returns the teardown. Frames are only requested while it can be seen. */
function runField(el: HTMLCanvasElement): (() => void) | undefined {
  const found = el.getContext('2d')
  if (!found) return undefined
  const g: CanvasRenderingContext2D = found // typed non-null so the hoisted helpers below see it

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let palette = FALLBACK_PALETTE
  let width = 0
  let height = 0
  let grid: Vec[] = []
  const waves: Wave[] = []
  const nudge: Nudge = { dx: 0, dy: 0, light: 0 } // reused for every dot
  // x/y glide towards goalX/goalY; presence fades between 0 (away) and 1 (over the canvas)
  const mouse = { x: 0, y: 0, goalX: 0, goalY: 0, over: false, presence: 0, movedAt: 0 }
  let lastAmbient = 0
  let visible = true
  let frameId = 0

  function paint(now: number) {
    g.clearRect(0, 0, width, height)

    mouse.x += (mouse.goalX - mouse.x) * 0.12
    mouse.y += (mouse.goalY - mouse.y) * 0.12
    mouse.presence += ((mouse.over ? 1 : 0) - mouse.presence) * 0.08

    if (mouse.presence > 0.01) {
      const halo = g.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, CURSOR_REACH * 2.2)
      halo.addColorStop(0, `rgba(${palette.ink}, ${0.1 * mouse.presence})`)
      halo.addColorStop(1, `rgba(${palette.ink}, 0)`)
      g.fillStyle = halo
      g.fillRect(0, 0, width, height)
    }

    // forget finished ripples, keeping the rest in order
    let kept = 0
    for (const wave of waves) if (now - wave.t0 <= WAVE_LIFETIME) waves[kept++] = wave
    waves.length = kept

    for (const dot of grid) {
      const { dx, dy, light } = nudgeDot(dot, mouse, mouse.presence, waves, now, nudge)
      const side = 1.5 + light * 1.5
      g.fillStyle =
        light > 0.03
          ? `rgba(${palette.ink}, ${0.2 + light * 0.8})`
          : `rgba(${palette.soft}, ${0.06 + breathing(dot, now) * 0.08})`
      g.fillRect(dot.x + dx - side / 2, dot.y + dy - side / 2, side, side)
    }
  }

  function fit() {
    const box = el.getBoundingClientRect()
    const scale = Math.min(devicePixelRatio || 1, 2)
    width = box.width
    height = box.height
    el.width = Math.round(width * scale)
    el.height = Math.round(height * scale)
    g.setTransform(scale, 0, 0, scale, 0, 0)
    grid = layoutGrid(width, height)
    if (still) paint(0)
  }

  function tick(now: number) {
    if (!mouse.over && now - Math.max(mouse.movedAt, lastAmbient) > AMBIENT_AFTER) {
      lastAmbient = now
      const x = width * (0.2 + Math.random() * 0.6)
      const y = height * (0.25 + Math.random() * 0.5)
      waves.push({ x, y, t0: now })
    }
    paint(now)
    frameId = requestAnimationFrame(tick)
  }

  function resume() {
    if (!still && !frameId && visible && !document.hidden) frameId = requestAnimationFrame(tick)
  }
  function pause() {
    cancelAnimationFrame(frameId)
    frameId = 0
  }

  // pointer position relative to the canvas, and whether it lies on it
  function locate(e: PointerEvent) {
    const box = el.getBoundingClientRect()
    const x = e.clientX - box.left
    const y = e.clientY - box.top
    return { x, y, on: x >= 0 && x <= box.width && y >= 0 && y <= box.height }
  }

  function followMouse(e: PointerEvent) {
    const at = locate(e)
    // entering: jump straight there instead of gliding in from the last exit point
    if (at.on && !mouse.over) {
      mouse.x = at.x
      mouse.y = at.y
    }
    mouse.goalX = at.x
    mouse.goalY = at.y
    mouse.over = at.on
    mouse.movedAt = performance.now()
  }

  palette = paletteFromCss(palette) // before the first paint: a saved light theme is already on <html>
  fit()
  waves.push({ x: width / 2, y: height / 2, t0: performance.now() + INTRO_DELAY })

  const sizeWatch = new ResizeObserver(fit)
  sizeWatch.observe(el)
  const viewWatch = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting
    if (visible) resume()
    else pause()
  })
  viewWatch.observe(el)

  const listeners = new AbortController()
  const { signal } = listeners
  // fingers and pens only make ripples (pointerdown); the halo follows a real mouse
  addEventListener('pointermove', (e) => e.pointerType === 'mouse' && followMouse(e), { passive: true, signal })
  addEventListener(
    'pointerdown',
    (e) => {
      const at = locate(e)
      if (at.on) waves.push({ x: at.x, y: at.y, t0: performance.now() })
    },
    { passive: true, signal },
  )
  document.documentElement.addEventListener('pointerleave', () => (mouse.over = false), { signal })
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : resume()), { signal })
  // repaint right away with the new colours when no frame loop would do it
  document.addEventListener(
    'themechange',
    () => {
      palette = paletteFromCss(palette)
      if (!frameId) paint(performance.now())
    },
    { signal },
  )
  resume()

  return () => {
    pause()
    sizeWatch.disconnect()
    viewWatch.disconnect()
    listeners.abort()
  }
}
