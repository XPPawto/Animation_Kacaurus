import {
  T,
  rod,
  group,
  mesh,
  box,
  plane,
  ring,
  oval,
  cylinder,
  V,
  rad,
  mix,
  mark,
  surface,
  canvas,
} from './look.js'
import { puppet as oldRig } from './legacy.js'
const ink = '#30222e',
  near = '#232233',
  milk = '#ffeec9'
const presets = {
  jaket: {
    skin: '#f4a35c',
    top: '#999394',
    bottom: '#29263a',
    hair: '#272333',
    shoe: '#304888',
    accent: '#e44636',
    style: 'hoodie',
    color: '#ffffff',
  },
  kaus: {
    skin: '#ae7044',
    top: '#ffbc0c',
    bottom: '#24469a',
    hair: '#292131',
    shoe: '#ee4b26',
    glasses: true,
    style: 'tee',
    color: '#ffcf32',
  },
  bapak: {
    skin: '#bc7648',
    top: '#728c9f',
    bottom: '#292a42',
    hair: '#493437',
    shoe: '#55382c',
    mustache: true,
    style: 'shirt',
    color: '#ff943e',
  },
  kerudung: {
    skin: '#ffc07b',
    top: '#997e9e',
    bottom: '#615068',
    scarf: '#e69c93',
    shoe: '#653c35',
    style: 'dress',
    color: '#c29ae8',
  },
  nenek: {
    skin: '#f0a161',
    top: '#d88281',
    bottom: '#ff938b',
    scarf: '#adae7e',
    shoe: '#83513c',
    style: 'dress',
    old: true,
    color: '#fa7054',
  },
  hujan: {
    skin: '#a86944',
    top: '#f38335',
    bottom: '#423b43',
    scarf: '#f38335',
    glasses: true,
    style: 'rain',
    shoe: '#54434a',
    color: '#ffcf28',
  },
}
function facePanel(p, cfg, z, size, cy) {
  let map = canvas(512, 448, () => {}),
    ctx = map.image.getContext('2d'),
    m = surface(map, 0, 0, 0.93)
  m.transparent = true
  m.depthWrite = false
  let plate = plane(p, 0, cy, z, size, size * 0.875, m)
  plate.layers.set(1)
  let last = ''
  function dot(x, y, a, b, col) {
    ctx.beginPath()
    ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2)
    ctx.fillStyle = col
    ctx.fill()
  }
  function line(x, y, c, d, xx, yy, w, col = ink) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(c, d, xx, yy)
    ctx.lineWidth = w
    ctx.strokeStyle = col
    ctx.stroke()
  }
  return (mood, mouth, blink, gaze, lid = 0, mouthSize = 1, brow = 0) => {
    let code = [mood, mouth, blink, gaze, lid, mouthSize, brow].join()
    if (last === code) return
    last = code
    ctx.clearRect(0, 0, 512, 448)
    ctx.lineCap = 'round'
    let alarm = mood === 'kaget',
      doubt = mood === 'ragu',
      angry = mood === 'kesal',
      sad = mood === 'sedih',
      low = mood === 'datar' || angry
    for (let a of [-1, 1]) {
      ctx.save()
      ctx.translate(256 + 96 * a, 225)
      ctx.scale(a, 1)
      const dx = gaze * a * 12
      let blush = ctx.createRadialGradient(38, 73, 21, 38, 73, 66)
      blush.addColorStop(0, '#ff734cb2')
      blush.addColorStop(1, '#ff585300')
      dot(39, 76, cfg.mustache ? 60 : 72, cfg.mustache ? 21 : 27, blush)
      let q = angry ? -22 : sad ? 21 : doubt ? 17 * a : 0,
        y = low ? -97 : alarm ? -124 : -115
      y += brow
      line(-32, y - q, -4, y - 17, 34, y + q, cfg.old ? 11 : 9, cfg.old ? milk : ink)
      if (mood === 'ketawa') {
        line(-36, 5, -3, -39, 33, 4, 11)
      } else if (blink || mood === 'tutup' || mood === 'pingsan') line(-27, 3, 0, 17, 27, 4, 8)
      else {
        ctx.save()
        ctx.translate(dx, 1)
        ctx.scale(1, 1 - lid * 0.97)
        if (
          low ||
          (doubt && a < 0) ||
          (cfg.mustache && !alarm && mood !== 'diam' && mood !== 'senyum')
        ) {
          ctx.beginPath()
          ctx.rect(-44, -28, 88, 86)
          ctx.clip()
        }
        dot(0, 0, alarm ? 38 : 32, alarm ? 52 : 48, ink)
        dot(0, 21, 19, 17, '#70404050')
        dot(10 * a, -16, 10.6, 12, '#fffdfd')
        dot(-10 * a, 16, 4.7, 5.65, '#ffffff')
        ctx.restore()
        if (
          low ||
          (doubt && a < 0) ||
          (cfg.mustache && !alarm && mood !== 'diam' && mood !== 'senyum')
        )
          line(-40, -28, 0, -34, 40, -28, 7)
      }
      if (cfg.old) {
        line(52, 11, 60, 15, 70, 20, 3, '#ad6046')
        line(52, -2, 62, -3, 71, -5, 3, '#ad6046')
        line(-32, 87, -19, 114, -23, 137, 3, '#b56545')
      }
      ctx.restore()
    }
    if (cfg.mustache) {
      ctx.save()
      ctx.translate(0, 1)
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.moveTo(163, 344)
      ctx.quadraticCurveTo(186, 282, 256, 305)
      ctx.quadraticCurveTo(326, 282, 349, 344)
      ctx.quadraticCurveTo(302, 327, 256, 330)
      ctx.lineTo(163, 344)
      ctx.fill()
      ctx.restore()
    }
    let y = cfg.mustache ? 362 : 346
    ctx.save()
    ctx.translate(0, y)
    ctx.scale(1, mouthSize)
    ctx.translate(0, -y)
    if (mood === 'ketawa') {
      dot(256, y, 52, 37, '#572230')
      dot(256, y + 21, 32, 14, '#ed8170')
      ctx.fillStyle = milk
      ctx.fillRect(218, y - 26, 76, 14)
    } else if (mouth === 'o' || (!mouth && alarm)) {
      dot(256, y, 20, 24, '#53252d')
      dot(256, y + 14, 14, 7, '#ed8567')
    } else if (mouth === 'a' || mouth === 'i' || (!mouth && mood === 'senyum')) {
      let h = mouth === 'a' ? 43 : mouth === 'i' ? 25 : 36,
        w = mouth === 'a' ? 41 : mouth === 'i' ? 36 : 46
      if ((sad || alarm || angry) && mouth) {
        ctx.save()
        ctx.translate(0, y)
        ctx.scale(1, angry ? 1.1 : 0.788)
        dot(256, 0, w * 0.866, h * 0.71, '#50222d')
        ctx.beginPath()
        ctx.ellipse(256, 0, w * 0.866, h * 0.71, 0, 0, 7)
        ctx.clip()
        dot(256, h * 0.72, 23, 9, '#e47f60')
        if (angry) {
          ctx.fillStyle = milk
          ctx.fillRect(214, -h * 0.712, 84, 10)
        }
        ctx.restore()
      } else {
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(256 - w, y - 9)
        ctx.quadraticCurveTo(256, y - 15, 256 + w, y - 9)
        ctx.bezierCurveTo(256 + w * 0.65, y + h, 256 - w * 0.66, y + h, 256 - w, y - 9)
        ctx.fillStyle = '#562131'
        ctx.fill()
        ctx.clip()
        ctx.fillStyle = milk
        ctx.fillRect(194, y - 15, 122, mouth === 'a' ? 15 : 20)
        dot(256, y + h * 0.74, 23, 10, '#ec7465')
        ctx.restore()
      }
    } else
      line(
        227,
        y,
        256,
        sad || angry || doubt ? y - 12 : low || mood === 'diam' ? y : y + 3,
        285,
        y - 2,
        7,
      )
    ctx.restore()
    map.needsUpdate = true
  }
}

