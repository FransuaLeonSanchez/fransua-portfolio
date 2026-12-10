import { memo, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import R3fForceGraph, { type GraphMethods } from 'r3f-forcegraph'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { R, fresnelMaterial, forceSphere, glowFrag, glowVert, lineFrag, lineVert, seedPosition, sphereArc } from './shapes'
import type { GraphNode } from '../../data/skills'
import { related } from '../stack/highlight'

// Monochrome palette plus the amber relation colour, read from the site's CSS
// variables so the graph follows the light/dark toggle.
type Palette = { dark: boolean; ground: string; text: string; accent: string; rel: string }
const DARK: Palette = { dark: true, ground: '#000000', text: '#e6e6e6', accent: '#ffffff', rel: '#f0b44c' }

// Client only: the canvas is mounted after hydration.
function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement)
  const ctx = document.createElement('canvas').getContext('2d')
  const norm = (name: string, fallback: string) => {
    const v = cs.getPropertyValue(name).trim()
    if (!v || !ctx) return fallback
    ctx.fillStyle = fallback
    ctx.fillStyle = v // invalid values are ignored, leaving the fallback
    return ctx.fillStyle
  }
  const ground = norm('--bg', DARK.ground)
  const c = new THREE.Color(ground)
  const dark = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.4
  return {
    dark,
    ground,
    text: norm('--fg', dark ? DARK.text : '#111111'),
    accent: dark ? '#ffffff' : '#000000',
    rel: norm('--rel', dark ? DARK.rel : '#955c00'),
  }
}

function usePalette() {
  const [palette, setPalette] = useState(readPalette)
  useEffect(() => {
    let raf = 0
    const update = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setPalette((old) => {
        const next = readPalette()
        return JSON.stringify(old) === JSON.stringify(next) ? old : next
      }))
    }
    // the theme toggle fires this after every switch; the initial theme is read on mount
    document.addEventListener('themechange', update)
    return () => { cancelAnimationFrame(raf); document.removeEventListener('themechange', update) }
  }, [])
  return palette
}

const TIER_RADIUS = { 1: 3.6, 3: 1.5 } as const
const STOP = { az: -20, el: 8 }
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(21))
/** Camera distance that keeps the shell at ~76% of the smaller viewport side. */
const fitDist = (aspect: number) => R / Math.sin(Math.atan(Math.min(1, aspect) * TAN_HALF_FOV) * 0.76)
const SEG = 16
const deg = THREE.MathUtils.degToRad
const damp = THREE.MathUtils.damp

type Entry = { mesh: THREE.Mesh; mat: THREE.ShaderMaterial; base: number; opacity: number; tier: number }
type Props = {
  nodes: GraphNode[]
  edges: { from: string; to: string }[]
  focusRef: RefObject<string | null>
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
  calloutRef: RefObject<HTMLDivElement | null>
}
type SceneProps = Props & { palette: Palette }

