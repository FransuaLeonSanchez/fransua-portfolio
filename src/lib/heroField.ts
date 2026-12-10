// Geometry and colour helpers for the hero's dot field. Nothing here touches
// React or the canvas, so the component only schedules frames and paints.

export interface Vec {
  x: number
  y: number
}
/** A ripple centred on (x, y) that started expanding at time t0 (ms). */
export interface Wave extends Vec {
  t0: number
}
/** Colours as "r, g, b" triplets, ready to drop into rgba(). */
export interface Palette {
  ink: string
  soft: string
}
/** How far a dot is moved this frame and how brightly it is lit (0..1). */
export interface Nudge {
  dx: number
  dy: number
  light: number
}

export const CURSOR_REACH = 170 // px around the mouse that react to it
export const WAVE_LIFETIME = 1600 // ms
const CURSOR_SHOVE = 22 // px, strongest push right next to the mouse
const WAVE_SHOVE = 12 // px, strongest push on a ripple front
const WAVE_VELOCITY = 0.6 // px per ms
const WAVE_THICKNESS = 50 // px

/** Current theme colours from --ink-rgb / --ink-soft-rgb (base.css); unset ones keep `fallback`. */
export function paletteFromCss(fallback: Palette): Palette {
  const root = getComputedStyle(document.documentElement)
  const pick = (name: string, otherwise: string) => root.getPropertyValue(name).trim() || otherwise
  return { ink: pick('--ink-rgb', fallback.ink), soft: pick('--ink-soft-rgb', fallback.soft) }
}

/** Dot positions on a square lattice, with the leftover margin split evenly on both sides. */
export function layoutGrid(width: number, height: number): Vec[] {
  const gap = width < 640 ? 32 : 28
  const left = (width % gap) / 2
  const out: Vec[] = []
  let y = (height % gap) / 2
  while (y <= height) {
    let x = left
    while (x <= width) {
      out.push({ x, y })
      x += gap
    }
    y += gap
  }
  return out
}

/** Idle brightness (0..1) of a dot: a slow diagonal wave rolling across the grid. */
export function breathing(dot: Vec, now: number): number {
  const phase = dot.x * 0.011 + dot.y * 0.007 + now * 0.0011
  return 0.5 + 0.5 * Math.sin(phase)
}

// Smoothstep: 1 on top of the mouse, easing to 0 at CURSOR_REACH.
function cursorFalloff(distance: number): number {
  const k = 1 - distance / CURSOR_REACH
  return k * k * (3 - 2 * k)
}

/**
 * Writes into `out` how `dot` is pushed away from the mouse (weighted by
 * `presence`, 0..1) and from every ripple front crossing it at `now`.
 */
export function nudgeDot(dot: Vec, mouse: Vec, presence: number, waves: readonly Wave[], now: number, out: Nudge): Nudge {
  out.dx = 0
  out.dy = 0
  out.light = 0

  if (presence > 0.01) {
    const vx = dot.x - mouse.x
    const vy = dot.y - mouse.y
    const len = Math.hypot(vx, vy)
    if (len > 0.001 && len < CURSOR_REACH) {
      const amount = cursorFalloff(len) * presence
      out.dx += (vx / len) * amount * CURSOR_SHOVE
      out.dy += (vy / len) * amount * CURSOR_SHOVE
      out.light = amount
    }
  }

  for (const wave of waves) {
    const age = now - wave.t0
    const vx = dot.x - wave.x
    const vy = dot.y - wave.y
    const len = Math.hypot(vx, vy)
    // 1 exactly on the expanding front, 0 once WAVE_THICKNESS away from it
    const ring = 1 - Math.abs(len - age * WAVE_VELOCITY) / WAVE_THICKNESS
    if (len <= 0.001 || ring <= 0) continue
    const amount = ring * (1 - age / WAVE_LIFETIME)
    out.dx += (vx / len) * amount * WAVE_SHOVE
    out.dy += (vy / len) * amount * WAVE_SHOVE
    out.light = Math.max(out.light, amount * 0.8)
  }

  return out
}
