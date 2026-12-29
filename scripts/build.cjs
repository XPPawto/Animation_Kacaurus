// Render a local scene with Playwright. Scene time is in seconds, end-exclusive.
const fs = require('node:fs')
const path = require('node:path')
const { spawn, spawnSync } = require('node:child_process')
const { once } = require('node:events')
const { parseArgs } = require('node:util')
const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    snap: { type: 'string' },
    out: { type: 'string' },
    movie: { type: 'string' },
    audio: { type: 'string' },
    assets: { type: 'string' },
    width: { type: 'string', default: '720' },
    help: { type: 'boolean', short: 'h' },
  },
})
if (options.help || positionals.length !== 1 || (!options.snap && !options.movie)) {
  console.log(
    'node scripts/build.cjs scene.json [--snap 0,1.2 --out out] [--movie film.mp4 --audio vo.wav] [--assets folder] [--width 720]',
  )
  process.exit(options.help ? 0 : 1)
}
const scene = path.resolve(positionals[0])
const data = JSON.parse(fs.readFileSync(scene, 'utf8').replace(/^\uFEFF/, ''))
const root = path.dirname(scene)
const modules = path.resolve(process.env.KACA_NODE || path.join(__dirname, '../node_modules'))
const assets = path.resolve(options.assets || path.join(__dirname, '../assets'))
const three = path.join(modules, 'three')
const { chromium } = require(path.join(modules, 'playwright'))
const W = Number(options.width),
  H = (W * 16) / 9
let browser, proc

