import sharp from 'sharp'
import { createCanvas } from '@napi-rs/canvas'
import { frame } from './frame.mjs'
import { silver } from './obsidian.mjs'
import { emblem } from './metal.mjs'
import { plate } from './plate.mjs'
import { validate, placement } from './data.mjs'
import fs from 'node:fs/promises'
import path from 'node:path'

export async function portrait(file, opts) {
  const image = sharp(file, { limitInputPixels: 32000000 }).rotate()
  const meta = await image.metadata()
  if (meta.format !== 'png' || !meta.hasAlpha)
    throw Error('portrait.png 必须是有透明背景的 PNG，请让生图工具重新导出')
  const { data, info } = await image
    .ensureAlpha()
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  let x0 = w,
    x1 = 0,
    y0 = h,
    y1 = 0,
    n = 0
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] < 40) continue
      n++
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
  if (n < w * h * 0.03 || n > w * h * 0.96) throw Error('没有检测到独立的透明人物，请检查人物层')
  const width = x1 - x0 + 1,
    height = y1 - y0 + 1
  if (width / height > 1.65 || width / height < 0.25)
    throw Error('请使用单人半身像，不要放入整张海报')
  const part = await sharp(data, { raw: info })
    .extract({ left: x0, top: y0, width, height })
    .resize({ height: Math.round(opts.height * 2800) })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const top = Math.round(opts.top * 2800),
    left = Math.round(opts.centerX * 2000 - part.info.width / 2)
  const pixels = Buffer.alloc(2000 * 2800 * 4)
  for (let y = 0; y < part.info.height; y++) {
    const t = Math.min(
      1,
      Math.max(0, (y + top - 1140) / (Math.min(1830, top + part.info.height) - 1140)),
    )
    const fade = 1 - t * t * (3 - 2 * t)
    if (!fade) break
    for (let x = Math.max(0, -left); x < Math.min(part.info.width, 2000 - left); x++) {
      const k = (y * part.info.width + x) * 4,
        j = ((top + y) * 2000 + left + x) * 4
      for (let a = 0; a < 3; a++) pixels[j + a] = part.data[k + a]
      pixels[j + 3] = Math.round(part.data[k + 3] * fade)
    }
  }
  return sharp(pixels, { raw: { width: 2000, height: 2800, channels: 4 } })
    .png()
    .toBuffer()
}
export async function render(input, file, dir, artOnly = false) {
  const d = artOnly ? { portrait: placement(input.portrait) } : validate(input)
  const layers = { plate: artOnly ? null : plate(d), front: await portrait(file, d.portrait) }
  for (const [name, paint] of Object.entries({
    back: (c) => silver(c, 26),
    metal: (c) => emblem(c, null, 26),
    frame,
  })) {
    const c = createCanvas(4000, 5600).getContext('2d')
    c.scale(4, 4)
    paint(c)
    const raw = { width: 4000, height: 5600, channels: 4, premultiplied: true }
    layers[name] = await sharp(c.canvas.data(), { raw }).resize(2000, 2800).png().toBuffer()
  }
  const mask = (inset, radius) =>
    Buffer.from(
      `<svg width="2000" height="2800"><rect x="${inset}" y="${inset}" width="${2000 - inset * 2}" height="${2800 - inset * 2}" rx="${radius}" fill="white"/></svg>`,
    )
  const inside = (inset, radius = 0) => ({ input: mask(inset, radius), blend: 'dest-in' })
  // Project the actual silhouette down and left onto the brushed metal.
  const shadow = await sharp(layers.front)
    .resize(1000)
    .ensureAlpha()
    .extractChannel('alpha')
    .blur(16)
    .raw()
    .toBuffer()
  const pixels = Buffer.alloc(1000 * 1400 * 4)
  for (let y = 18; y < 1000; y++)
    for (let x = 0; x < 984; x++)
      pixels[(y * 1000 + x) * 4 + 3] = Math.round(0.55 * shadow[(y - 18) * 1000 + x + 16])
  const projection = await sharp(pixels, { raw: { width: 1000, height: 1400, channels: 4 } })
    .resize(2000)
    .png()
    .toBuffer()
  const inset = await sharp(layers.back)
    .composite([{ input: layers.metal }, { input: projection }, inside(43, 30)])
    .png()
    .toBuffer()
  const shoulder = await sharp(layers.front)
    .composite([inside(16, 52)])
    .png()
    .toBuffer()
  const full = await sharp(inset)
    .composite([{ input: layers.frame }, { input: shoulder }])
    .png()
    .toBuffer()
  await fs.mkdir(dir, { recursive: true })
  await sharp(full)
    .extract({ left: 0, top: 0, width: 2000, height: 1600 })
    .png()
    .toFile(path.join(dir, 'artwork.png'))
  if (artOnly) {
    console.log(path.join(dir, 'artwork.png'))
    return
  }
  for (const [name, w] of [
    ['card', 2000],
    ['share', 1000],
    ['preview', 500],
  ]) {
    const type = await sharp(layers.plate).resize(w).png().toBuffer()
    const target = path.join(dir, name + '.png')
    await sharp(full)
      .resize(w)
      .composite([{ input: type }])
      .png()
      .toFile(target)
    console.log(target)
  }
  return layers
}
