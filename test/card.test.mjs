import test from 'node:test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { validate, bars, period, number, placement, emptyCard } from '../src/data.mjs'
import { plate } from '../src/plate.mjs'
import { portrait } from '../src/render.mjs'
import demo from '../example/card.json' with { type: 'json' }
test('requires all user metrics and a valid handle', () => {
  assert.throws(() => validate(emptyCard))
  for (const n of [-1, null, undefined, 1.2, '12'])
    assert.throws(() => validate({ ...demo, metrics: { ...demo.metrics, likes: n } }))
  assert.equal(validate({ ...demo, handle: '@nova_demo' }).handle, 'nova_demo')
  assert.throws(() => validate({ ...demo, handle: 'bad name' }))
})
test('year, single month and shorter periods', () => {
  assert.equal(period(demo), '2026年1-12月 (12个月)')
  assert.equal(period({ ...demo, fromMonth: 10 }), '2026年10-12月 (3个月)')
  assert.equal(period({ ...demo, fromMonth: 12 }), '2026年12月 (1个月)')
  assert.throws(() => validate({ ...demo, fromMonth: 8, toMonth: 7 }))
  assert.throws(() => placement({ height: 2 }))
})
test('format and compressed bars preserve zero', () => {
  assert.equal(number(3582000), '358.2万')
  assert.equal(number(1234), '1,234')
  assert.equal(number(150000000), '1.5亿')
  assert.ok(
    bars(Object.fromEntries(Object.keys(demo.metrics).map((k) => [k, 0]))).every((r) => r[2] === 0),
  )
  assert.ok(bars(demo.metrics).every((r) => r[2] > 0 && r[2] <= 1))
})
test('partial-year plate with Chinese display name', async () => {
  const p = plate({ ...demo, fromMonth: 10, name: '小星' })
  assert.equal((await sharp(p).metadata()).width, 2000)
  assert.throws(() => plate({ ...demo, name: '🌟' }))
})
test('reject opaque and empty inputs', async () => {
  for (const alpha of [0, 1]) {
    const png = await sharp({
      create: { width: 40, height: 40, channels: 4, background: { r: 0, g: 0, b: 0, alpha } },
    })
      .png()
      .toBuffer()
    await assert.rejects(() => portrait(png, emptyCard.portrait), /透明/)
  }
})
test('English recap uses the actual range and compact international units', async () => {
  const d = validate({ ...demo, language: 'en', fromMonth: 10 })
  assert.equal(period(d), 'OCT-DEC 2026 (3 MONTHS)')
  assert.equal(number(3582000, 'en'), '3.6M')
  assert.equal(number(4250000, 'en'), '4.3M')
  assert.equal(number(999950, 'en'), '1M')
  assert.equal(number(18000, 'en'), '18K')
  assert.equal(number(1234, 'en'), '1,234')
  assert.throws(() => validate({ ...demo, language: 'unknown' }))
  assert.equal((await sharp(plate(d)).metadata()).height, 2800)
})
