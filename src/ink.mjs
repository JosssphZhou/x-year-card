// Coverage is modified only within one master pixel of a glyph, never on artwork.
export const clamp = (v) => Math.max(0, Math.min(1, v))
export function ink(image, p) {
  const { width: w, data: a } = image
  const original = a.slice()
  for (let i = 4 * w + 4; i < a.length - 4 * w - 4; i += 4) {
    const k = i + 3
    if (original[k]) {
      for (let c = 0; c < 3; c++) a[i + c] = original[i + c] * p.light
      continue
    }
    let source = 0
    for (const j of [k - 4, k + 4, k - 4 * w, k + 4 * w]) {
      if (original[j] && (!source || original[j] > original[source])) source = j
    }
    if (!source) continue
    const horizontal = source === k - 4 || source === k + 4
    a[k] = original[source] * (horizontal ? p.x : p.y)
    for (let c = 0; c < 3; c++) a[i + c] = original[source - 3 + c] * p.light
  }
  return image
}

// S-shaped coverage adjustment after area averaging, without halos outside glyphs.
export function finish(image, p) {
  const a = image.data
  for (let i = 3; i < a.length; i += 4) {
    const v = a[i] / 255
    if (v > 0 && v < 1) a[i] = 255 * clamp(v + v * (1 - v) * (p.contrast * (2 * v - 1) + p.bias))
  }
  return image
}
