// ASCII portrait engine: image -> char matrix via luminance + Sobel edges,
// plus the scramble placeholder shown while the photo loads.

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+=<>?!:/-. '
const TONE_RAMP = 'MWNQB8R96G0AEP542S3I?!<>=+/:-,.        '
const DETAIL_RAMP = '.,:/<>=+?!I3S'
const EDGE_RAMP = ['|', '/', '-', '\\']

export type Matrix = string[][]
type Cell = { w: number; h: number }

const lum = (r: number, g: number, b: number) => 0.21 * r + 0.72 * g + 0.07 * b
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v))
const percentile = (values: number[], p: number) => {
  const s = values.slice().sort((a, b) => a - b)
  return s[Math.max(0, Math.min(s.length - 1, Math.floor((s.length - 1) * p)))]
}
const toneChar = (v: number) => TONE_RAMP[Math.floor((TONE_RAMP.length - 1) * clamp(v))]
const detailChar = (v: number) => DETAIL_RAMP[Math.floor((DETAIL_RAMP.length - 1) * clamp(v))]
function edgeChar(gx: number, gy: number) {
  const a = Math.abs(Math.atan2(gy, gx))
  if (a < Math.PI * 0.18) return EDGE_RAMP[0]
  if (a < Math.PI * 0.38) return EDGE_RAMP[1]
  if (a < Math.PI * 0.62) return EDGE_RAMP[2]
  return EDGE_RAMP[3]
}

export const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
export const renderMatrix = (m: Matrix) => m.map((row) => row.join('')).join('\n')

export function makeScrambleMatrix(width: number, height: number, seed = 0): Matrix {
  const ramps = ['MWNQB8R96G0AEP542S3I?!<>=+/:-,.', '00110111001010110100101110010110', '.,:/<>=+?!I3S']
  return Array.from({ length: height }, (_, y) => {
    const row: string[] = []
    for (let x = 0; x < width; x++) {
      const wave = Math.sin((x + seed * 7) * 0.19) + Math.cos((y - seed * 3) * 0.37) + Math.sin((x + y) * 0.11)
      const band = Math.abs(y / Math.max(1, height - 1) - 0.52) < 0.18 ? 0.35 : 0
      const noise = ((x * 37 + y * 91 + seed * 53) % 29) / 29
      const density = clamp(0.52 + wave * 0.16 + band - noise * 0.24)
      if (density < 0.2) row.push(' ')
      else {
        const ramp = ramps[(x + y + seed) % ramps.length]
        row.push(ramp[Math.floor(clamp(density) * (ramp.length - 1))])
      }
    }
    return row
  })
}

const cells = new Map<string, Cell>()
export function cellSize(className: string): Cell {
  const cached = cells.get(className)
  if (cached) return cached
  const p = document.createElement('pre')
  p.className = className
  p.style.cssText = 'position:absolute;visibility:hidden;left:-9999px;top:0;white-space:pre;'
  p.textContent = 'M'.repeat(100)
  document.body.appendChild(p)
  const w = p.getBoundingClientRect().width / 100
  p.textContent = 'M\nM\nM\nM\nM'
  const h = p.getBoundingClientRect().height / 5
  p.remove()
  const cell = { w: w || 3, h: h || 5 }
  cells.set(className, cell)
  return cell
}

export function gridFor(frame: HTMLElement, cell: Cell) {
  const w = frame.clientWidth || 160
  const h = frame.clientHeight || (w * 4) / 3
  return { cols: Math.max(16, Math.round(w / cell.w)), rows: Math.max(12, Math.round(h / cell.h)) }
}

let cv: HTMLCanvasElement | null = null
export function imageToMatrix(img: HTMLImageElement, cols: number, rows: number, cell: Cell): Matrix {
  cv ??= document.createElement('canvas')
  const cx = cv.getContext('2d', { willReadFrequently: true })!
  const displayAspect = (cols * cell.w) / (rows * cell.h)
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  let sw = iw, sh = ih, sx = 0, sy = 0
  if (iw / ih > displayAspect) { sw = ih * displayAspect; sx = (iw - sw) / 2 }
  else { sh = iw / displayAspect; sy = (ih - sh) / 2 }
  const S = 3
  const sc = cols * S
  const sr = rows * S
  cv.width = sc
  cv.height = sr
  // Transparent pixels (cut-out portrait) read as white, i.e. blank cells.
  cx.fillStyle = '#fff'
  cx.fillRect(0, 0, sc, sr)
  cx.drawImage(img, sx, sy, sw, sh, 0, 0, sc, sr)
  const d = cx.getImageData(0, 0, sc, sr).data
  const gray: number[] = []
  const texture: number[] = []
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let sum = 0, sumSq = 0
      for (let yy = 0; yy < S; yy++) {
        for (let xx = 0; xx < S; xx++) {
          const i = ((y * S + yy) * sc + (x * S + xx)) * 4
          const v = lum(d[i], d[i + 1], d[i + 2])
          sum += v
          sumSq += v * v
        }
      }
      const avg = sum / (S * S)
      gray.push(avg)
      texture.push(Math.sqrt(Math.max(0, sumSq / (S * S) - avg * avg)) / 255)
    }
  }
  const black = percentile(gray, 0.04)
  const white = percentile(gray, 0.96)
  const range = Math.max(1, white - black)
  const norm = gray.map((v) => clamp((v - black) / range))
  const at = (x: number, y: number) => norm[Math.max(0, Math.min(rows - 1, y)) * cols + Math.max(0, Math.min(cols - 1, x))]
  const m: Matrix = []
  for (let y = 0; y < rows; y++) {
    const row: string[] = []
    for (let x = 0; x < cols; x++) {
      const gx = -at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1) + at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)
      const gy = -at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1) + at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)
      const edge = Math.hypot(gx, gy)
      const detail = edge + texture[y * cols + x] * 1.35
      const value = clamp(Math.pow(norm[y * cols + x], 0.62) + (((x * 17 + y * 31) % 9) - 4) * 0.01)
      if (value > 0.92) row.push(' ')
      else if (edge > 0.5 && value > 0.14 && value < 0.86) row.push(edgeChar(gx, gy))
      else if (detail > 0.24 && value > 0.36 && value < 0.9) row.push(detailChar((1 - value) * 0.44 + detail * 0.56))
      else row.push(toneChar(value))
    }
    m.push(row)
  }
  return m
}

const loaded = new Map<string, Promise<HTMLImageElement>>()
export function loadImage(src: string) {
  let p = loaded.get(src)
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => resolve(img)
      img.onerror = (e) => { loaded.delete(src); reject(e) } // a failed load can be retried
      img.src = src
    })
    loaded.set(src, p)
  }
  return p
}