function checkInput() {
  if (!Number.isInteger(W) || W % 18 || W < 180)
    throw Error('Width must be a multiple of 18 (minimum 180)')
  if (!Array.isArray(data.shots) || !data.shots.length) throw Error('Scene needs at least one shot')
  const bounds = {
    reflections: [0, 1],
    mirrorScale: [0.25, 1],
    bloom: [0, 2],
    volume: [0, 2],
    gradeStrength: [0, 1],
    fog: [0, 1],
  }
  function validate(settings, where) {
    for (const [key, [lo, hi]] of Object.entries(bounds)) {
      const n = settings.grade?.[key]
      if (n !== undefined && (!Number.isFinite(n) || n < lo || n > hi))
        throw Error(where + ' grade.' + key + ' must be between ' + lo + ' and ' + hi)
    }
    if (
      settings.seed !== undefined &&
      (!Number.isInteger(settings.seed) || settings.seed < 0 || settings.seed > 4294967295)
    )
      throw Error(where + ' seed must be a uint32')
    if (settings.parked !== undefined && typeof settings.parked !== 'boolean')
      throw Error(where + ' parked must be boolean')
  }
  validate(data, 'Scene')
  let duration = 0
  for (const [i, shot] of data.shots.entries()) {
    if (!Number.isFinite(shot.duration) || shot.duration <= 0)
      throw Error('Invalid duration for shot ' + (i + 1))
    validate(shot, 'Shot ' + (i + 1))
    duration += shot.duration
  }
  if (options.snap) {
    for (const value of options.snap.split(',')) {
      const t = Number(value)
      if (!value.trim() || !Number.isFinite(t) || t < 0 || t >= duration)
        throw Error('Snapshot outside timeline [0, ' + duration + '): ' + value)
    }
  }
  if (options.audio && !options.movie) throw Error('--audio needs --movie')
  if (!options.movie) return
  if (fs.existsSync(options.movie)) throw Error('Choose an unused output filename')
  if (Math.round(duration * 30) < 1) throw Error('Movie needs at least one frame')
  if (options.audio) {
    const probe = spawnSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'a:0',
        '-show_entries',
        'stream=index:format=duration',
        '-of',
        'json',
        options.audio,
      ],
      { encoding: 'utf8' },
    )
    if (probe.error) throw probe.error
    if (probe.status) throw Error(probe.stderr)
    const info = JSON.parse(probe.stdout)
    const len = Number(info.format?.duration)
    if (!info.streams?.length || !len || len > duration + 0.065)
      throw Error('Check audio duration ' + len + ' versus timeline ' + duration)
  }
  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0)
    throw Error('Install FFmpeg and add it to PATH')
  fs.mkdirSync(path.dirname(path.resolve(options.movie)), { recursive: true })
}
async function run() {
  checkInput()
  const chrome = process.env.CHROME
  const launch = chrome
    ? { executablePath: chrome }
    : fs.existsSync(chromium.executablePath())
      ? {}
      : { channel: 'chrome' }
  browser = await chromium.launch({
    ...launch,
    headless: true,
    args: [
      '--enable-webgl',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
    ],
  })
  let p = await browser.newPage(),
    failed = []
  p.on('pageerror', (e) => failed.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') failed.push(m.text())
  })
  await p.route('**/*', (r) => {
    let url = new URL(r.request().url()),
      file = url.pathname
    if (url.hostname !== 'scene.local') return r.abort()
    if (file === '/')
      return r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three.js","three/addons/":"/addons/"}}</script><body style="margin:0"></body>',
      })
    if (!/^\/[\w./-]+\.js$/.test(file) || file.includes('..')) return r.abort()
    let source =
      file === '/three.js'
        ? path.join(three, 'build/three.module.js')
        : file.startsWith('/addons/')
          ? path.join(three, 'examples/jsm', file.slice(8))
          : path.join(assets, file.slice(1))
    return r.fulfill({ path: source, contentType: 'application/javascript' })
  })
  await p.goto('http://scene.local/')
  const d = await p.evaluate(
    async ([data, W, H]) => {
      let api = await import('/stage.js')
      window.st = api.setup(data, W, H)
      return st.duration
    },
    [data, W, H],
  )
  async function grab(t, png) {
    let b = await p.evaluate(([s, k]) => st.grab(s, k), [t, png])
    if (failed.length) throw Error(failed.join('\n'))
    return Buffer.from(b, 'base64')
  }
  if (options.snap) {
    let folder = path.resolve(options.out || path.join(root, '.snaps'))
    fs.mkdirSync(folder, { recursive: true })
    for (let t of options.snap.split(',').map(Number)) {
      let name = path.join(folder, 'frame-' + t.toFixed(3) + '.png')
      fs.writeFileSync(name, await grab(t, true))
      const city = await p.evaluate(() => st.cityStats?.())
      console.log(name, city ? JSON.stringify(city) : '')
    }
  }
  if (options.movie) {
    const target = path.resolve(options.movie),
      sound = options.audio,
      n = Math.round(d * 30)
    const rate = Math.max(750, Math.min(3150, Math.floor((23800 * 8) / d - 175)))
    proc = spawn(
      'ffmpeg',
      [
        '-loglevel',
        'error',
        '-n',
        '-f',
        'image2pipe',
        '-framerate',
        '30',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        ...(sound
          ? [
              '-i',
              path.resolve(sound),
              '-map',
              '0:v',
              '-map',
              '1:a:0',
              '-c:a',
              'aac',
              '-b:a',
              '160k',
            ]
          : []),
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '18',
        '-maxrate',
        rate + 'k',
        '-bufsize',
        2 * rate + 'k',
        '-movflags',
        '+faststart',
        target,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const done = once(proc, 'close')
    let streamError
    proc.stdin.on('error', (e) => {
      streamError = e
    })
    done.catch(() => {})
    for (let f = 0; f < n; f++) {
      if (streamError) throw streamError
      if (proc.stdin.destroyed) throw Error('FFmpeg closed the stream')
      if (!proc.stdin.write(await grab(f / 30, false))) await once(proc.stdin, 'drain')
      if (f % 90 === 0) console.log(f + '/' + n)
    }
    proc.stdin.end()
    if ((await done)[0]) throw Error('ffmpeg failed')
    console.log(target, n + ' frames')
  }
}
run()
  .catch((e) => {
    console.error(e)
    proc?.kill()
    process.exitCode = 1
  })
  .finally(() => browser?.close())
