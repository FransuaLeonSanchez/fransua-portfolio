import * as THREE from 'three'

// The graph itself is the sphere: every node sits on its surface and links run
// as arcs over it. Nodes use a Fresnel material with a soft glow.
export const R = 100 // sphere radius the camera frames
const R_NODES = 0.9 * R // nodes live on this sphere

/** One direction per cluster: the 6 octahedron vertices, so each skill group owns a side of the sphere. */
const CLUSTER_DIRS: Record<string, [number, number, number]> = {
  cloud: [1, 0, 0], genai: [-1, 0, 0], mlops: [0, 1, 0], data: [0, -1, 0], code: [0, 0, 1], lead: [0, 0, -1],
}

/**
 * Fixed spots for the places (octahedron vertices). Consecutive places in the
 * timeline sit next to each other, so their link is a short arc and every
 * skill settles near the places it was used at.
 */
const PLACE_DIRS: Record<string, [number, number, number]> = {
  'school:uni': [0, 1, 0], 'school:hycu': [1, 0, 0], 'role:kybalion': [0, 0, 1],
  'role:yavendio': [-1, 0, 0], 'role:attach': [0, -1, 0], 'role:alicorp': [0, 0, -1],
}

/** Initial position on the sphere: places pinned to their spot, skills on their cluster's side. */
export function seedPosition(id: string, cluster: string, tier: number, r = R_NODES) {
  const p = PLACE_DIRS[id]
  if (p) return { x: p[0] * r, y: p[1] * r, z: p[2] * r, fx: p[0] * r, fy: p[1] * r, fz: p[2] * r }
  const d = CLUSTER_DIRS[cluster] ?? [0, 0, 1]
  const j = () => (Math.random() - 0.5) * (tier === 3 ? 0.9 : 1.6)
  const x = d[0] + j(), y = d[1] + j(), z = d[2] + j()
  const len = Math.hypot(x, y, z) || 1
  return { x: (x / len) * r, y: (y / len) * r, z: (z / len) * r }
}

/**
 * d3-force-3d force that keeps every node exactly on a sphere of radius r:
 * after the other forces move it, the node is put back on the surface and its
 * radial speed is dropped, so charge spreads the nodes over the sphere instead
 * of pushing them out.
 */
export function forceSphere(r = R_NODES) {
  let nodes: any[] = []
  function force() {
    for (const n of nodes) {
      const len = Math.hypot(n.x, n.y, n.z) || 1
      const ux = n.x / len, uy = n.y / len, uz = n.z / len
      n.x = ux * r; n.y = uy * r; n.z = uz * r
      const vr = n.vx * ux + n.vy * uy + n.vz * uz
      n.vx -= vr * ux; n.vy -= vr * uy; n.vz -= vr * uz
    }
  }
  force.initialize = (ns: any[]) => { nodes = ns }
  return force
}

export const glowVert = /* glsl */ `
attribute float aSize; attribute float aAlpha; uniform float uScale, uMinPx, uMaxPx; varying float vAlpha;
void main(){
  vAlpha = aAlpha;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_PointSize = clamp(aSize * (uScale / -mv.z), uMinPx, uMaxPx);
  gl_Position = projectionMatrix * mv;
}`
export const glowFrag = /* glsl */ `
uniform vec3 uColor; uniform float uOpacity; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = exp(-d*d*6.0) * vAlpha * uOpacity;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(uColor, alpha);
}`
export const lineVert = /* glsl */ `
attribute float aAlpha; varying float vAlpha;
void main(){ vAlpha = aAlpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`
export const lineFrag = /* glsl */ `
uniform vec3 uColor; uniform float uOpacity; varying float vAlpha;
void main(){ gl_FragColor = vec4(uColor, vAlpha * uOpacity); }`

export function fresnelMaterial(color: string, accent: string, opacity: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uRimColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity }, uFresnelPower: { value: 2.2 }, uFresnelBias: { value: 0.05 },
      uAccentMix: { value: 0 }, uAccentColor: { value: new THREE.Color(accent) },
    },
    vertexShader: `varying vec3 vNormal; varying vec3 vViewDir;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vNormal = normalize(normalMatrix*normal);
                   vViewDir = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor, uRimColor, uAccentColor; uniform float uOpacity, uFresnelPower, uFresnelBias, uAccentMix;
      varying vec3 vNormal; varying vec3 vViewDir;
      void main(){
        float fresnel = uFresnelBias + (1.0-uFresnelBias)*pow(1.0-max(dot(normalize(vNormal),normalize(vViewDir)),0.0), uFresnelPower);
        vec3 rim = mix(uRimColor, uAccentColor, uAccentMix);
        vec3 body = mix(uColor, uAccentColor, uAccentMix*0.15);
        gl_FragColor = vec4(mix(body, rim, fresnel), uOpacity);
      }`,
  })
}

/** Point at t on the arc from a to b over the sphere, lifted a little at the middle so links read as arches. */
export const sphereArc = (a: THREE.Vector3, b: THREE.Vector3, t: number, o: THREE.Vector3, lift = 0.04) => {
  const ra = a.length(), rb = b.length()
  if (ra < 1e-6 || rb < 1e-6) return o.copy(a).lerp(b, t)
  const cos = THREE.MathUtils.clamp(a.dot(b) / (ra * rb), -1, 1)
  const om = Math.acos(cos)
  if (om < 1e-3) o.copy(a).lerp(b, t)
  else {
    const so = Math.sin(om), wa = Math.sin((1 - t) * om) / so / ra, wb = Math.sin(t * om) / so / rb
    o.set(a.x * wa + b.x * wb, a.y * wa + b.y * wb, a.z * wa + b.z * wb) // unit direction
  }
  const r = (ra + (rb - ra) * t) * (1 + lift * Math.sin(Math.PI * t) * Math.min(1, om))
  return o.setLength(r)
}
