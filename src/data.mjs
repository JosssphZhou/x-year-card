export const fields = [
  'impressions',
  'likes',
  'bookmarks',
  'reposts',
  'replies',
  'shares',
  'profileVisits',
]
export const emptyCard = {
  language: 'zh',
  handle: '',
  name: '',
  year: new Date().getFullYear(),
  fromMonth: 1,
  toMonth: 12,
  metrics: Object.fromEntries(fields.map((k) => [k, null])),
  portrait: { centerX: 0.65, top: 0.068, height: 0.62 },
}
const range = (v, min, max, key) => {
  if (!Number.isFinite(v) || v < min || v > max)
    throw Error(key + ' 应在 ' + min + ' 到 ' + max + ' 之间')
}
export function validate(input) {
  const c = structuredClone(input)
  if (typeof c?.handle !== 'string' || !/^@?[A-Za-z0-9_]{1,15}$/.test(c.handle))
    throw Error('请填写 X handle（1–15 个字母、数字或下划线）')
  c.handle = c.handle.replace(/^@/, '')
  if (typeof c.name !== 'string' || !c.name.trim() || /[\x00-\x1f]/.test(c.name))
    throw Error('请填写单行显示名 name')
  if (c.language !== undefined && !['zh', 'en'].includes(c.language))
    throw Error('language must be zh or en')
  c.name = c.name.trim()
  for (const k of ['year', 'fromMonth', 'toMonth'])
    if (!Number.isInteger(c[k])) throw Error(k + ' 必须是整数')
  range(c.year, 1900, 9999, 'year')
  range(c.fromMonth, 1, 12, 'fromMonth')
  range(c.toMonth, c.fromMonth, 12, 'toMonth')
  for (const key of fields) {
    const v = c.metrics?.[key]
    if (!Number.isSafeInteger(v) || v < 0)
      throw Error('metrics.' + key + ' 需要非负整数，未知数据不能填零')
  }
  c.portrait = placement(c.portrait)
  return c
}
export function placement(options) {
  const c = { portrait: { ...emptyCard.portrait, ...options } }
  range(c.portrait.centerX, 0.4, 0.8, 'centerX')
  range(c.portrait.top, 0.04, 0.16, 'top')
  range(c.portrait.height, 0.48, 0.85, 'height')
  return c.portrait
}
export function number(v, language = 'zh') {
  if (v < 10000) return v.toLocaleString('en-US')
  if (language === 'en') {
    const [scale, suffix] = v >= 999950000 ? [1e9, 'B'] : v >= 999950 ? [1e6, 'M'] : [1e3, 'K']
    return Math.round(v / (scale / 10)) / 10 + suffix
  }
  const unit = v >= 100000000 ? 100000000 : 10000
  return String(Math.round(v / (unit / 10)) / 10) + (unit === 10000 ? '万' : '亿')
}
export const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
export function period({ language, year, fromMonth: a, toMonth: b }) {
  const n = b - a + 1
  if (language === 'en')
    return (
      months[a - 1] +
      (n > 1 ? '-' + months[b - 1] : '') +
      ' ' +
      year +
      ' (' +
      n +
      (n === 1 ? ' MONTH)' : ' MONTHS)')
    )
  return year + '年' + a + (n > 1 ? '-' + b : '') + '月 (' + n + '个月)'
}
export function bars(m) {
  const rows = [
    ['喜欢', m.likes],
    ['书签', m.bookmarks],
    ['转帖', m.reposts],
    ['回复', m.replies],
    ['分享量', m.shares],
  ]
  const max = Math.max(1, ...rows.map((r) => r[1]))
  return rows.map(([label, value]) => [label, value, Math.pow(value / max, 0.105)])
}
