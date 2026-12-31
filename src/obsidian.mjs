import { createCanvas } from '@napi-rs/canvas'
export function silver(c, id = 26) {
  const i = (id - 1) % 10,
    j = Math.floor((id - 1) / 10)
  const w = c.canvas.width,
    h = w * 1.4
  const bmp = createCanvas(w, h),
    ctx = bmp.getContext('2d'),
    img = ctx.createImageData(w, h),
    a = img.data
  const tilt = 0.28 + i * 0.052,
    cos = Math.cos(tilt),
    sin = Math.sin(tilt)
  const radius = 310 + j * 15,
    ry = 148 + i * 6,
    cy = 205 + j * 10
  const intensity = 0.7 + ((j * 7 + i * 3) % 10) * 0.063
  function beam(d, b) {
    const t = d / b
    return 155 / (1 + t * t * 88) + 56 / (1 + t * t * 1.85) + 23 / (1 + t * t * 0.11)
  }

  // Hairline grooves share a polar origin with the embossed X.
  // Periodic lookup avoids a seam at the angular wrap and random frame flicker.
  const count = 2048,
    brush = new Float32Array(count)
  let seed = 561
  for (let i = 0; i < count; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    brush[i] = (seed / 4294967296) ** 3
  }
  for (let row = 0, k = 0; row < h; row++) {
    const y = (row * 500) / w
    for (let col = 0; col < w; col++) {
      const x = (col * 500) / w,
        dx = x - 234,
        dy = y - cy
      const u = dx * cos - dy * sin,
        v = dx * sin + dy * cos
      const d = (Math.sqrt((u / radius) ** 2 + (v / ry) ** 2) - 1) * ry
      const d2 =
        (Math.sqrt(((u - 50) / 430) ** 2 + ((v - 162 - j * 7) / (138 + i * 4)) ** 2) - 1) * 168
      const r = Math.sqrt(dx * dx + dy * dy)
      const groove = Math.cos(r * 2.95) * 0.8 + Math.cos(r * 1.47) * 0.6
      const sweep =
        0.07 +
        0.93 *
          Math.pow(
            0.5 + 0.5 * Math.cos(u * 0.014 + j * 0.57 + (0.95 + 0.95 * Math.tanh(v / 60))),
            3,
          )
      const rim = beam(d, 6 + i * 0.6) * sweep + beam(d + 10 + j * 1.7, 14) * 0.23
      const tail =
        beam(d2, 12 + j) * (0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(u * 0.015 + i * 0.54), 4))
      const mask = 0.2 + 0.8 / (1 + Math.exp((y - 364) / 23))
      const echo =
        beam(v - 370 - 29 * Math.cos(u * 0.009 + j * 0.25), 22) *
        (0.06 + 0.08 * Math.cos(u * 0.009) ** 2)
      // Local silver reflections where the two arcs meet the bezel.
      const left = Math.abs(x - 11),
        right = Math.abs(x - 489)
      const spot = (t, w) => 1 / (1 + (t / w) ** 2)
      const reflected = (edge, along) =>
        spot(edge, 1.05) * spot(along, 26) * 138 +
        spot(edge, 5) * spot(along, 17) * 51 +
        spot(edge, 20) * spot(along, 32) * 20
      const bezel =
        reflected(left, y - 178) +
        reflected(right, y - 233) * 0.92 +
        0.26 * reflected(left, y - 449) +
        0.18 * reflected(right, y - 120)
      const accents = spot(left, 76) * spot(y - 178, 84) + spot(right, 72) * spot(y - 233, 72)
      const light =
        (rim + tail * 0.76) *
        mask *
        intensity *
        (1 + 0.38 * accents) *
        (1 - 0.65 * spot(right, 67) * spot(y - 15, 44))
      const g =
        bezel +
        0.86 * echo +
        1.2 +
        2 / (1 + (r * r) / 34000) +
        0.72 * groove +
        light * (0.36 + (0.62 * light) / (light + 55)) +
        5 / (1 + ((v - 230) / 50) ** 2)

      const ox = x - 152,
        oy = y - 216.5,
        rho = Math.sqrt(ox * ox + oy * oy)
      const theta = Math.atan2(oy, ox),
        sample = (theta / (Math.PI * 2) + 0.5) * count
      const n = Math.floor(sample),
        f = sample - n
      const hairline = brush[n % count] * (1 - f) + brush[(n + 1) % count] * f
      const polish = (0.5 + 0.5 * Math.cos(theta * 6 + 0.73)) ** 3
      const spread = 0.2 + 0.8 * polish
      const taper = (rho * rho) / (rho * rho + 8500)
      const foil = mask * taper * (0.4 + 0.6 * spot(rho - 174, 130))
      const phase = rho * 0.26 + Math.sin(theta * 3) * 3.5
      const band = 0.5 + 0.5 * Math.cos(phase)
      const foilLight =
        foil * spread * (2.2 + hairline * 20 + band * 2.8 + Math.cos(phase * 5.2) * 1.3)
      // Keep the interference pattern silver. Only the arc shoulders reflect a cool sheen.
      const shift = foil * band * spot(d + 6, 25) * 3
      const tone = g + foilLight
      a[k++] = tone
      a[k++] = tone + 0.55 + shift * 0.6
      a[k++] = tone + 1.5 + Math.min(5, tone * 0.075) + shift
      a[k++] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  c.drawImage(bmp, 0, 0, 1000, 1400)
}
