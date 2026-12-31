import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { emptyCard } from './data.mjs'
import { render } from './render.mjs'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
async function run(cmd) {
  if (cmd === 'gif') {
    const { gif } = await import('./video.mjs')
    gif('dist')
  } else if (cmd === 'init') {
    fs.mkdirSync('input', { recursive: true })
    if (!fs.existsSync('input/card.json'))
      fs.writeFileSync('input/card.json', JSON.stringify(emptyCard, null, 2) + '\n', { flag: 'wx' })
    console.log(
      '填写 input/card.json。将头像保存到 input/avatar.png 或 avatar.jpg，运行 npm run prompt。',
    )
  } else if (cmd === 'prompt') {
    const avatar = ['png', 'jpg', 'jpeg', 'webp']
      .map((ext) => 'input/avatar.' + ext)
      .filter((f) => fs.existsSync(f))
    if (avatar.length !== 1) throw Error('input 目录应有且仅有一张 avatar.png / jpg / jpeg / webp')
    console.log(
      '请让有图片编辑能力的 Agent 把 ' + avatar[0] + ' 作为参考图，输出 input/portrait.png。',
    )
    console.log(fs.readFileSync('skills/x-year-card/portrait.md', 'utf8'))
  } else if (cmd === 'demo' || cmd === 'render' || cmd === 'art' || cmd === 'video') {
    const dir = cmd === 'demo' ? 'example' : 'input'
    if (!fs.existsSync(dir + '/card.json')) throw Error('请先运行 npm run init')
    const card = JSON.parse(fs.readFileSync(dir + '/card.json', 'utf8'))
    if (!fs.existsSync(dir + '/portrait.png'))
      throw Error('缺少 ' + dir + '/portrait.png，请先按照 npm run prompt 生成透明人物图')
    const layers = await render(
      card,
      dir + '/portrait.png',
      cmd === 'demo' ? 'dist/demo' : 'dist',
      cmd === 'art',
    )
    if (cmd === 'video') {
      const { video } = await import('./video.mjs')
      await video(layers, 'dist', process.argv.includes('--ultra'))
    }
  } else throw Error('请选择 init、prompt、art、render、video、gif 或 demo')
}
run(process.argv[2]).catch((e) => {
  console.error(e.message)
  process.exitCode = 1
})
