import { ink } from './ink.mjs'
import { createCanvas } from '@napi-rs/canvas'
import { drawText, measure, carveOn, carveOff, setOtherLetters } from '../vendor/pixel-type.ts'
import { DEPARTURE_MONO as mono } from '../vendor/fonts/departure-mono.ts'
import { JERSEY_10 as jersey } from '../vendor/fonts/jersey-10.ts'
import { CJK_PIXEL_10 as chinese } from '../vendor/fonts/cjk-pixel-10.ts'
import { bars, period, number, months } from './data.mjs'
setOtherLetters(chinese)
const profile = { x: 0.015, y: 0, light: 1.037 }
const layer = () => {
  const c = createCanvas(2000, 2800).getContext('2d')
  c.scale(2, 2)
  return c
}
export function plate(d) {
  const en = d.language === 'en'
  const format = (v) => number(v, d.language)
  const labels = ['LIKES', 'BOOKMARKS', 'REPOSTS', 'REPLIES', 'SHARES']
  const w = layer(),
    g = layer(),
    out = layer()
  const white = '#f4f6fa',
    silver = '#dbdee5',
    muted = '#aeb4be'
  function text(s, x, y, p = 3, color = white, right = false, font = mono, max = 854) {
    const type = { font, p, figures: font === jersey }
    for (const ch of s)
      if (!font.glyphs[ch] && !chinese.glyphs[ch] && !chinese.cells?.letters.includes(ch))
        throw Error('像素字体不支持 ' + ch + '，请使用简短的中英文显示名或账号')
    while (type.p >= 2 && measure(s, type).width > max) type.p -= 0.25
    if (type.p < 2) throw Error('文字过长，请缩短 ' + s)
    drawText(w, s, x, y, type, color, { right })
  }
  g.fillStyle = '#8e969e'
  for (const [u, v, s, t] of [
    [41, 42, 1, 1],
    [959, 42, -1, 1],
    [41, 1358, 1, -1],
    [959, 1358, -1, -1],
  ]) {
    g.fillRect(u, v, 54 * s, 3 * t)
    g.fillRect(u, v, 3 * s, 52 * t)
  }
  carveOn(w, { depth: 0.12, metal: 0.8, laser: 0.35 })
  text('@' + d.handle, 74.5, 89.5, 3, silver, false, mono, 440)
  text('X-' + d.year + '/001', 928, 89.5, 3, silver, true)
  carveOn(w, { depth: 0.35, metal: 1, laser: 1 })
  text(d.name, 74.5, 846, 5, white, false, jersey, 430)
  text(format(d.metrics.impressions), 926.5, 846, 5, white, true, jersey, 385)
  carveOff(w)
  text(period(d), 76, 892, 3, silver, false, mono, 610)
  text(en ? 'IMPRESSIONS' : '展示量', 926, 892, 3, silver, true)
  text(en ? 'INTERACTIONS' : '互动', 76, 942, 3, muted)
  text(en ? 'COUNT' : '次数', 926, 942, 3, muted, true)
  bars(d.metrics).forEach(([label, v, fill], i) => {
    const y = 1000 + i * 45
    text(en ? labels[i] : label, 76, y, 3, silver, false, mono, 185)
    text(format(v), 926, y + 2, 3, white, true, jersey, 138)
    for (let j = 0; j < 20; j++) {
      const x = 274 + 26 * j
      g.fillStyle = '#26292e'
      g.fillRect(x, y - 24, 22, 24)
      g.fillStyle = '#d5dae1'
      g.fillRect(x, y - 24, Math.round(22 * Math.max(0, Math.min(1, 20 * fill - j))), 24)
    }
  })
  text(en ? 'PROFILE VISITS' : '个人资料访问量', 76, 1252, 3, silver)
  text(format(d.metrics.profileVisits), 926, 1254, 3, white, true, jersey, 380)
  const count = d.toMonth - d.fromMonth + 1,
    span = 852 / count
  for (let i = 0; i < count; i++) {
    const x = 76 + i * span,
      month = d.fromMonth + i
    const ticks = Math.floor((span - 6) / 8)
    const step = (span - 6) / ticks
    g.fillStyle = i % 2 ? '#9097a3' : '#c5cbd4'
    for (let j = 0; j < ticks; j++) g.fillRect(x + j * step, 1272, step * 0.67, 20)
    text(
      en ? months[month - 1] : count <= 4 ? month + ' 月' : String(month).padStart(2, '0'),
      x,
      1334,
      3,
      muted,
    )
  }
  w.putImageData(ink(w.getImageData(0, 0, 2000, 2800), profile), 0, 0)
  const both = layer()
  for (const c of [g, w]) both.drawImage(c.canvas, 0, 0, 1000, 1400)
  for (let k = 0; k < 12; k++) {
    const t = (k * Math.PI) / 6
    out.drawImage(both.canvas, 1.5 * Math.cos(t), 1.5 * Math.sin(t), 1000, 1400)
  }
  out.globalCompositeOperation = 'source-in'
  out.fillStyle = 'rgba(3,6,11,.9)'
  out.fillRect(0, 0, 1000, 1400)
  out.globalCompositeOperation = 'source-over'
  out.drawImage(both.canvas, 0, 0, 1000, 1400)
  return out.canvas.toBuffer('image/png')
}
