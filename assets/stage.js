import { studio, T, rad, mix, V, seeded } from './look.js'
import { step as gait } from './acting.js'
import { stage, prop } from './sets.js'
import { puppet } from './puppet.js'
const smooth = (k) => k * k * (3 - 2 * k),
  clamp = (k) => Math.min(1, Math.max(0, k))
function key(v, t) {
  const out = { ...v }
  for (const name of new Set((v.keys || []).flatMap((k) => Object.keys(k)))) {
    if (name === 't') continue
    let a = v[name],
      s = 0
    for (let k of v.keys) {
      let b = k[name]
      if (b === undefined) continue
      if (k.t <= t) {
        s = k.t
        a = b
        continue
      }
      let p = smooth(clamp((t - s) / (k.t - s)))
      if (typeof a === 'number') a = mix(a, b, p)
      if (
        Array.isArray(a) &&
        a.every(Number.isFinite) &&
        Array.isArray(b) &&
        b.every(Number.isFinite)
      )
        a = a.map((u, i) => mix(u, b[i], p))
      break
    }
    out[name] = a
  }
  return out
}
function caption(g, s, who, W, H) {
  g.save()
  g.scale(W / 576, H / 1024)
  g.translate(288, Math.round((s.y ?? 0.703) * 1024))
  const color = s.color || who?.cfg.color || '#ffffff'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.lineJoin = 'round'
  function print(text, size, k, x, y, col) {
    g.save()
    g.translate(x, y)
    g.font = size + 'px Impact, "Arial Narrow", sans-serif'
    g.letterSpacing = '1.8px'
    const w = g.measureText(text).width
    g.scale(Math.min(1, 488 / w), 1)
    g.fillStyle = col
    g.strokeStyle = '#211927'
    g.lineWidth = k
    g.shadowColor = '#27161ed4'
    g.shadowBlur = 7.4
    g.shadowOffsetY = 3
    g.strokeText(text, 0, 0)
    g.shadowColor = 'transparent'
    g.fillText(text, 0, 0)
    g.restore()
  }
  if (who && s.label !== false) {
    let name = (s.label || who.cfg.name || s.who).toUpperCase()
    g.font = '16px Impact, "Arial Narrow", sans-serif'
    g.letterSpacing = '1.7px'
    let w = g.measureText(name).width + 16
    g.fillStyle = color
    g.beginPath()
    g.roundRect(-w / 2, -54, w, 22, 2)
    g.fill()
    g.fillStyle = '#21171f'
    g.fillText(name, 0, -42)
  }
  if (s.title) {
    print(s.title.toUpperCase(), 44, 3, 0, -44, '#fff')
  }
  print(s.text.toUpperCase(), s.title ? 48 : 43, who ? 3.6 : 2.2, 0, 0, color)
  g.restore()
}
function drizzle(c, w, h, t) {
  let r = seeded()
  for (let j = 0; j < 220; j++) {
    let x = r() * w,
      y = (r() * h + t * (0.63 + r() * 0.58) * h) % h
    c.fillStyle = 'rgba(213,232,255,' + (0.07 + 0.22 * r()) + ')'
    c.fillRect(x, y, w / 632, h * (0.004 + r() * 0.028))
  }
}
export function setup(data, W, H) {
  const gl = new T.WebGLRenderer({
    preserveDrawingBuffer: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  gl.setSize(W, H)
  gl.setClearColor(0, 1)
  const out = document.createElement('canvas')
  out.width = W
  out.height = H
  document.body.append(out)
  let ctx = out.getContext('2d'),
    last,
    scene,
    actors,
    objects
  const spans = []
  let d = 0,
    lines = [...(data.caps || [])]
  for (const s of data.shots) {
    if (!(s.duration > 0)) throw Error('Each shot needs duration > 0')
    for (const q of s.caps || []) lines.push({ ...q, s: q.s + d, e: q.e + d })
    spans.push([d, (d += s.duration)])
  }
  function paint(sec, alpha = 1) {
    let i = spans.findIndex(([a, b]) => sec >= a && sec < b)
    if (i < 0) throw Error('Outside timeline ' + sec)
    const s = data.shots[i],
      mode = s.light || data.light || 'rumah',
      t = sec - spans[i][0]
    if (i !== last) {
      scene?.dispose()
      const set = s.set || data.set || 'rumah'
      const options = {
        ...data.grade,
        ...s.grade,
        street: set === 'gang' || set === 'kota',
        seed: s.seed ?? data.seed ?? 20262,
        parked: s.parked ?? data.parked,
      }
      scene = studio(W, H, mode, options)
      stage(scene.world, set, mode, options)
      actors = Object.create(null)
      objects = []
      for (let a of s.actors || []) {
        if (!a.id || actors[a.id]) throw Error('Check IDs in shot ' + i)
        const cfg = { ...data.cast?.[a.id], ...a }
        let o = puppet(scene.world, cfg)
        if (cfg.prop) prop(o.payload, { kind: cfg.prop, color: cfg.propColor })
        actors[a.id] = o
      }
      for (let b of s.props || []) objects.push([prop(scene.world, b), b])
      last = i
    }
    const cap = lines.find((q) => sec >= q.s && sec < q.e)
    if (cap?.who && !actors[cap.who] && !data.cast?.[cap.who])
      throw Error('Unknown speaker ' + cap.who)

    for (let [id, o] of Object.entries(actors)) {
      const a = key(
        {
          x: 0,
          z: 0,
          y: 0,
          look: 0,
          yaw: 0,
          tilt: 0,
          lean: 0,
          nod: 0,
          roll: 0,
          bob: 0,
          twist: 0,
          sway: 0,
          gaze: 0,
          carry: [0, 1.586, 0.67],
          ...o.cfg,
        },
        t,
      )
      if (a.walk) {
        if (a.keys?.some((k) => k.x != null || k.z != null || k.yaw != null))
          throw Error('Use constant heading & origin with walk')
        let [start, end, count, step = 0.46] = a.walk
        if (!Number.isInteger(count) || count < 1 || end <= start || step <= 0)
          throw Error('Invalid walk')
        gait(a, t)
      }
      if (cap?.who === id && cap.lips !== false) {
        let u = sec - cap.s
        let shape = cap.phonemes?.findLastIndex((k) => k[0] <= u) ?? -1
        if (shape >= 0) {
          const t0 = cap.phonemes[shape][0],
            t1 = cap.phonemes[shape + 1]?.[0] ?? cap.e - cap.s
          if (cap.phonemes[shape][1])
            a.mouthSize = 0.55 + 0.67 * smooth(clamp(27 * Math.min(u - t0 + 0.005, t1 - u)))
        }
        a.mouth =
          cap.phonemes?.findLast((k) => k[0] <= u)?.[1] ??
          (u < 0.045 || sec > cap.e - 0.08
            ? ''
            : ['a', 'i', '', 'o', 'i', ''][Math.floor(u * 11) % 6])
      }
      let u = (sec + (a.seed || 0) + 0.68) % 3.58
      if (a.blink == null) {
        a.lid = 1 - smooth(clamp(Math.abs(u - 0.058) / 0.115))
        a.blink = a.lid > 0.72
      }
      o.pose(sec, a)
    }
    for (let [o, b] of objects) {
      let v = key(b, t)
      if (v.at) o.position.set(...v.at)
      o.rotation.y = (v.yaw || 0) * rad
    }
    let cam = key({ from: [0, 2.55, 5.75], to: [0, 1.73, 0], fov: 41, ...s.camera }, t)

    scene.eye.position.set(...cam.from)
    scene.eye.lookAt(...cam.to)
    scene.eye.fov = cam.fov
    scene.eye.updateProjectionMatrix()
    scene.render(gl, cam.focus ?? scene.eye.position.distanceTo(V(...cam.to)))
    ctx.globalAlpha = alpha
    ctx.drawImage(gl.domElement, 0, 0)
    ctx.globalAlpha = 1
  }
  return {
    spans,
    cityStats: () => scene?.world.userData.city,
    duration: d,
    grab: (sec, png) => {
      const s = spans.find(([a, b]) => sec >= a && sec < b)
      if (!s) throw Error('Outside timeline ' + sec)
      const shot = data.shots[spans.indexOf(s)]
      let ns = Math.min(5, Math.max(1, Math.round(shot.samples || data.samples || 1)))
      for (let n = 0; n < ns; n++) {
        const at =
          ns === 1
            ? sec
            : Math.max(
                s[0] + 1e-6,
                Math.min(s[1] - 1e-6, sec + (0.286 / 30) * (n / (ns - 1) - 0.5)),
              )
        paint(at, 1 / (n + 1))
      }
      if ((shot.light || data.light) === 'hujan' && shot.rain !== false) drizzle(ctx, W, H, sec)
      const cap = lines.find((q) => sec >= q.s && sec < q.e)
      if (cap && cap.text)
        caption(ctx, cap, actors[cap.who] || (cap.who ? { cfg: data.cast[cap.who] } : null), W, H)
      if (shot.flash) {
        ctx.save()
        ctx.globalCompositeOperation = 'source-atop'
        ctx.fillStyle = '#ab705226'
        ctx.fillRect(0, 0, W, H)
        ctx.restore()
      }
      return out.toDataURL(png ? 'image/png' : 'image/jpeg', 0.955).split(',')[1]
    },
  }
}
