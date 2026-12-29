import {
  T,
  box,
  group,
  mesh,
  oval,
  cylinder,
  plane,
  rod,
  V,
  ring,
  surface,
  canvas,
  mark,
  seeded,
  rad,
} from './look.js'
const trim = '#eee2cd',
  timber = '#a77452',
  roof = '#a9543b',
  glass = '#839499'
function pattern(kind) {
  let roll = seeded(42)
  let t = canvas(512, 512, (g) => {
    const floor = kind === 'tile',
      wood = kind === 'wood'
    g.fillStyle = floor
      ? '#d8cbb9'
      : wood
        ? '#b6805a'
        : kind === 'rain'
          ? '#8c7f72'
          : kind === 'night'
            ? '#827370'
            : '#948d84'
    g.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 600; j++) {
      g.fillStyle = roll() > 0.5 ? '#ffeed510' : '#5238320b'
      g.fillRect(roll() * 512, roll() * 512, wood ? 150 : 19, wood ? 2 : 10)
    }
    g.strokeStyle = wood ? '#8a573d' : floor ? '#ab9987' : '#766e65'
    g.lineWidth = wood ? 3 : 2
    const count = wood ? 6 : floor ? 4 : 2
    for (let j = 0; j < count; j++) {
      g.beginPath()
      g.moveTo(0, (j * 512) / count)
      g.lineTo(512, (j * 512) / count)
      g.stroke()
      if (!wood) {
        g.beginPath()
        g.moveTo((j * 512) / count, 0)
        g.lineTo((j * 512) / count, 512)
        g.stroke()
      }
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  if (kind !== 'wood') t.repeat.set(5, 6)
  return t
}
function windowFrame(w, x, y, z) {
  box(w, x, y, z, 1.91, 1.933, 0.103, trim)
  box(w, x, y, z + 0.063, 1.694, 1.72, 0.04, glass)
  for (let i of [-1, 1]) box(w, x + i * 0.286, y, z + 0.122, 0.04, 1.74, 0.054, trim)
  box(w, x, y + 0.335, z + 0.113, 1.747, 0.049, 0.06, trim)
}
export function prop(p, s) {
  const g = group(p, ...(s.at || [0, 0, 0]))
  g.rotation.y = (s.yaw || 0) * rad
  g.scale.setScalar(s.scale || 1)
  if (s.kind === 'paket') {
    box(g, 0, 0, 0, 0.636, 0.54, 0.454, s.color || '#273443', 0.022)
    for (let a of [-1, 1]) box(g, a * 0.206, 0.224, 0, 0.059, 0.108, 0.467, '#bf9865')
  } else if (s.kind === 'buku') {
    box(g, 0, 0, 0, 0.609, 0.548, 0.175, s.color || '#29796b', 0.018)
    box(g, 0, 0.274, 0, 0.562, 0.011, 0.148, '#eed1a1')
    box(g, 0, 0.12, 0.09, 0.32, 0.077, 0.004, trim)
  } else if (s.kind === 'ember') {
    let color = s.color || '#a22d28'
    mesh(
      g,
      new T.CylinderGeometry(0.331, 0.242, 0.59, 16, 1, true),
      color,
      0,
      0.303,
      0,
    ).geometry.userData.local = true
    let inside = surface('#66262a')
    inside.side = T.DoubleSide
    mesh(
      g,
      new T.CylinderGeometry(0.32, 0.23, 0.59, 16, 1, true),
      inside,
      0,
      0.303,
      0,
    ).geometry.userData.local = true
    cylinder(g, 0, 0.037, 0, 0.235, 0.234, 0.013, '#582729')
    ring(g, 0, 0.606, 0, 0.337, 0.028, color).rotation.x = 1.571
    mark(g, 0, 0, 0.905, 0.775)
  } else if (s.kind === 'meja') {
    box(g, 0, 1.298, 0, 3.036, 0.137, 1.395, pattern('wood'), 0.029)
    for (let a of [-1, 1])
      for (let b of [-1, 1]) box(g, 1.31 * a, 0.653, 0.527 * b, 0.127, 1.298, 0.127, '#624339')
    mark(g, 0, 0, 4.3, 2.6)
  } else if (s.kind === 'kursi') {
    box(g, 0, 0.795, 0, 1.112, 0.09, 0.937, timber)
    box(g, 0, 1.35, -0.43, 1.107, 0.925, 0.08, timber)
    for (let a of [-1, 1])
      for (let b of [-1, 1]) box(g, 0.484 * a, 0.385, 0.394 * b, 0.082, 0.778, 0.082, timber)
    mark(g, 0, 0, 1.73, 1.47)
  } else if (s.kind === 'catatan') {
    const note = canvas(512, 640, (c) => {
      c.fillStyle = '#f7ead4'
      c.fillRect(0, 0, 512, 640)
      c.fillStyle = '#33406a'
      ;(s.lines || []).forEach((q, i) => {
        c.font = i ? 'bold 35px Arial' : 'bold 50px Arial'
        c.fillText(q, 34, 70 + i * 67, 434)
      })
    })
    plane(g, 0, 0, 0, 0.81, 1.012, note).rotation.x = -Math.PI / 2
  } else throw Error('Unknown prop ' + s.kind)
  return g
}
import { alley } from './desa.js'
function home(w, mode) {
  plane(w, 0, 0, 0, 20, 24, surface(pattern('tile'), 0)).rotation.x = -Math.PI / 2
  let mint = mode === 'lampu' ? '#b9be88' : '#acc4b3'
  box(w, -1.719, 2.48, -3, 6.06, 5, 0.16, mint)
  box(w, 4.493, 2.48, -3, 2.852, 5, 0.16, mint)
  box(w, 2.18, 4.235, -3, 1.784, 1.5, 0.16, mint)
  for (let a of [-1, 1]) box(w, 2.18 + a * 0.915, 1.737, -2.98, 0.152, 3.524, 0.256, trim)
  box(w, 2.18, 3.51, -2.98, 1.961, 0.145, 0.269, trim)
  box(w, 0, 2.51, -7, 11, 5, 0.17, '#efd4ae')
  windowFrame(w, 1.518, 2.416, -6.91)
  box(w, -4.8, 2.51, 0, 0.15, 5, 15, '#e5ccab')
  for (let y of [0.081, 4.828]) box(w, -1.704, y, -2.883, 5.966, 0.132, 0.141, trim)
  box(w, -1.916, 0.44, -2.31, 2.598, 0.86, 0.912, timber, 0.056)
  box(w, -1.915, 0.85, -2.3, 2.637, 0.105, 0.966, pattern('wood'))
  for (let a of [-1, 1]) box(w, -1.92 + a * 0.62, 0.439, -1.851, 1.174, 0.682, 0.043, '#c08d66')
  box(w, -1.923, 1.546, -2.354, 2.011, 1.292, 0.289, '#39313b', 0.085)
  box(w, -1.923, 1.555, -2.191, 1.926, 1.161, 0.043, '#4f4753', 0.021)
  box(w, -1.921, 2.11, -2.18, 2.051, 0.198, 0.063, '#c9bba9')
  for (let a of [-1, 1])
    box(w, -1.915 + a * 0.181, 1.552, -2.161, 0.18, 0.825, 0.01, '#665e69', 0).rotation.z = -0.422
  box(w, 0.726, 2.893, -2.89, 0.697, 0.83, 0.075, timber)
  box(w, 0.726, 2.893, -2.839, 0.612, 0.746, 0.049, '#e3d7b4')
  box(w, 0.726, 2.895, -2.798, 0.41, 0.553, 0.044, '#83a5a2')
  for (let a of [-1, 1]) {
    oval(w, 0.722 + a * 0.07, 2.948, -2.767, 0.071, 0.089, 0.02, '#b77549')
    box(w, 0.721 + a * 0.07, 2.809, -2.767, 0.13, 0.16, 0.039, a === 1 ? '#746592' : '#8b563b')
  }
  let clock = canvas(384, 384, (c) => {
    c.fillStyle = '#fbe4bb'
    c.fillRect(0, 0, 384, 384)
    c.fillStyle = '#38262b'
    c.textAlign = 'center'
    c.font = 'bold 36px Impact'
    for (let i = 1; i <= 12; i++)
      c.fillText(
        i,
        192 + Math.sin((Math.PI * i) / 6) * 152,
        205 - Math.cos((Math.PI * i) / 6) * 152,
      )
    c.translate(192, 192)
    c.rotate(0.3)
    c.fillRect(-5, -119, 10, 120)
    c.rotate(-1.34)
    c.fillRect(-9, -96, 18, 98)
  })
  let wall = group(w, -2.302, 3.714, -2.851)
  mesh(wall, new T.CircleGeometry(0.428, 36), clock)
  ring(wall, 0, 0, 0, 0.43, 0.039, '#483a39')
  box(w, 4.66, 2.5, 0, 0.12, 5, 15, trim)
  for (let x of [-3.98, -2.98, -1.98]) box(w, x, 0.557, 2.558, 1, 0.836, 0.987, '#854a43', 0.17, 2)
  box(w, -2.984, 1.133, 2.91, 3.044, 1.158, 0.456, '#904c45', 0.151)
  cylinder(w, 0, 4.807, -1, 0.219, 0.41, 0.192, '#42756b')
  oval(w, 0, 4.684, -1, 0.124, 0.142, 0.124, surface('#fff2b9', 0, 0.7))
}
export function stage(w, set, mode, options) {
  if (set === 'rumah') home(w, mode)
  else if (set === 'gang' || set === 'kota') alley(w, mode, options)
  else if (set === 'polos') plane(w, 0, 0, 0, 24, 24, '#e2c9ac').rotation.x = -1.571
  else throw Error('Unknown set ' + set)
}