// A strip builder for closed contours. Rows run bottom to top (or nose to nape).
const tau = Math.PI * 2,
  both = [-1, 1]
function solid(p, rows, k, caps = true, rev = false) {
  const n = rows[0].length,
    pos = [],
    idx = [],
    uv = []
  for (const [j, row] of rows.entries())
    for (let i = 0; i < n; i++) {
      pos.push(...row[i])
      uv.push(i / n, j / (rows.length - 1))
      const a = n * j + i,
        b = n * j + ((i + 1) % n)
      if (j) idx.push(a - n, b - n, a, a, b - n, b)
    }
  if (caps)
    for (let a = 1, b = n * (rows.length - 1); a < n - 1; a++)
      idx.push(0, a + 1, a, b, b + a, b + a + 1)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(rev ? idx.reverse() : idx)
  g.computeVertexNormals()
  g.userData.local = true
  return mesh(p, g, k)
}
const spow = (x, q) => Math.sign(x) * Math.pow(Math.abs(x), q)
function circle(y, w, d, z = 0, q = 1, n = 16, offset = 0, x = 0) {
  return Array.from({ length: n }, (_, i) => {
    let a = (tau * (i + offset)) / n
    return [x + w * spow(Math.sin(a), q), y, z + d * spow(Math.cos(a), q)]
  })
}
function lathe(p, rows, k, n = 16, e = 1, offset = 0) {
  return solid(
    p,
    rows.map(([y, w, d = w, z = 0, x = 0]) => circle(y, w, d, z, e, n, offset, x)),
    k,
  )
}
function seam(p, path, k, w = 0.00255, loop = false) {
  const c = new T.CurvePath()
  for (let i = 1; i < path.length + (loop ? 1 : 0); i++)
    c.add(new T.LineCurve3(V(...path[i - 1]), V(...path[i % path.length])))
  const o = mesh(
    p,
    new T.TubeGeometry(c, Math.max(18, path.length * 4), w, 6, loop),
    surface(k, 0.01, 0, 0.7),
  )
  o.layers.set(1)
  return o
}
function fold(p, P, Q, k, closed = false) {
  const rows = closed
    ? [P, Q]
    : [
        P.concat(Q.slice().reverse()),
        P.map((a) => [a[0], a[1], a[2] - 0.009]).concat(
          Q.slice()
            .reverse()
            .map((a) => [a[0], a[1], a[2] - 0.009]),
        ),
      ]
  if (closed) return solid(p, rows, k, false)
  const g = new T.BufferGeometry(),
    pos = [],
    idx = []
  for (let j = 0; j < P.length; j++) {
    pos.push(...P[j], ...Q[j])
    let i = 2 * j
    if (j > 0) idx.push(i - 2, i, i - 1, i - 1, i, i + 1)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.userData.local = true
  const mat = surface(k, 0.3, 0, 0.47).clone()
  mat.side = T.DoubleSide
  return mesh(p, g, mat)
}
function tint(k, f) {
  return (
    '#' +
    k
      .slice(1)
      .match(/../g)
      .map((v) =>
        Math.min(255, Math.round(parseInt(v, 16) * f))
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}
function profileHair(h, c) {
  // Profile is drawn in the sagittal plane. The temple notch, fringe and nape share a continuous perimeter.
  let adult = c.mustache,
    d = adult ? 1.051 : 0.961,
    b = 0.039
  const profile = new T.Shape()
  profile.moveTo(-0.455, 0.337)
  profile.quadraticCurveTo(-0.552, 0.342, -0.552, 0.428)
  profile.lineTo(-0.55, 0.564)
  profile.quadraticCurveTo(-0.543, 0.646, -0.481, 0.651)
  profile.lineTo(0.385, 0.642)
  profile.quadraticCurveTo(0.428, 0.64, 0.434, 0.582)
  profile.lineTo(0.409, -0.192)
  profile.quadraticCurveTo(0.406, -0.25, 0.363, -0.25)
  profile.lineTo(0.179, -0.25)
  profile.quadraticCurveTo(0.14, -0.25, 0.14, -0.21)
  profile.lineTo(0.141, 0.018)
  profile.lineTo(-0.164, 0.039)
  profile.lineTo(-0.165, 0.333)
  profile.lineTo(-0.455, 0.337)
  const g = new T.ExtrudeGeometry(profile, {
    depth: d,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 4,
    curveSegments: 5,
  })
  g.translate(0, 0, -d / 2)
  g.rotateY(Math.PI * 0.5)
  const a = g.getAttribute('position')
  for (let i = 0; i < a.count; i++) {
    let x = a.getX(i),
      y = a.getY(i),
      z = a.getZ(i),
      u = x / (d / 2 + b)
    let top = Math.max(0, Math.min(1, (y - 0.28) / 0.38)),
      fringe = Math.max(0, Math.min(1, (z - 0.22) / 0.31))
    a.setY(i, y - (1 - top) * fringe * (0.006 + 0.038 * Math.abs(u)) - 0.008 * u * top)
    a.setZ(i, z - 0.021 * fringe * Math.abs(u))
  }
  g.computeVertexNormals()
  g.userData.local = true
  const m = surface(c.hair, 0.028, 0, 0.894),
    q = mesh(h, g, m)
  const style = c.cut ?? (c.style === 'hoodie' ? 'wave' : 'flat')
  if (style === 'crop' || style === 'cap' || style === 'band') {
    q.scale.y = style === 'cap' ? 0.63 : 0.738
    q.scale.z = style === 'cap' ? 0.79 : 0.91
    q.position.y = 0.059
  }
  if (style === 'wave' || style === 'swept' || style === 'messy') {
    let s = style === 'swept' ? -1 : 1
    for (let [x, y, z, w, r] of [
      [-0.31, 0.46, 0.413, 0.29, -0.29],
      [-0.125, 0.47, 0.426, 0.284, -0.4],
      [0.098, 0.479, 0.449, 0.277, -0.31],
      [0.347, 0.477, 0.386, 0.274, 0.32],
    ]) {
      box(h, x * s, y, z, w, 0.414, 0.341, m, 0.072, 2).rotation.z = s * r
    }
    box(h, 0.104 * s, 0.67, 0.207, 0.449, 0.134, 0.354, m, 0.051, 2).rotation.z = 0.247 * s
    if (style === 'messy')
      box(h, -0.241, 0.653, 0.075, 0.301, 0.213, 0.268, m, 0.043).rotation.z = -0.536
  }
  if (style === 'cap') {
    let k = c.trim
    lathe(
      h,
      [
        [0.364, 0.559, 0.567],
        [0.442, 0.567, 0.572],
        [0.537, 0.519, 0.52],
        [0.666, 0.438, 0.471],
        [0.741, 0.274, 0.35],
        [0.756, 0.107, 0.13],
      ],
      k,
      16,
      0.479,
    )
    box(h, 0, 0.392, -0.482, 1.052, 0.075, 0.607, k, 0.036, 2)
    cylinder(h, 0, 0.768, 0, 0.068, 0.068, 0.049, k)
    box(h, 0, 0.453, 0.56, 0.384, 0.061, 0.027, tint(k, 0.672))
  }
  if (style === 'band') {
    lathe(
      h,
      [
        [0.248, 0.531, 0.558],
        [0.261, 0.551, 0.566],
        [0.401, 0.547, 0.558],
        [0.409, 0.538, 0.55],
      ],
      c.trim,
      16,
      0.444,
    )
    for (let i of [-1, 1])
      box(h, 0.477, 0.258 + i * 0.088, -0.517, 0.434, 0.096, 0.119, c.trim, 0.025).rotation.z =
        i * 0.369
  }
  if (style === 'high') {
    q.scale.y = 1.108
    q.rotation.z = 0.067
    for (let a of [-1, 1])
      box(h, a * 0.265, 0.49, 0.432, 0.494, 0.463, 0.377, m, 0.086, 2).rotation.z = a * 0.155
  }
  if (style === 'round') {
    q.scale.y = 0.878
    for (let i = 0; i < 10; i++)
      oval(
        h,
        0.382 * Math.sin(0.628 * i),
        0.476,
        0.415 * Math.cos(0.628 * i),
        0.221,
        0.238,
        0.204,
        m,
        9,
      )
    oval(h, 0, 0.59, 0, 0.415, 0.203, 0.458, m)
  }
}
function head(p, c) {
  const h = group(p, 0, c.mustache ? 2.68 : 2.706, 0),
    adult = !!c.mustache
  const jacket = c.style === 'hoodie'
  h.scale.set(
    adult ? 1.13 : jacket ? 1.133 : 1.048,
    adult ? 1.017 : jacket ? 1.072 : 1.045,
    adult ? 1.027 : jacket ? 1.074 : 1.006,
  )
  // Keep each actor's animated complexion private. The render targets stay shared.
  const faceMat = surface(c.skin, 1.08, 0, 0.08)
  const skin = new T.ShaderMaterial({
    vertexShader: faceMat.vertexShader,
    fragmentShader: faceMat.fragmentShader,
    uniforms: { ...faceMat.uniforms, base: { value: faceMat.uniforms.base.value.clone() } },
  })
  // Profiles follow the brow, the cheekbone, a cut bevel around the chin and the base of the jaw.
  const levels = [
    [-0.532, 0.236, 0.195, 0.178, 0.056],
    [-0.522, 0.302, 0.273, 0.212, 0.049],
    [-0.478, 0.36, 0.329, 0.239, 0.033],
    [-0.452, 0.383, 0.364, 0.247, 0.022],
    [-0.394, 0.42, 0.404, 0.267, 0.015],
    [-0.323, 0.433, 0.424, 0.274, 0.006],
    [-0.232, 0.448, 0.43, 0.282, 0],
    [-0.096, 0.452, 0.43, 0.279, 0],
    [0.119, 0.45, 0.423, 0.279, 0.007],
    [0.31, 0.431, 0.414, 0.271, 0.011],
    [0.414, 0.436, 0.404, 0.269, 0],
    [0.451, 0.338, 0.31, 0.186, 0],
  ]
  const faceRows = levels.map(([y, w, d, a, z]) => {
    let half = [
      [0, y, d + z],
      [a * 0.84, y, d + z],
      [a, y, d + z],
      [a + (w - a) * 0.46, y, d * 0.924 + z],
      [w * 0.96, y, d * 0.707 + z],
      [w, y, d * 0.503 + z],
      [w, y, 0 + z],
      [w * 0.97, y, -d * 0.6 + z],
      [w * 0.748, y, -d * 0.94 + z],
      [w * 0.55, y, -d + z],
      [0, y, -d + z],
    ]
    return half.concat(
      half
        .slice(1, -1)
        .reverse()
        .map(([x, y, z]) => [-x, y, z]),
    )
  })
  let face = solid(h, faceRows, skin)
  // Actual continuous edge along the lower face bevel.
  let jline = [
    faceRows[3][0],
    faceRows[3][1],
    faceRows[3][2],
    [0.286, -0.423, 0.387],
    faceRows[4][3],
    faceRows[5][4],
    faceRows[6][5],
    [0.453, -0.183, 0.14],
    [0.456, -0.161, 0.115],
  ].map(([x, y, z]) => [x * 1.007, y - 0.001, z * 1.007])
  let edge = adult ? '#995938' : '#814f30'
  seam(
    h,
    jline
      .slice(1)
      .reverse()
      .map(([x, y, z]) => [-x, y, z])
      .concat(jline),
    edge,
    0.0027,
  )
  for (let a of both) {
    let u = group(h, a * 0.452, -0.096, 0.027)
    // Flattened pinna and earlobe with raised rim.
    lathe(
      u,
      [
        [-0.183, 0.016, 0.016],
        [-0.167, 0.049, 0.078],
        [-0.12, 0.069, 0.114],
        [-0.065, 0.079, 0.127],
        [0.064, 0.079, 0.128],
        [0.132, 0.064, 0.128],
        [0.166, 0.042, 0.08],
        [0.169, 0.012, 0.026],
      ],
      skin,
      12,
      0.82,
    )
    seam(
      u,
      [
        [a * 0.039, 0.121, 0.115],
        [a * 0.049, -0.037, 0.113],
        [a * 0.044, -0.095, 0.108],
        [a * 0.039, -0.151, 0.077],
        [a * 0.031, -0.174, 0.012],
        [a * 0.04, -0.157, -0.062],
        [a * 0.046, -0.106, -0.096],
      ],
      edge,
      0.0026,
    )
    oval(
      u,
      a * 0.074,
      -0.022,
      0.015,
      0.011,
      0.078,
      0.022,
      surface(adult ? '#b16b43' : '#895530', 0.13),
      12,
    )
  }
  profileHair(h, c)
  if (c.glasses) {
    const mat = surface('#38323b', 0.05, 0, 0.789)
    let g = group(h, 0, -0.085, 0.506)
    for (let a of both) {
      ring(g, a * 0.145, 0, 0, 0.128, 0.0175, mat).scale.y = 1.081
      seam(
        g,
        [
          [a * 0.256, 0.002, 0],
          [a * 0.318, 0.0, -0.039],
          [a * 0.412, 0.002, -0.142],
          [a * 0.468, 0.002, -0.246],
          [a * 0.478, -0.002, -0.366],
          [a * 0.478, -0.012, -0.392],
        ],
        mat,
        0.0135,
      )
    }
    rod(g, V(-0.022, 0.006, 0), V(0.022, 0.006, 0), 0.014, mat)
  }
  // Decals follow the existing vertex normals. UVs are in local eye space.
  const panel = facePanel(h, c, 0.434, 0.78, -0.068)
  let sweat = group(h)
  for (let [a, x, y, z] of [
    [1, 0.33, 0.061, 0.371],
    [-1, 0.347, -0.036, 0.354],
  ]) {
    const k = group(sweat, a * x, y, z)
    oval(k, 0, -0.015, 0.022, 0.021, 0.051, 0.024, surface('#ffdfac', 0.35, 0.06), 9)
    oval(k, 0.001, 0.004, 0.045, 0.007, 0.014, 0.005, '#fffce0')
  }
  const orig = skin.uniforms.base.value.clone()
  return {
    h,
    panel,
    fx: (v, t) => {
      sweat.visible = !!v.sweat
      sweat.position.y = -0.045 * (1 + Math.sin(t * 7.3))
      skin.uniforms.base.value
        .copy(orig)
        .lerp(new T.Color('#efcd99').convertLinearToSRGB(), v.pale || 0)
    },
  }
}

function trunk(parent, c, pelvis) {
  const p = group(parent)
  if (c.mustache) {
    p.scale.set(1.157, 1.096, 1.074)
    p.position.y = -0.197
  }
  if (!c.mustache) {
    p.scale.y = 1.038
    p.position.y = -0.08
  }
  const adult = c.mustache,
    cl = surface(c.top, 1.29),
    edge = tint(c.top, 0.74)
  const bright = adult ? '#9cabb2' : tint(c.top, 1.23),
    shade = adult ? '#687c8c' : tint(c.top, 0.926)
  lathe(
    p,
    [
      [2.06, 0.126, 0.116],
      [2.226, 0.131, 0.122],
      [2.27, 0.163, 0.155],
    ],
    c.skin,
  )
  const form = [
    [0.965, 0.439, 0.314],
    [0.984, 0.481, 0.355],
    [1.034, 0.518, 0.37],
    [1.08, 0.517, 0.374],
    [1.087, 0.506, 0.364],
    [1.101, 0.544, 0.387],
    [1.193, 0.57, 0.427],
    [1.282, 0.577, 0.441],
    [1.392, 0.561, 0.434],
    [1.552, 0.53, 0.404],
    [1.573, 0.507, 0.385],
    [1.595, 0.531, 0.399],
    [1.762, 0.514, 0.367],
    [1.89, 0.485, 0.338],
    [1.977, 0.45, 0.316],
    [2.04, 0.396, 0.274],
    [2.098, 0.296, 0.213],
    [2.124, 0.178, 0.146],
    [2.12, 0.116, 0.102],
  ]
  let N = 24,
    pow = 0.9,
    front = circle
  function map([y, w, d]) {
    return circle(y, w, d, 0.014, pow, N)
  }
  if (adult) {
    for (let row of form) {
      if (row[0] > 1.53 && row[0] < 1.61) {
        row[1] = 0.54
        row[2] = 0.409
      }
    }
  }
  solid(p, form.map(map), cl)
  for (let i of [4, 6, 10]) if (!adult || i === 4) seam(p, map(form[i]), edge, 0.00275, true)
  // Draped yoke folded from the shoulders toward the chest, continuous across the centre.
  const surf = ([x, y], delta = 0.004) => {
    let j = form.findIndex((a) => a[0] > y)
    if (j < 1) j = form.length - 2
    let [y0, w0, d0] = form[j - 1],
      [y1, w1, d1] = form[j],
      t = (y - y0) / (y1 - y0)
    let w = mix(w0, w1, t),
      d = mix(d0, d1, t)
    return [
      x,
      y,
      0.014 + delta + d * Math.pow(Math.max(0, 1 - (Math.abs(x) / w) ** (2 / pow)), pow * 0.5),
    ]
  }
  function path(A, h) {
    let P = []
    for (let j = 1; j < A.length; j++) {
      let [x, y] = A[j - 1],
        [x1, y1] = A[j]
      for (let k = 0; k < 4; k++) P.push(surf([mix(x, x1, k / 4), mix(y, y1, k / 4)], h))
    }
    return P.concat([surf(A[A.length - 1], h)])
  }
  function ribbon(a, b, h, k, thick = 0.0026) {
    const P = path(a, h),
      Q = path(b, h + 0.008)
    fold(p, P, Q, k)
    seam(p, P, edge, thick)
  }
  for (let sign of both) {
    let F = (a) => a.map(([x, y]) => [x * sign, y])
    let a = F([
      [0, 1.778],
      [0.128, 1.793],
      [0.222, 1.829],
      [0.299, 1.914],
      [0.366, 2.008],
    ])
    let b = F([
      [0, 1.861],
      [0.112, 1.87],
      [0.194, 1.916],
      [0.268, 1.962],
      [0.335, 2.036],
    ])
    if (adult) {
      const f = F([
        [0.01, 1.836],
        [0.132, 1.842],
        [0.226, 1.881],
        [0.304, 1.935],
        [0.348, 2.0],
      ])
      ribbon(f, b, 0.008, c.top, 0.00205)
      fold(
        p,
        path(f, 0.007),
        path(
          f.map(([x, y]) => [x, y - 0.02]),
          0.003,
        ),
        shade,
      )
    } else {
      ribbon(a, b, 0.013, c.top)
      fold(
        p,
        path(a, 0.011),
        path(
          a.map(([x, y]) => [x, y - 0.037]),
          0.0035,
        ),
        shade,
      )
      seam(p, path(b, 0.022), bright, 0.0046)
      seam(
        p,
        path(
          F([
            [0.295, 1.921],
            [0.319, 1.865],
            [0.386, 1.817],
            [0.465, 1.789],
          ]),
          0.006,
        ),
        edge,
        0.0024,
      )
    }
    if (!adult && c.jersey) {
      let lo = F([
        [0, 1.232],
        [0.164, 1.232],
        [0.241, 1.317],
        [0.17, 1.401],
      ])
      let hi = F([
        [0, 1.301],
        [0.125, 1.301],
        [0.177, 1.361],
        [0.14, 1.397],
      ])
      ribbon(lo, hi, 0.019, tint(c.top, 1.06))
      seam(p, path(hi, 0.028), edge, 0.0025)
      fold(
        p,
        path(
          [
            [sign * 0.241, 1.317],
            [sign * 0.17, 1.401],
          ],
          0.021,
        ),
        path(
          [
            [sign * 0.235, 1.321],
            [sign * 0.164, 1.408],
          ],
          0.001,
        ),
        shade,
      )
      let lower = F([
        [0, 1.166],
        [0.169, 1.168],
        [0.289, 1.204],
        [0.301, 1.347],
        [0.418, 1.368],
        [0.502, 1.397],
        [0.54, 1.406],
      ])
      let upper = F([
        [0, 1.203],
        [0.157, 1.205],
        [0.259, 1.232],
        [0.276, 1.38],
        [0.414, 1.401],
        [0.5, 1.42],
        [0.54, 1.44],
      ])
      ribbon(lower, upper, 0.009, tint(c.top, 1.057))
      seam(p, path(upper, 0.017), edge, 0.0022)
    } else if (adult) {
      let lo = F([
          [0.009, 2.006],
          [0.084, 1.922],
          [0.296, 1.996],
        ]),
        hi = F([
          [0.009, 2.024],
          [0.098, 2.091],
          [0.223, 2.103],
        ])
      ribbon(lo, hi, 0.035, '#8b9ca7')
      seam(p, path([lo[2], hi[2]], 0.038), edge)
    }
  }
  if (!adult) {
    if (c.stripe)
      for (let y of [1.39, 1.484]) {
        let points = Array.from({ length: 21 }, (_, i) => [-0.48 + 0.048 * i, y])
        fold(
          p,
          path(points, 0.008),
          path(
            points.map(([x, y]) => [x, y + 0.048]),
            0.008,
          ),
          c.trim,
        )
      }
    if (c.jacket) {
      for (let a of [-1, 1]) {
        const t = path(
          [
            [0.017 * a, 1.103],
            [0.016 * a, 1.316],
            [0.016 * a, 1.553],
            [0.016 * a, 1.765],
          ],
          0.015,
        )
        seam(p, t, c.trim, 0.013)
        seam(
          p,
          path(
            [
              [0.134 * a, 1.82],
              [0.14 * a, 1.579],
            ],
            0.038,
          ),
          milk,
          0.012,
        )
        seam(
          p,
          path(
            [
              [0.393 * a, 1.37],
              [0.239 * a, 1.205],
            ],
            0.012,
          ),
          shade,
          0.014,
        )
      }
    }
    lathe(
      pelvis,
      [
        [0.721, 0.311, 0.279],
        [0.745, 0.431, 0.349],
        [0.775, 0.481, 0.375],
        [0.873, 0.515, 0.387],
        [0.947, 0.512, 0.379],
        [1.03, 0.441, 0.325],
      ],
      c.bottom,
      20,
      0.87,
    )
    lathe(
      pelvis,
      [
        [0.779, 0.49, 0.381],
        [0.813, 0.504, 0.389],
        [0.818, 0.505, 0.39],
      ],
      '#ece2dc',
      20,
      0.87,
    )
    // The number is laid across the curved back of the jersey.
    let number = canvas(160, 256, (ctx) => {
      ctx.fillStyle = c.trim || c.bottom
      ctx.font = '222px Impact'
      ctx.fillText(c.num || '', 20, 218)
    })
    let m = surface(number, 0.19, 0, 0.76)
    m.transparent = true
    m.depthWrite = false
    let g = new T.PlaneGeometry(0.247, 0.37, 8, 16),
      pos = g.getAttribute('position')
    for (let i = 0; i < pos.count; i++) {
      let [x, y, z] = surf([pos.getX(i), pos.getY(i) + 1.567], 0.006)
      pos.setXYZ(i, x, y, z - 0.028)
    }
    g.computeVertexNormals()
    g.userData.local = true
    let print = mesh(p, g, m)
    print.layers.set(1)
    print.rotation.y = Math.PI
  } else {
    lathe(
      p,
      [
        [0.79, 0.32, 0.29],
        [0.917, 0.46, 0.337],
        [1.04, 0.463, 0.329],
      ],
      c.bottom,
      16,
      0.84,
    )
    const P = [
      [0.064, 1.688],
      [0.064, 1.48],
      [0.165, 1.46],
      [0.268, 1.48],
      [0.268, 1.688],
      [0.064, 1.688],
    ]
    fold(
      p,
      path(
        [
          [0.064, 1.48],
          [0.165, 1.46],
          [0.268, 1.48],
        ],
        0.015,
      ),
      path(
        [
          [0.064, 1.688],
          [0.165, 1.688],
          [0.268, 1.688],
        ],
        0.015,
      ),
      c.top,
    )
    seam(p, path(P, 0.018), edge, 0.0027)
    fold(
      p,
      path(
        [
          [0.102, 1.684],
          [0.175, 1.684],
          [0.245, 1.684],
        ],
        0.019,
      ),
      path(
        [
          [0.11, 1.752],
          [0.177, 1.752],
          [0.25, 1.752],
        ],
        0.019,
      ),
      '#ffe7c3',
    )
    for (let j = 0; j < 2; j++)
      oval(p, ...surf([-0.019, 1.553 - j * 0.149], 0.007), 0.009, 0.009, 0.004, '#bdc2bd')
  }
}

function link(p, R, k, e = 0.96, n = 12) {
  let obj = lathe(p, R, k, n, e, 0.5)
  return (a, b) => {
    obj.position.copy(a)
    const v = b.clone().sub(a)
    obj.scale.y = v.length()
    obj.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize())
  }
}
function arm(body, c, a) {
  const long = !['tee', 'shirt'].includes(c.style)
  const adult = c.mustache,
    edge = adult ? '#995934' : '#81502f',
    line = tint(c.top, 0.694)
  let sleeve = group(body),
    base = surface(c.sleeves || c.top, 1.223)
  lathe(
    sleeve,
    [
      [-0.372, 0.018],
      [-0.319, 0.083],
      [-0.182, 0.123],
      [-0.058, 0.15],
      [0.27, 0.155],
      [0.55, 0.153],
      [0.693, 0.152],
      [0.705, 0.139],
    ],
    base,
    12,
    0.934,
    0.5,
  )
  if (c.band)
    lathe(
      sleeve,
      [
        [0.461, 0.16],
        [0.632, 0.159],
      ],
      c.trim,
      12,
      0.93,
      0.5,
    )
  if (adult)
    lathe(
      sleeve,
      [
        [0.49, 0.154],
        [0.68, 0.157],
        [0.705, 0.145],
      ],
      '#6d8090',
      12,
      0.93,
      0.5,
    )
  seam(sleeve, circle(0.693, 0.151, 0.151, 0, 0.934, 12, 0.5), line, 0.0024, true)
  // Five loops around the elbow move with the bisector to preserve the continuous silhouette.
  const n = 12,
    ez = [0, 0, 0, 0, 0, 0, 0, 0]
  let bare = solid(
    body,
    ez.map((_, i) => circle(i * 0.01, 0.123, 0.125, 0, 0.94, n, 0.5)),
    surface(long ? c.sleeves || c.top : c.skin, 1.09),
  )
  bare.frustumCulled = false
  const pos = bare.geometry.attributes.position
  let fist = group(body)
  if (adult) {
    fist.scale.setScalar(1.165)
    sleeve.scale.x = sleeve.scale.z = 1.167
  } else {
    fist.scale.setScalar(long ? 1.128 : 1.07)
    if (long) sleeve.scale.x = sleeve.scale.z = 1.097
  }
  let shape = [
    [-0.17, 0.05, 0.045],
    [-0.146, 0.112, 0.113],
    [-0.101, 0.153, 0.137],
    [-0.042, 0.167, 0.153],
    [0.048, 0.163, 0.155],
    [0.117, 0.135, 0.133],
    [0.16, 0.077, 0.082],
    [0.171, 0.045, 0.04],
  ]
  lathe(fist, shape, c.skin, 12, 0.885, 0.5)
  const curve = shape.slice(1, -1).map(([y, w, d]) => [a * 0.018, y, d * 0.982 + 0.001])
  seam(fist, curve, edge, 0.006)
  seam(
    fist,
    curve.map(([x, y, z]) => [x + a * 0.01, y, z - 0.0005]),
    adult ? '#dc915b' : '#b77c4c',
    0.0024,
  )
  return (end, open) => {
    let shoulder = V(a * (adult ? 0.455 : long ? 0.461 : 0.39), 1.946, 0),
      el = bend(shoulder, end, V(a * (open ? 1.71 : 1.26), -1.12, -0.653), adult ? 0.494 : 0.466)
    const U = el.clone().sub(shoulder),
      D = end.clone().sub(el)
    sleeve.position.copy(shoulder)
    sleeve.scale.y = U.length()
    sleeve.quaternion.setFromUnitVectors(V(0, 1, 0), U.clone().normalize())
    const Y = U.clone().normalize(),
      W = D.clone().normalize(),
      X = Y.clone().cross(W)
    if (X.lengthSq() < 1e-6) X.copy(Y).cross(V(0.34, 0, 1))
    X.normalize()
    const rows = [
      [0.37, 0, 0.126, 0],
      [0.667, 0, 0.139, 0],
      [0.743, 0, 0.142, 0],
      [0.934, 0.036, 0.143, 0.27],
      [0.979, 0.09, 0.139, 0.63],
      [1, 0.26, 0.137, 1],
      [1, 0.682, 0.134, 1],
      [1, 0.922, 0.119, 1],
    ]
    for (let j = 0; j < rows.length; j++) {
      let [u, v, r, f] = rows[j]
      r *= adult ? 1.192 : long ? 1.194 : 1.04
      let loc = shoulder.clone().addScaledVector(U, u).addScaledVector(D, v)
      const Z = X.clone().cross(Y.clone().lerp(W, f).normalize())
      for (let i = 0; i < n; i++) {
        let ang = (tau * (i + 0.5)) / n,
          pt = loc
            .clone()
            .addScaledVector(X, r * Math.sin(ang))
            .addScaledVector(Z, r * Math.cos(ang))
        pos.setXYZ(j * n + i, pt.x, pt.y, pt.z)
      }
    }
    pos.needsUpdate = true
    bare.geometry.computeVertexNormals()
    fist.position.copy(end)
    fist.rotation.order = 'YXZ'
    fist.rotation.y =
      -a * (open ? 1.1 : 0.12 + 1.05 * Math.max(0, Math.min(1, (end.z - 0.23) * 2.25)))
    fist.rotation.x = 0.09 + (end.y - 1.45) * 0.497
    fist.rotation.z = a * (open ? 0.263 : 0.074) + 0.23 * W.x
  }
}
function leg(p, c, a) {
  let adult = c.mustache,
    shoe = group(p)
  // Tailored leg opening. The outside panel hangs lower than the inner seam.
  const thigh = group(p)
  const pattern = [
    [0, 0.115],
    [0.18, 0.124],
    [0.48, 0.133],
    [0.76, 0.15],
    [0.92, 0.15],
    [1.036, 0.151],
    [1.046, 0.148],
  ]
  let panels = pattern.map(([y, r]) =>
    circle(y, r, r, 0, 0.841, 14, 0.5).map(([x, u, z]) => {
      let lip = !adult
        ? Math.max(0, Math.min(1, (u - 0.83) * 4)) * (Math.max(0, (x * a) / 0.143) * 0.234 - 0.011)
        : 0
      return [x, u + lip, z]
    }),
  )
  solid(thigh, panels, c.bottom)
  if (!adult) {
    seam(thigh, panels.at(-2), '#162e6f', 0.0024, true)
    for (let k of [a > 0 ? 1 : 12])
      seam(
        thigh,
        panels.slice(3).map((row) => row[k]),
        '#6072b8',
        0.0029,
      )
  }
  let hip = (a, b) => {
    let d = b.clone().sub(a)
    thigh.position.copy(a)
    thigh.scale.y = d.length()
    thigh.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
  }
  let shin = link(
    p,
    [
      [-0.235, 0.043],
      [-0.126, 0.101],
      [-0.07, 0.114],
      [0.083, 0.126],
      [0.41, 0.133],
      [0.764, 0.127],
      [1.136, 0.123],
    ],
    adult || c.long ? c.bottom : c.skin,
    0.858,
  )
  const shoeProfile = [
    [0.021, 0.159, 0.222, 0.064],
    [0.049, 0.181, 0.249, 0.065],
    [0.115, 0.183, 0.239, 0.066],
    [0.178, 0.178, 0.229, 0.063],
    [0.221, 0.17, 0.206, 0.054],
    [0.283, 0.148, 0.16, 0.017],
    [0.309, 0.121, 0.129, -0.005],
    [0.313, 0.097, 0.115, -0.005],
  ]
  lathe(shoe, shoeProfile, c.shoe, 16, 0.709, 0.5)
  lathe(
    shoe,
    [
      [0.003, 0.151, 0.213, 0.064],
      [0.011, 0.177, 0.242, 0.065],
      [0.025, 0.188, 0.253, 0.065],
      [0.043, 0.184, 0.25, 0.065],
    ],
    '#f5e9d1',
    16,
    0.721,
    0.5,
  )
  if (!adult) {
    for (let b of both) {
      seam(
        shoe,
        [
          [b * 0.18, 0.057, 0.096],
          [b * 0.178, 0.16, 0.095],
          [b * 0.161, 0.219, 0.106],
          [b * 0.113, 0.263, 0.137],
          [b * 0.065, 0.27, 0.184],
        ],
        tint(c.shoe, 0.75),
        0.0031,
      )
    }
    fold(
      shoe,
      [
        [-0.052, 0.25, 0.221],
        [0.052, 0.25, 0.221],
      ],
      [
        [-0.067, 0.299, 0.135],
        [0.067, 0.299, 0.135],
      ],
      tint(c.shoe, 1.225),
    )
  }
  if (!adult) {
    for (let side of both)
      seam(
        shoe,
        [
          [side * 0.115, 0.06, 0.286],
          [side * 0.128, 0.15, 0.254],
          [side * 0.117, 0.209, 0.211],
          [side * 0.088, 0.255, 0.18],
        ],
        tint(c.shoe, 0.761),
        0.00325,
      )
    seam(
      shoe,
      [
        [0, 0.198, 0.28],
        [0, 0.24, 0.228],
        [0, 0.267, 0.191],
        [0, 0.289, 0.16],
      ],
      tint(c.shoe, 0.79),
      0.0027,
    )
  }
  let shadow = mark(p, 0, 0, 0.743, 0.861, 0.68)
  shadow.visible = !c.stunt
  return (rise, foot, turn, roll, dx, lean) => {
    shoe.rotation.order = 'YXZ'
    shoe.rotation.set(roll, turn, 0)
    shoe.position.copy(foot)
    shadow.position.x = foot.x
    shadow.position.z = foot.z + 0.045
    shadow.scale.setScalar(Math.max(0, 1 - foot.y))
    let ankle = foot.clone().add(V(0, 0.219, 0)),
      start = V(0.222 * a + dx, (adult ? 1.006 : 0.933) + rise, -0.162 * lean),
      k = bend(start, ankle, V(0.12 * a, 0, 1), adult ? 0.42 : 0.391)
    k.y = Math.min(k.y, 0.696 + rise)
    hip(start, k)
    shin(k, ankle)
  }
}

function bend(a, b, pole, length) {
  let n = b.clone().sub(a),
    len = n.length()
  n.normalize()
  let v = pole.addScaledVector(n, -n.dot(pole)).normalize()
  return a
    .clone()
    .lerp(b, 0.5)
    .addScaledVector(v, Math.sqrt(Math.max(0, length ** 2 - (len * len) / 4) + 0.00081))
}
export function puppet(parent, s) {
  let cfg = { trim: '#f6e7cf', ...presets[s.type || 'jaket'], ...s }
  if (!['tee', 'shirt'].includes(cfg.style)) return oldRig(parent, s, { head, arm })
  let base = group(parent),
    p = group(base),
    torso = group(p),
    body = group(torso, 0, -1.12, 0),
    { h, panel, fx } = head(body, cfg)
  const pelvis = group(p)
  trunk(body, cfg, pelvis)
  let shade = mark(base, 0, 0.02, 2.01, 1.48, 0.49)
  let prone = mark(base, 0, 1.86, 2.21, 4.47, 0.645)
  let under = mark(base, 0, 2.663, 1.773, 1.808, 0.66)
  if (cfg.build) p.scale.x = cfg.build
  let hands = [],
    legs = []
  for (let a of both) {
    hands.push(arm(body, cfg, a))
    legs.push(leg(p, cfg, a))
  }
  const payload = group(body)
  base.scale.setScalar(cfg.scale ?? 1)
  function pose(time, v) {
    let {
      x = 0,
      y = 0,
      z = 0,
      yaw = 0,
      steps = 0,
      stepSize = 0.46,
      action = 'idle',
      mood = 'netral',
      nod = 0,
      look = 0,
      tilt = 0,
      gaze = 0,
      mouth = '',
      lean = 0,
    } = v
    base.position.set(x, y, z)
    base.rotation.y = yaw * rad
    p.position.y = v.lift || 0
    p.rotation.x = (v.pitch || 0) * rad
    fx(v, time)
    let pr = Math.min(1, (v.pitch || 0) / 90)
    shade.scale.setScalar((1 - pr) * (1 + 0.773 * (v.lift || 0)))
    prone.scale.setScalar(pr)
    under.scale.setScalar(pr)
    let phase = (cfg.seed || 0) + time * 2.36,
      move = steps > 0,
      active = Math.sin(Math.PI * steps) ** 2
    const gait = v.gait
    let dip =
      0.012 * Math.sin(phase) +
      (gait ? gait.y : -0.025 * active) -
      (action === 'duduk' ? 0.22 : 0) +
      (v.bob || 0)
    torso.position.x = (v.sway || 0) + (gait?.x || 0)
    pelvis.position.set(torso.position.x, dip, 0)
    torso.position.y = 1.12 + dip
    torso.rotation.set(
      (lean + (gait?.pitch || 0)) * rad,
      (v.twist || 0) * rad + (gait?.twist || 0),
      0.022 * Math.sin(steps * Math.PI) + (v.roll || 0) * rad + (gait?.roll || 0),
    )
    h.rotation.set(
      (nod + 0.63 * Math.sin(phase) - (gait?.pitch || 0) * 0.58) * rad,
      look * rad - 0.57 * (gait?.twist || 0),
      tilt * rad - (gait?.roll || 0) * 0.6,
    )
    let blink = v.blink ?? (time + (cfg.seed || 0) + 0.68) % 3.58 < 0.125
    panel(mood, mouth, blink, gaze, v.lid || 0, v.mouthSize || 1, v.brow || 0)
    const carry = v.carry || [0, 1.586, 0.67]
    payload.position.set(...carry)
    for (let i = 0; i < 2; i++) {
      let a = 2 * i - 1
      let n = v.walk?.[2] || 0,
        index = Math.floor(steps + 0.5)
      let q = (steps - Math.max(0, index - 0.5)) * (index === 0 || index === n ? 2 : 1)
      let lifting = n > 0 && i === index % 2
      // Stationary foot is fixed in world coordinates. Half-strides start & end in neutral.
      let ground = lifting
        ? mix(Math.max(0, index - 1), Math.min(n, index + 1), q * q * (3 - 2 * q))
        : index
      let foot = V(
        0.344 * a,
        lifting ? Math.sin(Math.PI * q) * 0.15 : 0,
        move ? stepSize * (ground - steps) : 0,
      )
      if (gait) foot.copy(gait.foot[i])
      if (action === 'duduk') foot.z += 0.511
      if (v.toe) foot.z += v.toe
      if (action === 'naik') foot.set(0.411 * a, 0.207, 0.303)
      legs[i](
        dip,
        foot,
        gait ? gait.turn[i] : a * 0.076,
        gait ? gait.bend[i] : 0,
        torso.position.x,
        torso.rotation.x,
      )
      let phi = Math.sin(phase * 0.92 + a * 0.32)
      let end = [
        a * 0.681,
        1.335 + 0.015 * phi,
        0.245 + (move ? 0.234 * a * Math.sin(steps * Math.PI) : 0),
      ]
      if (action === 'rapat') end = [a * 0.171, 1.367 + 0.024 * phi, 0.548]
      if (action === 'angkat' && i === 1) end = [0.78, 2.36 + 0.063 * phi, 0.54]
      if (action === 'jelas' && i === 0) end = [-0.41, 1.802 + 0.079 * phi, 0.702]
      if (action === 'pikir' && i === 0) end = [-0.126, 2.191, 0.58]
      if (action === 'naik') end = [a * 0.49, 1.514, 0.808]
      if (action === 'duduk') end = [a * 0.39, 1.633 + 0.024 * phi, 0.648]
      if (cfg.prop && !v.offer) end = [carry[0] + a * 0.368, carry[1] - 0.087, carry[2] + 0.076]
      let hand = i ? v.right : v.left
      const worldHand = v.handWorld?.[i]
      if (worldHand) {
        p.updateWorldMatrix(true, true)
        hand = body.worldToLocal(V(...worldHand)).toArray()
      }
      if (gait && !hand) hand = gait.arm[i]
      hands[i](V(...(hand || end)), !!cfg.prop || !!v.grip)
    }
  }
  return { p: base, pose, payload, cfg }
}