function Scene({ nodes, edges, focusRef, onHover, onSelect, calloutRef, palette }: SceneProps) {
  const { camera, size, gl, viewport } = useThree()
  const fg = useRef<GraphMethods>(null)
  const registry = useRef(new Map<string, Entry>())
  const reduce = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const data = useMemo(
    () => ({
      nodes: nodes.map((n) => ({ ...n, ...seedPosition(n.id, n.cluster, n.tier) })),
      links: edges.map((e) => ({ source: e.from, target: e.to })),
    }),
    [nodes, edges],
  )
  const geo = useMemo(() => new THREE.SphereGeometry(1, 20, 20), [])
  const paletteRef = useRef(palette)
  paletteRef.current = palette
  const relColor = useMemo(() => new THREE.Color(DARK.rel), [])
  const accentColor = useMemo(() => new THREE.Color(DARK.accent), [])

  // dendrites: curved links + travelling pulses + node halos
  const layer = useMemo(() => {
    const linkCount = data.links.length, perLink = 3
    const linePos = new Float32Array(SEG * linkCount * 2 * 3), lineAlpha = new Float32Array(SEG * linkCount * 2)
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3).setUsage(THREE.DynamicDrawUsage))
    lineGeo.setAttribute('aAlpha', new THREE.BufferAttribute(lineAlpha, 1).setUsage(THREE.DynamicDrawUsage))
    const lineMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uColor: { value: new THREE.Color(DARK.text) }, uOpacity: { value: 0.55 } }, vertexShader: lineVert, fragmentShader: lineFrag })
    const glowMat = (color: string, opacity: number, minPx: number, maxPx: number) => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uScale: { value: 1 }, uMinPx: { value: minPx }, uMaxPx: { value: maxPx } },
      vertexShader: glowVert, fragmentShader: glowFrag,
    })
    const np = linkCount * perLink
    const pulsePos = new Float32Array(np * 3), pulseAlpha = new Float32Array(np), pulseSize = new Float32Array(np)
    const pulseT = new Float32Array(np), pulseSpeed = new Float32Array(np)
    for (let j = 0; j < np; j++) { pulseT[j] = Math.random(); pulseSpeed[j] = 0.12 + 0.16 * Math.random(); pulseSize[j] = 3.2 * (0.8 + 0.5 * Math.random()) }
    const pulseGeo = new THREE.BufferGeometry()
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3).setUsage(THREE.DynamicDrawUsage))
    pulseGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pulseAlpha, 1).setUsage(THREE.DynamicDrawUsage))
    pulseGeo.setAttribute('aSize', new THREE.BufferAttribute(pulseSize, 1))
    const nn = data.nodes.length
    const haloPos = new Float32Array(nn * 3), haloAlpha = new Float32Array(nn), haloSize = new Float32Array(nn)
    const haloGeo = new THREE.BufferGeometry()
    haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3).setUsage(THREE.DynamicDrawUsage))
    haloGeo.setAttribute('aAlpha', new THREE.BufferAttribute(haloAlpha, 1).setUsage(THREE.DynamicDrawUsage))
    haloGeo.setAttribute('aSize', new THREE.BufferAttribute(haloSize, 1).setUsage(THREE.DynamicDrawUsage))
    // first-level links of the focused node, drawn wide in amber (WebGL lines are 1px)
    const degree = new Map<string, number>()
    for (const e of edges) for (const id of [e.from, e.to]) degree.set(id, (degree.get(id) ?? 0) + 1)
    const hlGeo = new LineSegmentsGeometry()
    hlGeo.setPositions(new Float32Array(Math.max(1, ...degree.values()) * SEG * 6))
    hlGeo.instanceCount = 0
    const hlMat = new LineMaterial({ color: DARK.rel, linewidth: 2.4, transparent: true, opacity: 0, depthWrite: false })
    const hlLine = new LineSegments2(hlGeo, hlMat)
    hlLine.frustumCulled = false
    hlLine.renderOrder = 1
    return {
      hlGeo, hlMat, hlLine,
      perLink, linePos, lineAlpha, lineGeo, lineMat, pulsePos, pulseAlpha, pulseT, pulseSpeed, pulseGeo,
      pulseMat: glowMat(DARK.accent, 1, 2, 10), haloPos, haloAlpha, haloSize, haloGeo, haloMat: glowMat(DARK.text, 0.3, 4, 160),
    }
  }, [data, edges])

  // theme: additive glow on dark, plain ink on light (additive white vanishes on white)
  useEffect(() => {
    const p = palette, blending = p.dark ? THREE.AdditiveBlending : THREE.NormalBlending
    layer.lineMat.uniforms.uColor.value.set(p.text)
    layer.lineMat.uniforms.uOpacity.value = p.dark ? 0.55 : 0.5
    layer.pulseMat.uniforms.uColor.value.set(p.accent)
    layer.pulseMat.uniforms.uOpacity.value = p.dark ? 1 : 0.85
    layer.haloMat.uniforms.uColor.value.set(p.text)
    layer.haloMat.uniforms.uOpacity.value = p.dark ? 0.3 : 0.07
    layer.hlMat.color.set(p.rel)
    relColor.set(p.rel)
    accentColor.set(p.accent)
    for (const m of [layer.pulseMat, layer.haloMat]) { m.blending = blending; m.needsUpdate = true }
    for (const e of registry.current.values()) {
      e.mat.uniforms.uColor.value.set(p.text)
      e.mat.uniforms.uRimColor.value.set(p.text)
      e.mat.uniforms.uAccentColor.value.set(p.accent)
    }
  }, [palette, layer, relColor, accentColor])

  useEffect(() => {
    const g = fg.current
    if (!g) return
    ;(g.d3Force('charge') as any)?.strength(-70)
    ;(g.d3Force('link') as any)?.distance(30)
    g.d3Force('sphere', forceSphere() as any)
    g.d3ReheatSimulation()
  }, [data])

  // camera rig state: drag with inertia + idle sway
  const rig = useRef({ dragAz: 0, dragEl: 0, velAz: 0, velEl: 0, down: null as null | { x: number; y: number; moved: boolean }, look: new THREE.Vector3(), mouse: null as null | { x: number; y: number } })
  useEffect(() => {
    const el = gl.domElement
    const r = rig.current
    const b = el.getBoundingClientRect()
    const initial = new THREE.Vector3().setFromSphericalCoords(fitDist(b.width / Math.max(1, b.height)) * (reduce ? 1 : 1.35), deg(90 - STOP.el), deg(STOP.az))
    camera.position.copy(initial)
    const local = (e: PointerEvent) => { const b = el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top } }
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      r.down = { ...local(e), moved: false }
      if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const p = local(e)
      r.mouse = p
      if (!r.down || e.pointerType !== 'mouse') return
      const dx = p.x - r.down.x, dy = p.y - r.down.y
      if (!r.down.moved && Math.hypot(dx, dy) < 6) return
      r.down.moved = true
      el.style.cursor = 'grabbing'
      r.dragAz += -0.28 * dx; r.dragEl = THREE.MathUtils.clamp(r.dragEl + 0.28 * dy * 0.8, -60, 60)
      r.velAz = -0.28 * dx * 30; r.velEl = 0.28 * dy * 0.8 * 30
      r.down.x = p.x; r.down.y = p.y
    }
    const up = (e: PointerEvent) => {
      const wasClick = r.down && !r.down.moved
      r.down = null
      el.style.cursor = ''
      if (wasClick && hover.current) onSelect(hover.current)
      if (e.pointerType !== 'mouse') r.mouse = null
    }
    const leave = () => { r.mouse = null }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointerleave', leave)
    }
  }, [gl, camera, reduce, onSelect])

  const hover = useRef<string | null>(null)
  const rel = useRef({ of: null as string | null, ids: new Set<string>() })
  const time = useRef(0)
  const v = useMemo(() => ({ A: new THREE.Vector3(), B: new THREE.Vector3(), P: new THREE.Vector3(), Q: new THREE.Vector3(), desired: new THREE.Vector3() }), [])

  useFrame((_, dt) => {
    fg.current?.tickFrame()
    time.current += dt
    const r = rig.current
    const cam = camera as THREE.PerspectiveCamera
    const focus = hover.current ?? focusRef.current
    if (rel.current.of !== focus) rel.current = { of: focus, ids: related(focus, edges) }
    const relIds = rel.current.ids

    // camera
    if (!r.down) {
      r.dragAz += r.velAz * dt; r.dragEl = THREE.MathUtils.clamp(r.dragEl + r.velEl * dt, -60, 60)
      r.velAz = damp(r.velAz, 0, 4, dt); r.velEl = damp(r.velEl, 0, 4, dt)
    }
    const swayAz = reduce ? 0 : 14 * Math.sin(0.16 * time.current)
    const swayEl = reduce ? 0 : 4 * Math.sin(0.11 * time.current + 1.3)
    v.desired.setFromSphericalCoords(fitDist(size.width / size.height), deg(90 - THREE.MathUtils.clamp(STOP.el + swayEl + r.dragEl, -75, 75)), deg(STOP.az + swayAz + r.dragAz))
    cam.position.set(damp(cam.position.x, v.desired.x, 2.5, dt), damp(cam.position.y, v.desired.y, 2.5, dt), damp(cam.position.z, v.desired.z, 2.5, dt))
    cam.lookAt(r.look)

    // hover picking in screen space (no raycaster)
    let best: string | null = null, bestD = Infinity
    const halfH = size.height / 2, tanF = Math.tan(deg(cam.fov / 2))
    if (r.mouse && !r.down?.moved) {
      for (const n of data.nodes as any[]) {
        const e = registry.current.get(n.id)
        if (!e || n.x === undefined) continue
        v.P.set(n.x, n.y, n.z)
        const dist = v.P.distanceTo(cam.position)
        v.P.project(cam)
        const px = (v.P.x * 0.5 + 0.5) * size.width, py = (-v.P.y * 0.5 + 0.5) * size.height
        const rad = Math.max(18, ((e.mesh.scale.x * halfH) / (dist * tanF)) * 1.4)
        const d = Math.hypot(px - r.mouse.x, py - r.mouse.y)
        if (d < rad && d < bestD) { bestD = d; best = n.id }
      }
    }
    if (best !== hover.current) {
      hover.current = best
      onHover(best)
      gl.domElement.style.cursor = best ? 'pointer' : ''
    }

    // node styling
    for (const n of data.nodes as any[]) {
      const e = registry.current.get(n.id)
      if (!e) continue
      const isFocus = n.id === focus, isRel = relIds.has(n.id)
      const target = e.base * (isFocus ? 1.35 : isRel ? 1.15 : 1)
      e.mesh.scale.setScalar(damp(e.mesh.scale.x, target, 6, dt))
      // the focused node turns to the accent, its relations to amber
      if (isFocus || isRel) e.mat.uniforms.uAccentColor.value.copy(isFocus ? accentColor : relColor)
      e.mat.uniforms.uAccentMix.value = damp(e.mat.uniforms.uAccentMix.value, isFocus ? 1 : isRel ? 0.9 : 0, 6, dt)
      const op = !focus ? e.opacity : isFocus || isRel ? 1 : e.opacity * 0.3
      e.mat.uniforms.uOpacity.value = damp(e.mat.uniforms.uOpacity.value, op, 6, dt)
    }

    // dendrites
    const L = layer
    const dpr = viewport.dpr
    for (const m of [L.pulseMat, L.haloMat]) m.uniforms.uScale.value = (size.height * dpr) / 2
    let j = 0, hl = 0
    const hlArr = (L.hlGeo.attributes.instanceStart as THREE.InterleavedBufferAttribute).data.array as Float32Array
    data.links.forEach((link: any, i) => {
      const s = link.source, t = link.target
      const ok = typeof s === 'object' && typeof t === 'object' && s.x !== undefined && t.x !== undefined
      if (ok) { v.A.set(s.x, s.y, s.z); v.B.set(t.x, t.y, t.z) }
      const isHl = ok && !!focus && ((s.id === focus && relIds.has(t.id)) || (t.id === focus && relIds.has(s.id)))
      // highlighted links move to the wide amber layer; the rest fade while something is focused
      const w = !ok ? 0 : isHl ? 0 : focus ? 0.15 : 1
      for (let sgm = 0; sgm < SEG; sgm++) {
        const t0 = sgm / SEG, t1 = (sgm + 1) / SEG, base = (i * SEG + sgm) * 2
        sphereArc(v.A, v.B, t0, v.P); sphereArc(v.A, v.B, t1, v.Q)
        L.linePos.set([v.P.x, v.P.y, v.P.z, v.Q.x, v.Q.y, v.Q.z], base * 3)
        if (isHl) hlArr.set([v.P.x, v.P.y, v.P.z, v.Q.x, v.Q.y, v.Q.z], hl++ * 6)
        L.lineAlpha[base] = w * Math.min(1, 1.6 * Math.sin(Math.PI * t0) + 0.15)
        L.lineAlpha[base + 1] = w * Math.min(1, 1.6 * Math.sin(Math.PI * t1) + 0.15)
      }
      for (let k = 0; k < L.perLink; k++, j++) {
        let tt = L.pulseT[j] + (reduce ? 0 : L.pulseSpeed[j] * dt)
        if (tt > 1) tt -= 1
        L.pulseT[j] = tt
        sphereArc(v.A, v.B, tt, v.P)
        L.pulsePos.set([v.P.x, v.P.y, v.P.z], j * 3)
        L.pulseAlpha[j] = (isHl ? 1 : w) * Math.pow(Math.sin(Math.PI * tt), 1.5)
      }
    })
    ;(data.nodes as any[]).forEach((n, i) => {
      const e = registry.current.get(n.id)
      if (!e || n.x === undefined) return
      L.haloPos.set([n.x, n.y, n.z], i * 3)
      L.haloSize[i] = 9 * e.mesh.scale.x
      L.haloAlpha[i] = e.mat.uniforms.uOpacity.value * (e.tier === 1 ? 1 : 0.55)
    })
    for (const g of [L.lineGeo, L.pulseGeo, L.haloGeo]) for (const a of Object.values(g.attributes)) (a as THREE.BufferAttribute).needsUpdate = true
    // keep the last set while it fades out after the focus clears
    if (hl) { L.hlGeo.instanceCount = hl; (L.hlGeo.attributes.instanceStart as THREE.InterleavedBufferAttribute).data.needsUpdate = true }
    L.hlMat.opacity = damp(L.hlMat.opacity, hl ? 0.95 : 0, 8, dt)
    if (!hl && L.hlMat.opacity < 0.01) L.hlGeo.instanceCount = 0
    L.hlMat.resolution.set(size.width, size.height)

    // DOM callout follows the focused node
    const call = calloutRef.current
    const fnode = focus ? (data.nodes as any[]).find((n) => n.id === focus) : null
    if (call) {
      if (fnode && fnode.x !== undefined) {
        v.P.set(fnode.x, fnode.y, fnode.z).project(cam)
        const px = (v.P.x * 0.5 + 0.5) * size.width, py = (-v.P.y * 0.5 + 0.5) * size.height
        call.hidden = false
        call.style.transform = `translate3d(${px}px, ${py}px, 0)`
        call.dataset.side = px > 0.62 * size.width ? 'left' : 'right'
        const label = call.querySelector('.scene-callout-label')!
        if (label.textContent !== fnode.title) label.textContent = fnode.title
      } else call.hidden = true
    }
  })

  // stable callback: a new function makes three-forcegraph rebuild every node mesh (flicker on each hover)
  const nodeObject = useCallback((n: any) => {
    const tier: GraphNode['tier'] = n.tier === 1 ? 1 : 3
    const opacity = tier === 3 ? 0.65 : 1
    const mat = fresnelMaterial(paletteRef.current.text, paletteRef.current.accent, opacity)
    const mesh = new THREE.Mesh(geo, mat)
    const base = TIER_RADIUS[tier]
    mesh.scale.setScalar(base)
    registry.current.set(n.id, { mesh, mat, base, opacity, tier })
    return mesh
  }, [geo])

  return (
    <>
      <R3fForceGraph
        ref={fg as any}
        graphData={data}
        numDimensions={3}
        warmupTicks={100}
        cooldownTime={6000}
        linkVisibility={false}
        nodeThreeObjectExtend={false}
        nodeThreeObject={nodeObject}
      />
      <lineSegments geometry={layer.lineGeo} material={layer.lineMat} frustumCulled={false} />
      <points geometry={layer.pulseGeo} material={layer.pulseMat} frustumCulled={false} />
      <points geometry={layer.haloGeo} material={layer.haloMat} frustumCulled={false} />
      <primitive object={layer.hlLine} />
    </>
  )
}

function BrainCanvas(props: Props) {
  const palette = usePalette()
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} camera={{ fov: 42, near: 0.1, far: 3000 }}>
      <fogExp2 attach="fog" args={[palette.ground, 0.0019]} />
      <Scene {...props} palette={palette} />
    </Canvas>
  )
}

// Stack re-renders on every list hover; the canvas only needs to when its props change.
export default memo(BrainCanvas)
