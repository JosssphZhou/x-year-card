import { Path2D } from '@napi-rs/canvas'

export function frame(c) {
  c.save()
  const ring = new Path2D()
  ring.roundRect(0, 0, 1000, 1400, 34)
  ring.roundRect(22, 22, 956, 1356, 15)
  c.clip(ring, 'evenodd')
  const layer = (inset, paint) => {
    c.beginPath()
    c.roundRect(inset, inset, 1000 - 2 * inset, 1400 - 2 * inset, 34 - (19 * inset) / 22)
    c.fillStyle = paint
    c.fill()
  }
  const metal = (x, y, values) => {
    const gradient = c.createLinearGradient(0, 0, x, y)
    for (const [offset, color] of values) gradient.addColorStop(offset, '#' + color)
    return gradient
  }
  const silver = metal(990, 1420, [
    [0, 'ffffff'],
    [0.032, '69707b'],
    [0.086, '35383f'],
    [0.14, 'afb8c4'],
    [0.166, 'ffffff'],
    [0.195, '8a919b'],
    [0.265, '36393e'],
    [0.33, '93989f'],
    [0.36, 'fafcff'],
    [0.43, '515760'],
    [0.55, '35393e'],
    [0.63, 'f9fdff'],
    [0.673, '707781'],
    [0.742, '34393f'],
    [0.828, 'c2c6cc'],
    [0.864, 'ffffff'],
    [0.93, '53595e'],
    [0.979, '767d86'],
    [1, 'f7fcff'],
  ])
  const polished = metal(1120, 1300, [
    [0, '8d9198'],
    [0.042, '1e2127'],
    [0.16, '111318'],
    [0.213, '434852'],
    [0.223, '232630'],
    [0.34, '0e1013'],
    [0.48, '363c42'],
    [0.508, '191b20'],
    [0.633, '0c0e13'],
    [0.743, '505761'],
    [0.774, '25282e'],
    [0.93, '0f1115'],
    [1, '666c73'],
  ])
  layer(0, '#040508')
  layer(1, silver)
  layer(2.6, polished)
  layer(5, '#090a0d')
  layer(6, polished)
  layer(11, '#020306')
  layer(12.8, silver)
  layer(14.6, '#101216')
  layer(16, '#090a0c')
  layer(20.2, '#272a2e')
  layer(21.3, '#030407')

  // Each corner catches a narrow reflection on the polished outer bevel.
  for (const [x, y, sx, sy] of [
    [0, 0, 1, 1],
    [1000, 0, -1, 1],
    [0, 1400, 1, -1],
    [1000, 1400, -1, -1],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(sx, sy)
    const blade = c.createLinearGradient(0, 20, 20, 0)
    for (const [t, a] of [
      [0, 0],
      [0.26, 0.16],
      [0.48, 0.62],
      [0.51, 0.91],
      [0.54, 0.22],
      [0.77, 0],
    ])
      blade.addColorStop(t, 'rgba(231,241,255,' + a + ')')
    c.beginPath()
    c.arc(34, 34, 28.2, Math.PI, Math.PI * 1.5)
    c.strokeStyle = blade
    c.lineWidth = 9.6
    c.stroke()
    c.restore()
  }
  c.restore()
}
