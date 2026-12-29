const { test } = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '..')
const run = (...args) =>
  spawnSync(process.execPath, [path.join(__dirname, 'build.cjs'), ...args], {
    encoding: 'utf8',
    cwd: root,
    timeout: 90000,
  })

test('validates width and the end-exclusive timeline before launching a browser', () => {
  for (const [args, why] of [
    [['--snap', '1', '--width', '640'], /multiple of 18/],
    [['--snap', '4.4'], /outside timeline/],
    [['--snap', '-1'], /outside timeline|ambiguous/],
  ]) {
    const r = run('examples/sapa.json', ...args)
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, why)
  }
})
test('refuses to overwrite a movie', () => {
  const r = run('examples/sapa.json', '--movie', 'examples/sapa.json')
  assert.notEqual(r.status, 0)
  assert.match(r.stderr, /unused output filename/)
})
test('renders all eight calibration shots and both sides of the demo cut', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kacaurus test '))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const results = new Set()
  for (const [scene, times] of [
    ['assets/uji.json', Array.from({ length: 8 }, (_, i) => i + 0.32)],
    ['examples/sapa.json', [0.32, 2.46, 2.5, 3.4]],
  ]) {
    const r = run(scene, '--snap', times.join(','), '--width', '270', '--out', dir)
    assert.equal(r.status, 0, r.error?.message || r.stderr)
    for (const at of times) {
      const frame = fs.readFileSync(path.join(dir, 'frame-' + at.toFixed(3) + '.png'))
      assert.equal(frame.toString('ascii', 1, 4), 'PNG')
      assert.equal(frame.readUInt32BE(16), 270)
      assert.equal(frame.readUInt32BE(20), 480)
      assert.ok(frame.length > 4096, 'unexpectedly small frame')
      results.add(frame.toString('base64'))
    }
  }
  assert.equal(results.size, 12)
})

test('street layout survives lighting cuts and each optical pass changes the rendered image', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kacaurus city '))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'street.json')
  const shot = {
    duration: 1,
    set: 'kota',
    light: 'malam',
    actors: [],
    camera: { from: [-0.93, 2.71, 9.7], to: [-0.9, 3, -4], fov: 62 },
  }
  const shots = [
    shot,
    shot,
    ...['reflections', 'bloom', 'volume', 'gradeStrength'].map((key) => ({
      ...shot,
      grade: { [key]: 0 },
    })),
    { ...shot, seed: 1 },
    { ...shot, light: 'siang', set: 'gang' },
  ]
  fs.writeFileSync(
    file,
    JSON.stringify({
      shots,
      seed: 20262,
      grade: { reflections: 0.95, volume: 1, bloom: 1, dof: 0 },
    }),
  )
  const times = shots.map((_, i) => i + 0.25)
  const r = run(file, '--snap', times.join(','), '--width', '270', '--out', dir)
  assert.equal(r.status, 0, r.error?.message || r.stderr)
  const stats = r.stdout
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.includes('"instances"'))
    .map((l) => JSON.parse(l.slice(l.lastIndexOf('{'))))
  assert.equal(stats.length, shots.length)
  assert.ok(stats.every((s) => s.instances > 5000 && s.instances > 5 * s.batches))
  assert.equal(stats[0].layout, stats.at(-1).layout, 'lighting changed city geometry')
  assert.notEqual(stats[0].layout, stats[6].layout)
  const frames = times.map((t) => fs.readFileSync(path.join(dir, 'frame-' + t.toFixed(3) + '.png')))
  assert.ok(frames[0].equals(frames[1]), 'same camera should match')
  for (const [i, k] of ['reflections', 'bloom', 'volume', 'gradeStrength', 'seed'].entries()) {
    assert.ok(!frames[0].equals(frames[i + 2]), k + ' has no visible effect')
  }
})
test('rejects invalid lighting settings before rendering', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kacaurus settings '))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const file = path.join(dir, 'grade.json')
  for (const [value, why] of [
    [{ seed: -3 }, /seed/],
    [{ grade: { reflections: 2 } }, /reflections/],
    [{ grade: { mirrorScale: 0 } }, /mirrorScale/],
    [{ grade: { volume: 'yes' } }, /volume/],
  ]) {
    fs.writeFileSync(file, JSON.stringify({ shots: [{ duration: 1, ...value }] }))
    const r = run(file, '--snap', '0', '--out', dir)
    assert.notEqual(r.status, 0)
    assert.match(r.stderr, why)
  }
})
