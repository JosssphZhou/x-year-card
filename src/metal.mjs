import { createCanvas, Path2D } from '@napi-rs/canvas'

const rings = [
  [
    [34, 94],
    [149, 94],
    [248, 224],
    [349, 94],
    [390, 94],
    [267, 249],
    [419, 449],
    [304, 449],
    [193, 303],
    [83, 449],
    [41, 449],
    [174, 278],
  ],
  [
    [91, 114],
    [330, 429],
    [362, 429],
    [123, 114],
  ],
]
const path = new Path2D(rings.map((r) => 'M' + r.join('L') + 'Z').join(' '))
const peak = (x, w) => 1 / (1 + (x / w) ** 2)
function brush() {
  const z = 5,
    canvas = createCanvas(400 * z, 364 * z),
    ctx = canvas.getContext('2d')
  const img = ctx.createImageData(canvas.width, canvas.height),
    a = img.data
  let seed = 2948
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5
  for (let y = 0, k = 0; y < canvas.height; y++) {
    let grain = 0,
      streak = 0
    for (let x = 0; x < canvas.width; x++) {
      const u = x / z + 28,
        v = y / z + 90,
        t = u - 0.26 * v
      grain = grain * 0.88 + rand() * 21
      streak = streak * 0.975 + rand() * 6
      const face =
        13 +
        187 * peak(t - 99, 23) +
        168 * peak(t - 268, 28) +
        137 * peak(t + 51, 20) +
        57 * peak(v - 269, 42)
      const g = face + grain + streak + rand() * 15
      a[k++] = g
      a[k++] = g + 1
      a[k++] = g + 4
      a[k++] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return canvas
}
let texture
const polygon = (pts) => new Path2D('M' + pts.join('L') + 'Z')
function facet(c, ring) {
  const n = ring.length
  // Both contours keep the metal to the left of each directed edge.
  const normals = ring.map(([x, y], i) => {
    const [a, b] = ring[(i + 1) % n],
      len = Math.hypot(a - x, b - y)
    return [(y - b) / len, (a - x) / len]
  })
  const inset = ring.map(([x, y], i) => {
    const [u, v] = normals[(i + n - 1) % n],
      [s, t] = normals[i]
    const d = 3.5 / (1 + u * s + v * t)
    return [x + (u + s) * d, y + (v + t) * d]
  })
  ring.forEach((p, i) => {
    const j = (i + 1) % n,
      [x, y] = p,
      [u, v] = ring[j],
      [nx, ny] = normals[i]
    const mirror = c.createLinearGradient(x, y, u, v)
    for (let k = 0; k <= 32; k++) {
      const t = k / 32,
        az = (x + (u - x) * t) * 0.022 + (y + (v - y) * t) * 0.015 + nx * 2.2 - ny * 0.82
      const g = Math.min(
        255,
        Math.max(
          8,
          Math.round(55 + 58 * ny + 51 * nx + 144 * Math.cos(az) + 63 * Math.cos(az * 2.3)),
        ),
      )
      mirror.addColorStop(t, 'rgb(' + g + ',' + g + ',' + Math.min(255, g + 5) + ')')
    }
    c.fillStyle = mirror
    c.fill(polygon([p, ring[j], inset[j], inset[i]]))
  })
  c.strokeStyle = '#08090dbb'
  c.lineWidth = 1.04
  c.stroke(polygon(inset))
}
function flare(c, x, y, size) {
  c.save()
  c.translate(x, y)
  c.rotate(-0.22)
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, size)
  glow.addColorStop(0, '#ffffff')
  glow.addColorStop(0.16, '#f5f9ff95')
  glow.addColorStop(0.46, '#eff4ff28')
  glow.addColorStop(1, '#f1f5ff00')
  c.fillStyle = glow
  c.fillRect(-size, -size, 2 * size, 2 * size)
  for (const len of [1.4, 0.88]) {
    const w = len * size
    const line = c.createLinearGradient(-w, 0, w, 0)
    line.addColorStop(0, '#ffffff00')
    line.addColorStop(0.5, '#fff')
    line.addColorStop(1, '#ffffff00')
    c.fillStyle = line
    c.fill(
      polygon([
        [-w, 0],
        [0, -1.03],
        [w, 0],
        [0, 1.03],
      ]),
    )
    c.rotate(Math.PI / 2)
  }
  c.restore()
}
export function emblem(c, art, id = 26) {
  c.save()
  const scale = 1.33 + ((id - 1) % 5) * 0.025
  c.translate(304, 433)
  c.scale(scale, scale)
  c.translate(-215, -271)
  c.save()
  c.fillStyle = '#111218'
  for (let n = 0; n < 4; n++) {
    c.translate(0, 0.9)
    c.fill(path, 'evenodd')
  }
  c.strokeStyle = '#6c6d7650'
  c.lineWidth = 0.8
  c.stroke(path)
  c.restore()
  c.save()
  c.clip(path, 'evenodd')
  texture ??= brush()
  c.drawImage(texture, 28, 90, 400, 364)
  rings.forEach((r) => facet(c, r))
  const shine = c.createLinearGradient(38, 130, 344, 366)
  ;['#909196', '#fff', '#676771', '#f7f9ff', '#888993', '#fff', '#9798a4'].forEach((s, i) =>
    shine.addColorStop(i / 6, s),
  )
  c.strokeStyle = shine
  c.lineWidth = 1.9
  c.stroke(path)
  c.restore()
  flare(c, 137, 94, 22)
  flare(c, 94, 381, 9)
  c.restore()
}
