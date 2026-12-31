import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
export async function video(layers, dir, ultra = false) {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'year-card-'))
  const bin = path.join(tmp, process.platform === 'win32' ? 'foil.exe' : 'foil')
  try {
    const source = fileURLToPath(new URL('foil.cpp', import.meta.url))
    execFileSync(
      process.env.CXX || 'c++',
      ['-std=c++17', '-O3', '-pthread', ...(ultra ? ['-DULTRA'] : []), source, '-o', bin],
      {
        stdio: 'inherit',
      },
    )
    for (const key of ['back', 'metal', 'front', 'plate', 'frame']) {
      const data = await sharp(layers[key])
        .resize(ultra ? 3000 : 1500, ultra ? 4200 : 2100)
        .ensureAlpha()
        .raw()
        .toBuffer()
      await fs.writeFile(path.join(tmp, key + '.rgba'), data)
    }
    const target = path.resolve(dir, ultra ? 'X-Titanium-120fps.mp4' : 'X-Titanium.mp4')
    const encoder = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgb24',
        '-s',
        ultra ? '2160x3024' : '1080x1512',
        '-r',
        ultra ? '120' : '60',
        '-i',
        'pipe:0',
        '-vf',
        'scale=out_color_matrix=bt709',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:v',
        'libx264',
        '-crf',
        '15',
        '-preset',
        'fast',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        target,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const anim = spawn(bin, [], { cwd: tmp, stdio: ['ignore', 'pipe', 'inherit'] })
    encoder.stdin.on('error', () => anim.kill())
    anim.stdout.pipe(encoder.stdin)
    const results = await Promise.all([once(anim, 'close'), once(encoder, 'close')])
    if (results.some(([code]) => code !== 0)) throw Error('Video export failed')
    console.log(target)
  } finally {
    await fs.rm(tmp, { recursive: true, force: true })
  }
}

export function gif(dir) {
  const input = path.resolve(dir, 'X-Titanium.mp4')
  const output = path.resolve(dir, 'X-Titanium.gif')
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-i',
      input,
      '-filter_complex',
      'fps=20,scale=500:700:flags=lanczos,split[a][b];[a]palettegen=max_colors=256[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
      '-loop',
      '0',
      output,
    ],
    { stdio: 'inherit' },
  )
  console.log(output)
}
