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
      ctx.translate(256 + 96 * a, 223)
      ctx.scale(a, 1)
      const dx = gaze * a * 17
      let blush = ctx.createRadialGradient(33, 76, 4, 33, 76, 65)
      blush.addColorStop(0, '#ff674978')
      blush.addColorStop(1, '#ff585300')
      dot(30, 72, 62, 23, blush)
      let q = angry ? -22 : sad ? 21 : doubt ? 17 * a : 0,
        y = low ? -95 : alarm ? -123 : -104
      y += brow
      line(-32, y - q, -4, y - 17, 34, y + q, cfg.old ? 11 : 8, cfg.old ? milk : ink)
      if (blink || mood === 'tutup') line(-27, 3, 0, 17, 27, 4, 8)
      else {
        ctx.save()
        ctx.translate(dx, 1)
        ctx.scale(1, 1 - lid * 0.93)
        if (low || (doubt && a < 0)) {
          ctx.beginPath()
          ctx.rect(-44, -14, 88, 80)
          ctx.clip()
        }
        dot(0, 0, alarm ? 33 : 29, alarm ? 54 : 47, ink)
        dot(0, 21, 19, 17, '#70404050')
        dot(-9 * a, -14, 9.5, 12, '#fffdf1')
        dot(10 * a, 20, 4.8, 5.1, '#fff7dc')
        ctx.restore()
        if (low || (doubt && a < 0)) line(-36, -14, 0, -18, 37, -15, 7)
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
      ctx.translate(0, 12)
      ctx.fillStyle = ink
      ctx.beginPath()
      ctx.moveTo(186, 308)
      ctx.quadraticCurveTo(205, 265, 256, 284)
      ctx.quadraticCurveTo(307, 265, 326, 308)
      ctx.quadraticCurveTo(272, 306, 256, 299)
      ctx.lineTo(186, 308)
      ctx.fill()
      ctx.restore()
    }
    let y = cfg.mustache ? 343 : 337
    ctx.save()
    ctx.translate(0, y)
    ctx.scale(1, mouthSize)
    ctx.translate(0, -y)
    if (mouth === 'o' || (!mouth && alarm)) {
      dot(256, y, 20, 24, '#53252d')
      dot(256, y + 14, 14, 7, '#ed8567')
    } else if (mouth === 'a' || mouth === 'i' || (!mouth && mood === 'senyum')) {
      let h = mouth === 'a' ? 48 : mouth === 'i' ? 23 : 38,
        w = mouth === 'a' ? 37 : mouth === 'i' ? 32 : 48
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
    } else
      line(
        236,
        y,
        256,
        sad || angry || doubt ? y - 13 : low || mood === 'diam' ? y : y + 12,
        277,
        y - 2,
        8,
      )
    ctx.restore()
    map.needsUpdate = true
  }
}
// Sculpted horizontal loops. The front face stays flat for the animated eyes.
function loft(p, levels, color, round = false) {
  let geo = new T.BufferGeometry(),
    arr = [],
    uv = [],
    tri = [],
    n = round ? 32 : 8
  for (let [l, [y, w, d, k = 0, z0 = 0]] of levels.entries()) {
    let coords = [
      [-w + k, d],
      [w - k, d],
      [w, d - k],
      [w, -d + k],
      [w - k, -d],
      [-w + k, -d],
      [-w, -d + k],
      [-w, d - k],
    ]
    for (let i = 0; i < n; i++) {
      const a = (2 * Math.PI * i) / n,
        [x, z] = round ? [w * Math.sin(a), d * Math.cos(a)] : coords[i]
      arr.push(x, y, z + z0)
      uv.push(i / n, l / (levels.length - 1))
      const j = n * l + i,
        b = n * l + ((i + 1) % n)
      if (l) tri.push(j - n, b - n, j, j, b - n, b)
    }
  }
  for (let i = 1; i < n - 1; i++) {
    let a = (levels.length - 1) * n
    tri.push(0, i + 1, i, a, a + i, a + i + 1)
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(arr, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(tri)
  if (!round) geo = geo.toNonIndexed()
  geo.computeVertexNormals()
  geo.userData.local = true
  return mesh(p, geo, color)
}
function piping(p, coords, r, color) {
  for (let j = 1; j < coords.length; j++) rod(p, V(...coords[j - 1]), V(...coords[j]), r, color)
}
function summer(p, c) {
  const top = c.top,
    base = surface(top, 1.24),
    hem = '#ebb627',
    thread = '#bb841c'
  loft(
    p,
    [
      [0.936, 0.504, 0.365],
      [0.957, 0.586, 0.427],
      [1.021, 0.638, 0.473],
      [1.096, 0.637, 0.473],
      [1.14, 0.606, 0.457],
      [1.234, 0.646, 0.484],
      [1.356, 0.664, 0.472],
      [1.614, 0.652, 0.443],
      [1.82, 0.598, 0.384],
      [1.983, 0.54, 0.356],
      [2.066, 0.425, 0.284],
      [2.096, 0.267, 0.215],
    ],
    base,
    true,
  )
  for (let [y, w, d] of [
    [1.115, 0.644, 0.479],
    [1.546, 0.657, 0.454],
    [1.03, 0.639, 0.477],
  ]) {
    const b = ring(p, 0, y, 0, w, 0.007, surface(y === 1.03 ? '#ffe7a3' : thread, 0.57, 0, 0.58))
    b.rotation.x = 1.571
    b.scale.y = d / w
  }
  for (let a of [-1, 1]) {
    let seam = (path, k, r) =>
      piping(
        p,
        path.map(([x, y, z]) => [a * x, y, z]),
        r,
        surface(k, 0.52, 0, 0.38),
      )
    seam(
      [
        [0, 1.177, 0.48],
        [0.131, 1.202, 0.479],
        [0.234, 1.29, 0.445],
        [0.148, 1.344, 0.465],
      ],
      thread,
      0.009,
    )
    seam(
      [
        [0, 1.213, 0.483],
        [0.111, 1.227, 0.482],
        [0.192, 1.291, 0.463],
        [0.125, 1.325, 0.469],
      ],
      '#f9c534',
      0.027,
    )
    seam(
      [
        [0, 1.275, 0.489],
        [0.081, 1.28, 0.484],
        [0.144, 1.338, 0.466],
      ],
      thread,
      0.007,
    )
    seam(
      [
        [0.235, 1.293, 0.449],
        [0.373, 1.31, 0.401],
        [0.469, 1.32, 0.349],
        [0.547, 1.31, 0.278],
        [0.6, 1.296, 0.204],
      ],
      thread,
      0.007,
    )
    seam(
      [
        [0.229, 1.338, 0.443],
        [0.365, 1.355, 0.399],
        [0.444, 1.373, 0.359],
        [0.53, 1.373, 0.286],
        [0.602, 1.36, 0.205],
      ],
      '#ffcd42',
      0.015,
    )
    seam(
      [
        [0, 1.801, 0.402],
        [0.214, 1.846, 0.36],
        [0.384, 1.966, 0.258],
        [0.419, 2.013, 0.19],
      ],
      thread,
      0.009,
    )
    seam(
      [
        [0, 1.858, 0.386],
        [0.197, 1.885, 0.353],
        [0.346, 1.99, 0.262],
        [0.395, 2.032, 0.198],
      ],
      '#ffc735',
      0.05,
    )
    seam(
      [
        [0, 1.905, 0.393],
        [0.181, 1.934, 0.346],
        [0.325, 2.015, 0.281],
      ],
      '#ffe980',
      0.009,
    )
  }
  const collar = ring(p, 0, 2.093, 0, 0.247, 0.034, hem)
  collar.rotation.x = 1.571
  collar.scale.y = 0.863
  loft(
    p,
    [
      [0.796, 0.422, 0.296],
      [0.87, 0.556, 0.414],
      [0.962, 0.586, 0.429],
      [1.05, 0.564, 0.412],
    ],
    c.bottom,
    true,
  )
  loft(
    p,
    [
      [0.869, 0.562, 0.423],
      [0.912, 0.582, 0.438],
    ],
    '#faeac6',
    true,
  )
}

function head(p, c) {
  const h = group(p, 0, 2.708, 0),
    hood = c.scarf
  let skin = surface(c.skin, 1.08, 0, 0.033),
    panel
  if (hood) {
    const rain = c.style === 'rain'
    loft(
      h,
      [
        [-0.849, rain ? 0.676 : 0.843, 0.61, 0.249, -0.048],
        [-0.813, rain ? 0.679 : 0.838, 0.616, 0.237, -0.043],
        [-0.732, rain ? 0.655 : 0.785, 0.577, 0.222, -0.032],
        [-0.554, 0.629, 0.548, 0.197, -0.036],
        [-0.301, 0.597, 0.54, 0.192, -0.035],
        [0.21, 0.591, 0.536, 0.18, -0.035],
        [0.429, 0.55, 0.506, 0.178, -0.025],
        [0.536, 0.475, 0.433, 0.169, -0.015],
        [0.603, 0.368, 0.343, 0.119, -0.016],
        [0.635, 0.205, 0.209, 0.091, -0.014],
      ],
      hood,
    )
    ring(h, 0, -0.015, 0.49, 0.426, 0.017, hood).scale.y = 0.96
    oval(h, 0, -0.015, 0.466, 0.424, 0.402, 0.1, skin, 36)
    panel = facePanel(h, c, 0.568, 0.843, -0.023)
    if (c.old)
      for (let a of [-1, 1])
        box(h, a * 0.194, 0.376, 0.47, 0.428, 0.111, 0.093, milk, 0.044).rotation.z = -a * 0.2
    if (rain) {
      box(h, 0, 0.378, 0.455, 1.106, 0.073, 0.315, hood, 0.04)
      box(h, 0, -0.441, 0.432, 0.964, 0.139, 0.227, hood, 0.065)
    }
  } else {
    const face = loft(
      h,
      [
        [-0.551, 0.314, 0.29, 0.073],
        [-0.47, 0.424, 0.397, 0.123],
        [-0.348, 0.539, 0.483, 0.107],
        [-0.296, 0.548, 0.495, 0.091],
        [-0.118, 0.556, 0.493, 0.079],
        [0.338, 0.571, 0.491, 0.085],
        [0.468, 0.512, 0.428, 0.094],
      ],
      skin,
    )
    for (let a of [-1, 1]) {
      piping(
        h,
        [
          [a * 0.559, -0.111, 0.078],
          [a * 0.554, -0.225, 0.176],
          [a * 0.548, -0.302, 0.307],
          [a * 0.496, -0.376, 0.422],
          [a * 0.39, -0.431, 0.431],
          [a * 0.201, -0.485, 0.387],
        ],
        0.0023,
        surface('#775136', 0.011, 0, 0.77),
      )
      let ear = group(h, a * 0.544, -0.029, -0.027)
      oval(ear, 0, 0, 0, 0.08, 0.169, 0.119, skin, 10)
      oval(ear, a * 0.062, -0.018, 0.044, 0.023, 0.079, 0.047, '#965b35', 10)
    }
    let hair = surface(c.hair, 0.038, 0, 0.79)
    box(h, 0, 0.352, -0.089, 1.178, 0.485, 0.968, hair, 0.071, 2)
    box(h, 0, 0.106, -0.349, 1.201, 0.827, 0.464, hair, 0.052, 2)
    for (let a of [-1, 1]) box(h, a * 0.548, 0.231, 0.109, 0.111, 0.365, 0.513, hair, 0.036)
    let t = group(h, 0, 0.468, 0.293)
    t.rotation.z = c.style === 'tee' ? 0.018 : 0.025
    box(t, 0, 0.009, 0.011, 1.264, 0.409, 0.586, hair, 0.08, 3)
    if (c.style === 'hoodie') {
      for (let [x, a, b] of [
        [-0.312, -0.22, 0.31],
        [0.032, 0.32, 0.298],
        [0.318, 0.47, 0.276],
      ])
        box(t, x, -0.012, 0.111, b, 0.431, 0.426, hair, 0.062, 2).rotation.z = a
    }
    panel = facePanel(h, c, 0.499, 1.026, -0.054)
  }
  if (c.glasses) {
    let g = group(h, 0, hood ? -0.038 : -0.057, hood ? 0.591 : 0.531)
    for (let a of [-1, 1]) {
      ring(g, a * 0.194, 0, 0, 0.155, 0.02, '#342e37').scale.y = 1.079
      if (!hood)
        piping(
          h,
          [
            [a * 0.347, -0.057, 0.531],
            [a * 0.465, -0.05, 0.512],
            [a * 0.567, -0.038, 0.406],
            [a * 0.581, 0.002, 0.089],
            [a * 0.581, -0.05, 0.02],
          ],
          0.015,
          '#3c3233',
        )
    }
    box(g, 0, 0.008, 0, 0.092, 0.025, 0.028, '#342e37')
  }
  if (c.driver) {
    box(h, 0, 0.704, 0, 1.292, 0.3, 1.157, '#19776a', 0.131, 2)
    box(h, 0, 0.634, 0.471, 1.247, 0.079, 0.608, '#1c645f', 0.036)
    box(h, 0, 0.737, 0.58, 0.313, 0.151, 0.03, '#ffe4a7', 0.013)
  }
  return { h, panel }
}
function trunk(p, c) {
  const cloth = c.top
  if (c.style === 'tee') {
    cylinder(p, 0, 2.154, 0, 0.162, 0.168, 0.242, c.skin)
    summer(p, c)
    return
  }
  cylinder(p, 0, 2.162, 0, 0.191, 0.205, 0.24, c.skin)
  box(p, 0, 1.56, 0, 1.123, 1.133, 0.755, cloth, 0.303, 2)
  oval(p, 0, 1.403, 0.02, 0.609, 0.523, 0.415, cloth)
  let base = ring(p, 0, 1.111, 0, 0.529, 0.066, cloth)
  base.rotation.x = Math.PI / 2
  base.scale.y = 0.788
  if (c.style === 'hoodie' || c.style === 'tee') {
    let fold = ring(p, 0, 1.212, 0, 0.517, 0.035, cloth)
    fold.rotation.x = Math.PI * 0.5
    fold.scale.y = 0.759
    let jacket = c.style === 'hoodie'
    if (jacket) {
      box(p, 0, 1.497, 0.426, 0.158, 0.852, 0.018, c.accent)
      for (let a of [-1, 1]) box(p, a * 0.117, 1.711, 0.43, 0.018, 0.368, 0.018, '#ddceb6')
      let arc = new T.CatmullRomCurve3([
        V(-0.38, 2.073, -0.129),
        V(-0.408, 2.035, 0.209),
        V(-0.344, 1.949, 0.35),
        V(0, 1.887, 0.436),
        V(0.344, 1.949, 0.35),
        V(0.408, 2.035, 0.209),
        V(0.38, 2.073, -0.129),
      ])
      mesh(p, new T.TubeGeometry(arc, 20, 0.098, 9, false), cloth)
      box(p, 0, 1.961, -0.198, 1.041, 0.44, 0.655, cloth, 0.192, 2)
    } else {
      let b = ring(p, 0, 2.1, 0, 0.236, 0.037, cloth)
      b.rotation.x = Math.PI / 2
    }
    for (let a of [-1, 1])
      box(p, 0.268 * a, 1.403, 0.382, 0.27, 0.056, 0.069, cloth, 0.016).rotation.z = a * 0.55
  } else if (c.style === 'shirt') {
    for (let a of [-1, 1])
      box(p, a * 0.14, 2.03, 0.298, 0.27, 0.15, 0.084, cloth, 0.025).rotation.z = 0.42 * a
    box(p, 0, 1.527, 0.412, 0.019, 0.866, 0.023, '#586178')
    for (let i = 0; i < 4; i++)
      oval(p, 0.02, 1.854 - 0.19 * i, 0.425, 0.018, 0.018, 0.013, '#bbc6c8')
    box(p, 0.254, 1.746, 0.375, 0.222, 0.21, 0.049, cloth, 0.03)
    box(p, 0.255, 1.851, 0.398, 0.159, 0.05, 0.02, milk)
  } else if (c.style === 'rain') {
    cylinder(p, 0, 1.12, 0, 0.481, 0.641, 1.355, cloth, 20).scale.z = 0.854
    for (let j = 0; j < 4; j++) oval(p, 0, 1.53 - 0.313 * j, 0.502, 0.034, 0.034, 0.022, milk)
  } else if (c.style === 'dress') {
    let skirt = canvas(512, 256, (ctx) => {
      ctx.fillStyle = c.bottom
      ctx.fillRect(0, 0, 512, 256)
      for (let j = 0; j < 10; j++)
        for (let i = 0; i < 3; i++) {
          ctx.save()
          ctx.translate(24 + 50 * j + (i % 2) * 16, 38 + 86 * i)
          ctx.scale(0.6, 1)
          ctx.rotate(i - j)
          ctx.fillStyle = '#529059'
          ctx.fillRect(-13, 5, 11, 15)
          ctx.fillStyle = c.old ? '#bb3e3a' : '#dda097'
          for (let k = 0; k < 5; k++) {
            ctx.rotate(Math.PI * 0.4)
            ctx.beginPath()
            ctx.ellipse(0, -10, 6, 9, 0, 0, 7)
            ctx.fill()
          }
          ctx.fillStyle = milk
          ctx.fillRect(-4, -4, 8, 8)
          ctx.restore()
        }
    })
    cylinder(p, 0, 0.687, 0, 0.483, 0.61, 0.922, skirt, 20).scale.z = 0.81
  }
}
function joint(p, r, col, sy = 1) {
  const o = group(p)
  cylinder(o, 0, 0, 0, r * 0.965, r, 1, col, 10)
  for (let s of [-0.5, 0.5]) oval(o, 0, s, 0, r, 0.19 * sy, r, col, 10)
  return (a, b) => {
    o.position.copy(a).lerp(b, 0.5)
    let d = b.clone().sub(a)
    o.scale.y = d.length()
    o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize())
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
export function puppet(parent, s, parts) {
  let cfg = { ...presets[s.type || 'jaket'], ...s }
  if (!cfg.style) throw Error('Unknown type ' + s.type)
  let p = group(parent),
    torso = group(p),
    body = group(torso, 0, -1.12, 0),
    { h, panel, fx } =
      parts && cfg.style === 'hoodie' && !cfg.driver ? parts.head(body, cfg) : head(body, cfg)
  trunk(body, cfg)
  if (!cfg.driver) mark(p, 0, 0.02, 2.01, 1.48, 0.49)
  let hands = [],
    legs = []
  for (let a of [-1, 1]) {
    if (parts) hands.push(parts.arm(body, cfg, a))
    else {
      let short = ['tee', 'shirt'].includes(cfg.style),
        sleeve = short ? cfg.skin : cfg.top
      let A = joint(body, 0.162, sleeve),
        B = joint(body, 0.16, sleeve)
      let cuff = group(body)
      cylinder(cuff, 0, 0, 0, 0.192, 0.183, 1, cfg.top, 16)
      cylinder(cuff, 0, 0.472, 0, 0.186, 0.187, 0.046, surface(cfg.top, 0.3, 0, 0.298), 16)
      const socket = oval(body, 0, 0, 0, 0.173, 0.175, 0.174, cfg.top),
        elbow = oval(body, 0, 0, 0, 0.161, 0.162, 0.161, sleeve)
      let fist = group(body)
      box(fist, 0, 0, 0, 0.338, 0.393, 0.333, cfg.skin, 0.112, 1)
      box(fist, -0.115 * a, 0.018, 0.067, 0.159, 0.265, 0.239, cfg.skin, 0.074, 1)
      box(
        fist,
        -0.087 * a,
        -0.006,
        0.157,
        0.013,
        0.242,
        0.012,
        surface('#885038', 0.15, 0, 0.52),
        0.005,
      ).rotation.z = 0.062 * a
      hands.push((end, open) => {
        let shoulder = V(a * 0.473, 1.925, 0),
          el = bend(shoulder, end, V(a * (open ? 1.61 : 1.41), -1.23, -0.545), 0.473)
        socket.position.copy(shoulder)
        elbow.position.copy(el)
        A(shoulder, el)
        B(el, end.clone().lerp(el, 0.24))
        let axis = el.clone().sub(shoulder)
        cuff.position.copy(shoulder).lerp(el, 0.392)
        cuff.scale.y = axis.length() * 0.702
        cuff.quaternion.setFromUnitVectors(V(0, 1, 0), axis.normalize())
        fist.position.copy(end)
        fist.rotation.z = a * (open ? 0.65 : 0.315)
        fist.rotation.x = (end.y - 1.58) * 0.801
      })
    }
    let hip = joint(p, 0.18, cfg.bottom),
      shin = joint(p, 0.144, cfg.style === 'shirt' ? cfg.bottom : cfg.skin),
      shoe = group(p)
    if (cfg.style === 'tee') {
      box(shoe, 0, 0.186, 0.094, 0.453, 0.348, 0.632, cfg.shoe, 0.123, 1)
      box(shoe, 0, 0.267, -0.033, 0.409, 0.269, 0.36, cfg.shoe, 0.092)
      box(shoe, 0, 0.052, 0.083, 0.48, 0.087, 0.68, '#f7e3c2', 0.041)
      box(shoe, 0, 0.32, 0.153, 0.208, 0.062, 0.213, '#f4633e', 0.024)
      for (let s of [-1, 1])
        box(shoe, 0.222 * s, 0.174, 0.064, 0.021, 0.168, 0.036, '#ff9470').rotation.x = -0.221
    } else {
      box(shoe, 0, 0.158, 0.067, 0.39, 0.313, 0.567, cfg.shoe, 0.135, 2)
      box(shoe, 0, 0.058, 0.075, 0.398, 0.086, 0.577, cfg.bare ? cfg.skin : '#e9d4bb', 0.042)
    }
    let shadow = mark(p, 0, 0, 0.826, 1.11, 0.685)
    shadow.visible = !cfg.driver
    legs.push((rise, foot, turn, roll, dx) => {
      shoe.rotation.order = 'YXZ'
      shoe.rotation.set(roll, turn, 0)
      shoe.position.copy(foot)
      shadow.position.x = foot.x
      shadow.position.z = foot.z + 0.045
      shadow.scale.setScalar(1 - foot.y)
      let ankle = foot.clone().add(V(0, 0.217, 0)),
        start = V(0.26 * a + dx, (cfg.style === 'tee' ? 0.968 : 1.111) + rise, 0),
        k = bend(start, ankle, V(0.15 * a, 0, 1), cfg.style === 'tee' ? 0.41 : 0.477)
      if (cfg.style === 'tee') k.y = Math.min(k.y, 0.737 + rise)
      hip(start, k)
      shin(k, ankle)
    })
  }
  const payload = group(body)
  p.scale.setScalar(cfg.scale ?? 1)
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
    p.position.set(x, y, z)
    p.rotation.y = yaw * rad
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
    fx?.(v, time)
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
        0.286 * a,
        lifting ? Math.sin(Math.PI * q) * 0.15 : 0,
        move ? stepSize * (ground - steps) : 0,
      )
      if (gait) foot.copy(gait.foot[i])
      if (action === 'duduk') foot.z += 0.515
      if (action === 'naik') foot.set(0.411 * a, 0.207, 0.303)
      legs[i](dip, foot, gait ? gait.turn[i] : a * 0.076, gait ? gait.bend[i] : 0, torso.position.x)
      let phi = Math.sin(phase * 0.92 + a * 0.32)
      let end = [
        a * 0.698,
        1.347 + 0.021 * phi,
        0.322 + (move ? 0.234 * a * Math.sin(steps * Math.PI) : 0),
      ]
      if (action === 'rapat') end = [a * 0.153, 1.367 + 0.024 * phi, 0.548]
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
  return { p, pose, payload, cfg }
}
