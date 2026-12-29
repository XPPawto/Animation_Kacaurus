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
