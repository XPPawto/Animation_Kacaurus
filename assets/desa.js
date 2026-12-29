import {
  T,
  pbr,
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
import { district } from './kota.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const ivory = '#f3e8d6',
  sill = '#ece0c8',
  shade = '#61534f',
  wood = '#8c5a40'
function batch(root) {
  root.updateMatrixWorld(true)
  let buckets = new Map(),
    inv = root.matrixWorld.clone().invert()
  root.traverse((a) => {
    if (!a.isMesh || a.userData.lantern || a.layers.mask !== 1 || a.material.transparent) return
    if (!buckets.has(a.material)) buckets.set(a.material, [])
    buckets.get(a.material).push(a)
  })
  for (const [m, items] of buckets) {
    if (items.length < 3) continue
    let buffers = items.map((a) => {
      const g = a.geometry.index ? a.geometry.toNonIndexed() : a.geometry.clone()
      for (const attr of Object.keys(g.attributes))
        if (!['uv', 'position', 'normal'].includes(attr)) g.deleteAttribute(attr)
      g.applyMatrix4(inv.clone().multiply(a.matrixWorld))
      a.removeFromParent()
      return g
    })
    const geo = mergeGeometries(buffers)
    geo.userData.local = true
    mesh(root, geo, m)
    for (const b of buffers) b.dispose()
  }
}
function map(w, h, u, v, draw) {
  const t = canvas(w, h, draw)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.repeat.set(u, v)
  return t
}
function ground(w, r, wet) {
  const t = map(768, 1536, 1, 3, (g, b, h) => {
    g.fillStyle = '#918781'
    g.fillRect(0, 0, b, h)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 6; j++) {
        const x = i * 256,
          y = j * 256
        g.fillStyle = ['#998f88', '#948881', '#978b84', '#928780'][Math.floor(r() * 4)]
        g.fillRect(x, y, 256, 256)
        g.fillStyle = '#5949449d'
        g.fillRect(x, y, 255, 1.36)
        g.fillRect(x, y, 1.38, 256)
        g.fillStyle = '#fff2cf59'
        g.fillRect(x + 1.4, y + 1.5, 253, 0.95)
        g.fillRect(x + 1.4, y + 1.5, 0.95, 254)
        if (r() < 0.58) {
          let a = x + r() * 227,
            f = y
          for (let l = 0; l < 7; l++) {
            const dx = (r() - 0.44) * 25,
              dy = 5 + 23 * r()
            g.beginPath()
            g.lineWidth = 1.45 - l * 0.162
            g.strokeStyle = '#50423ea5'
            g.moveTo(a, f)
            g.lineTo(a + dx, f + dy)
            if (l === 4) {
              g.lineTo(a + dx - 13, f + dy + 7)
              g.lineTo(a + dx - 26, f + dy + 24)
            }
            g.stroke()
            a += dx
            f += dy
          }
        }
      }
    for (let k = 0; k < 15000; k++) {
      g.fillStyle = r() < 0.5 ? '#fcf6e411' : '#2317190b'
      g.fillRect(r() * b, r() * h, 2 + r() * 12, r() * 3.2)
    }
    for (let i = 0; i < 2; i++) {
      let s = g.createLinearGradient(i ? b : 0, 0, i ? b - 104 : 104, 0)
      s.addColorStop(0, '#3e2d3440')
      s.addColorStop(1, '#53423800')
      g.fillStyle = s
      g.fillRect(i ? b - 104 : 0, 0, 104, h)
    }
  })
  const lane = plane(w, 0, 0, -6, 6.38, 38.28, pbr(t, 'road', wet))
  lane.rotation.x = -Math.PI / 2
  if (wet) lane.layers.set(2)
  box(w, 0, -0.33, -6, 30, 0.12, 41, '#464344', 0)
  for (let a of [-1, 1]) {
    box(w, 3.19 * a, -0.126, -6, 0.068, 0.25, 38.28, '#7b726c', 0)
    box(w, 3.544 * a, -0.128, -6, 0.068, 0.26, 38.28, '#665e59', 0)
    box(w, 3.37 * a, -0.183, -6, 0.31, 0.033, 38.28, '#414047', 0)
    box(w, 5.609 * a, -0.071, -6, 4.13, 0.48, 38.28, '#b9aa99', 0.019)
    for (let i = 0; i < 18; i++) {
      let z = i * 2.12 - 24
      box(w, 3.625 * a, 0.158, z, 0.226, 0.114, 2.111, '#cab7a1', 0.014)
    }
  }
}
function window(p, x, z, width, door, c, lit = false) {
  const h = door ? 2.92 : 1.99,
    cy = door ? 1.69 : 2.01
  box(p, x, cy, z + 0.011, width + 0.156, h + 0.137, 0.117, c, 0.012)
  box(p, x, cy, z + 0.087, width, h, 0.063, door ? '#814f3a' : '#748489', 0.008)
  if (door) {
    for (let side of [-1, 1]) {
      box(p, x + side * 0.24, cy, z + 0.116, 0.407, h - 0.28, 0.039, '#915d42', 0.018)
      box(p, x + side * 0.24, cy + 0.33, z + 0.136, 0.326, h - 0.995, 0.024, '#815239', 0.011)
    }
    box(p, x + 0.33, cy - 0.19, z + 0.174, 0.089, 0.36, 0.087, '#cfa35c')
    rod(p, V(x + 0.37, cy - 0.166, z + 0.261), V(x + 0.119, cy - 0.166, z + 0.261), 0.03, ivory)
  } else {
    let count = width < 1.6 ? 2 : 3
    for (let i = 0; i < count; i++) {
      const cx = x - width * 0.5 + ((i + 0.5) * width) / count
      box(
        p,
        cx,
        cy - 0.148,
        z + 0.119,
        width / count - 0.032,
        h - 0.37,
        0.021,
        lit
          ? surface(i === 0 ? '#ffc476' : '#ffdb92', 0.15, 0.28)
          : i === 0
            ? '#526975'
            : '#7e9697',
      )
      if (i > 0) box(p, cx - width / (2 * count), cy, z + 0.149, 0.041, h - 0.028, 0.048, c)
    }
    box(p, x, cy + 0.673, z + 0.14, width, 0.061, 0.062, c)
    box(p, x, cy - h / 2 - 0.068, z + 0.106, width + 0.287, 0.105, 0.291, sill, 0.01)
  }
  for (let i = 0; i < 4; i++)
    box(p, x + (i - 1.5) * 0.258, 3.441, z + 0.038, 0.18, 0.127, 0.021, '#846e60')
}
function cottage(parent, idx, col, side, tiles, porch, r, night, variant) {
  const p = group(parent),
    c = idx % 3 === 1 ? '#ad7655' : ivory
  const width = 7.75,
    h = 4.08 + r() * 0.24
  box(p, 0, h * 0.5 + 0.158, -2.63, width, h, 5.26, pbr(col), 0.01)
  box(p, 0, 0.34, -1.842, width + 0.04, 0.347, 6.96, sill, 0.025)
  for (let a of [-1, 1]) {
    box(p, a * 3.655, 2.168, 0.054, 0.227, 4.11, 0.271, ivory)
    box(p, a * 3.655, 0.568, 0.061, 0.277, 0.734, 0.321, sill)
  }
  window(p, -1.89, 0, 2.426, false, c, night && variant !== 1)
  window(p, 0.596, 0, 1.247, true, idx % 2 ? '#754c35' : ivory)
  window(p, 2.415, 0, 1.259, false, c, night && variant === 1)
  // A veranda light, plaque, slatted gate and two awning profiles.
  const accent = ['#458979', '#ba4a35', '#576e7d', '#956343'][variant]
  box(p, 1.505, 2.77, 0.141, 0.075, 0.229, 0.279, shade)
  box(
    p,
    1.505,
    2.78,
    0.285,
    0.197,
    0.294,
    0.139,
    surface('#ffedb3', 0.1, night ? 0.69 : 0.02),
    0.021,
  )
  box(p, 1.505, 2.947, 0.285, 0.245, 0.061, 0.183, shade)
  if (variant !== 0) {
    const label = canvas(160, 88, (g, w, h) => {
      g.fillStyle = accent
      g.fillRect(0, 0, w, h)
      g.lineWidth = 4
      g.strokeStyle = '#f5ebdc'
      g.strokeRect(6, 6, w - 12, h - 12)
      g.fillStyle = '#fff2dc'
      g.font = 'bold 62px Arial'
      g.textAlign = 'center'
      g.fillText(String(2 * idx + (variant === idx ? 11 : 12)), 80, 66)
    })
    plane(p, -0.346, 1.166, 2.213, 0.462, 0.261, label)
  }
  if (variant === 1 || variant === 2) {
    for (let i = 0; i < 9; i++) {
      const color = variant === 1 && i % 2 ? ivory : accent
      box(p, -3.21 + i * 0.333, 3.089, 0.531, 0.334, 0.075, 1.019, color).rotation.x = 0.21
      box(p, -3.21 + i * 0.333, 2.922, 1.021, 0.334, 0.144, 0.049, color)
    }
  }
  if (variant === 2 || variant === 3) {
    for (let i = 0; i < 8; i++)
      box(
        p,
        -0.124 + i * 0.203,
        0.973,
        2.06,
        0.149,
        1.198,
        0.058,
        variant === 2 ? accent : wood,
        0.01,
      )
    for (let y of [0.567, 1.36]) box(p, 0.586, y, 2.013, 1.667, 0.082, 0.064, shade)
  }
  if (variant === 0 || variant === 3) {
    for (let x of [-2.868, -0.91])
      for (let z of [0.591, 0.935]) box(p, x, 0.803, z, 0.094, 0.587, 0.092, wood)
    box(p, -1.89, 1.122, 0.76, 2.268, 0.132, 0.577, wood, 0.025)
    box(p, -1.89, 1.387, 0.505, 2.268, 0.574, 0.096, '#986a49', 0.026)
  }
  const rise = 0.267,
    ang = Math.atan(rise),
    z0 = -1.944
  box(p, 0, h + 0.02, -1.934, 7.829, 0.21, 6.74, '#ae7652', 0.018)
  for (let d of [-1, 1]) {
    const g = group(p, 0, h + 0.68, z0 + d * 1.779)
    g.rotation.x = d * ang
    box(g, 0, 0, 0, 7.895, 0.122, 3.737, '#804932', 0.016)
    plane(g, 0, 0.063, 0, 7.88, 3.717, pbr(tiles, 'tile')).rotation.x = -Math.PI / 2
    for (let j = 0; j < 9; j++)
      box(g, 0, 0.068, (j - 4) * 0.407, 7.878, 0.052, 0.049, '#a55136', 0.007)
    for (let j = -4; j <= 4; j++)
      box(g, j * 0.885, -0.113, 0, 0.134, 0.153, 3.727, '#784938', 0.007)
    box(g, 0, -0.053, d * 1.844, 7.891, 0.201, 0.087, '#88442a', 0.019)
  }
  box(p, 0, h + 1.197, z0, 7.92, 0.173, 0.273, '#ac5432', 0.058)
  // A closed gable seals the end of the roof even in side views.
  for (let a of [-1, 1]) {
    let wall = new T.BufferGeometry()
    wall.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [a * 3.866, h, 1.663, a * 3.866, h, -5.553, a * 3.866, h + 1.119, z0],
        3,
      ),
    )
    wall.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2))
    wall.computeVertexNormals()
    wall.userData.local = true
    let mat = surface('#ca9872', 0.1)
    mat.side = T.DoubleSide
    mesh(p, wall, mat)
  }
  for (let a of [-1, 1]) {
    box(p, 3.123 * a, h * 0.466, 1.227, 0.16, h * 0.93, 0.16, '#976543', 0.012)
    box(p, 3.123 * a, 0.471, 1.227, 0.244, 0.538, 0.244, ivory, 0.018)
  }
  box(p, 0, h - 0.156, 1.228, 7.707, 0.19, 0.171, '#90523a')
  plane(p, 0, 0.516, 0.83, 7.78, 1.61, surface(porch, 0.14)).rotation.x = -Math.PI / 2
  box(p, 0.57, 0.277, 1.77, 2.119, 0.223, 0.455, '#ccbcaa', 0.027)
  if (side) {
    // Stoop and low plaster walls. The front plane is at 5.92 m from the axis.
    for (let [x, len] of [
      [-2.086, 3.535],
      [2.68, 2.315],
    ]) {
      box(p, x, 0.762, 2.068, len, 1.193, 0.196, col, 0.012)
      box(p, x, 1.381, 2.068, len + 0.026, 0.087, 0.229, sill, 0.008)
    }
    for (let x of [-3.724, -0.347, 1.514, 3.733]) {
      box(p, x, 0.869, 2.069, 0.231, 1.441, 0.272, ivory, 0.009)
      box(p, x, 1.584, 2.069, 0.298, 0.091, 0.339, sill, 0.011)
    }
    box(p, 0.572, 0.068, 2.519, 1.946, 0.173, 0.69, '#a99b91', 0.015)
  }
  return p
}
function green(w, r) {
  const colors = [
    '#384834',
    '#475736',
    '#62723e',
    '#6e8144',
    '#889749',
    '#a9ac61',
    '#758f44',
    '#abbb55',
    '#e3bd3f',
    '#668044',
    '#536631',
  ]
  const all = colors.map(() => [])
  function leaf(o, ang, len, drop, id) {
    let a = V(Math.sin(ang), 0, Math.cos(ang)),
      left = V(-a.z, 0, a.x)
    let end = o.clone().addScaledVector(a, len * 0.83)
    end.y -= len * drop
    let mid = o.clone().lerp(end, 0.48)
    mid.y += len * 0.118
    let b = mid.clone().addScaledVector(left, -0.156 * len),
      c = mid.clone().addScaledVector(left, 0.156 * len)
    let tip = mid.clone()
    tip.y += len * 0.047
    for (let v of [o, b, tip, tip, b, end, end, c, tip, tip, c, o]) all[id].push(v.x, v.y, v.z)
  }
  function tree(x, z, scale) {
    const root = V(x, 0, z),
      top = V(x - 0.026, 3.62 * scale, z)
    rod(w, root, top, 0.214 * scale, '#6d503a')
    for (let j = 0; j < 8; j++) {
      let yaw = j * 2.4,
        d = j === 0 ? 0.2 : (1.032 + r() * 0.926) * scale
      let v = V(
        top.x + Math.cos(yaw) * d,
        top.y + (1.252 + r() * 1.7) * scale,
        z + Math.sin(yaw) * d,
      )
      let base = top.clone()
      base.y -= (0.4 + r() * 1.123) * scale
      rod(w, base, v, 0.087 * scale, '#805d46')
      let len = (0.975 + r() * 0.354) * scale
      oval(w, v.x, v.y, v.z, len * 0.788, len * 0.842, len * 0.777, '#425237', 8)
      for (let i = 0; i < 292; i++) {
        let u = i * 2.40065,
          y = 1 - (2 * i) / 292,
          k = Math.sqrt(1 - y * y) * len * (0.675 + r() * 0.19)
        let o = v.clone().add(V(Math.sin(u) * k, y * len * 0.83, Math.cos(u) * k))
        let id = Math.max(
          0,
          Math.min(5, Math.floor(1.54 + 1.6 * y + (r() - 0.48) * 3.3 + Math.sin(u))),
        )
        leaf(o, u + r() - 0.5, (0.328 + r() * 0.421) * scale, r() * 0.82 - 0.43 * y, id)
      }
      for (let i = 0; i < 4; i++) {
        let a = r() * 6.28,
          dx = v.x + len * Math.cos(a) * 0.751,
          dz = v.z + len * Math.sin(a) * 0.751,
          dy = v.y - len * (0.913 + r() * 0.337)
        rod(w, V(dx, dy + 0.745, dz), V(dx, dy + 0.083, dz), 0.012, '#695d3a')
        oval(w, dx, dy, dz, 0.102, 0.177, 0.102, i % 2 ? '#adbf53' : '#829941', 9).rotation.z =
          0.389 - r() * 0.777
      }
    }
  }
  tree(-3.673, -6.56, 1.035)
  tree(3.68, 6.06, 1.05)
  tree(3.838, -14.23, 0.989)
  tree(-3.65, 10.32, 0.91)
  for (let i = 0; i < 73; i++) {
    const x = (i % 2 ? 1 : -1) * (1.6 + r() * 1.447)
    leaf(
      V(x, 0.004, -12 + r() * 16),
      r() * 6.28,
      0.102 + r() * 0.196,
      0,
      6 + Math.floor(3.99 * r()),
    )
  }
  for (let a of [-1, 1])
    for (let z of [-17.75, -10.63, -3.29, 4.71]) {
      let x = a * 3.635
      cylinder(w, x, 0.368, z, 0.285, 0.193, 0.374, '#ab6346')
      cylinder(w, x, 0.531, z, 0.311, 0.306, 0.097, '#c77e59')
      cylinder(w, x, 0.582, z, 0.273, 0.268, 0.019, '#543c33')
      for (let i = 0; i < 32; i++) {
        let ang = r() * 6.28
        let pt = V(x + Math.sin(ang) * 0.168, 0.693 + r() * 0.27, z + Math.cos(ang) * 0.168)
        rod(w, V(x, 0.57, z), pt, 0.023, '#5e7839')
        leaf(pt, ang, 0.224 + r() * 0.319, r() - 0.5, 1 + Math.floor(r() * 5))
      }
    }
  for (let i = 0; i < all.length; i++) {
    let g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(all[i], 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((all[i].length / 3) * 2), 2))
    g.computeVertexNormals()
    g.userData.local = true
    let m = surface(colors[i], 0.07)
    m.side = T.DoubleSide
    mesh(w, g, m)
  }
}
function lights(w, night) {
  for (let z of [8.67, -0.65, -9.97, -19.29]) {
    let x = 3.49
    cylinder(w, x, 3.52, z, 0.084, 0.152, 7.032, '#97877a')
    box(w, x, 6.724, z, 0.983, 0.057, 0.066, '#565152')
    rod(w, V(x, 5.66, z), V(2.319, 6.064, z), 0.041, '#79756b')
    oval(w, 2.234, 6.056, z, 0.321, 0.068, 0.153, '#676465')
    oval(w, 2.215, 6.022, z, 0.271, 0.063, 0.122, surface('#fff5cd', 0.15, night ? 0.67 : 0.12))
    w.children.at(-1).userData.lantern = true
    for (let offset of [-0.36, 0, 0.36]) {
      cylinder(w, x + offset, 6.829, z, 0.034, 0.038, 0.181, '#392f35')
      let a = V(x + offset, 6.88, z)
      for (let i = 1; i <= 9 && z > -19; i++) {
        let t = i / 9,
          b = V(a.x, 6.88 - 1.445 * t * (1 - t), z - t * 9.32)
        rod(w, a, b, 0.012, '#3e3843')
        a = b
      }
    }
  }
}
export function alley(w, mode, options = {}) {
  const r = seeded(options.seed),
    night = mode === 'malam'
  const g = group(w)
  g.scale.x = 1.46
  g.position.z = -5.92
  g.rotation.y = Math.PI
  const tile = map(384, 256, 3, 1, (c, W, H) => {
    c.fillStyle = '#97452f'
    c.fillRect(0, 0, W, H)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 9; j++) {
        c.fillStyle = ['#bf6140', '#b15839', '#a85236'][Math.floor(r() * 3)]
        c.fillRect(i * 64, j * 28.45, 62.5, 27)
        c.fillStyle = '#ffd9a33a'
        c.fillRect(i * 64 + 3, j * 28.45, 5, 27)
      }
  })
  const porch = map(256, 256, 9, 2, (c, W, H) => {
    c.fillStyle = '#cd8865'
    c.fillRect(0, 0, W, H)
    for (let x of [64, 192])
      for (let y of [64, 192]) {
        c.save()
        c.translate(x, y)
        c.rotate(0.78539)
        c.fillStyle = '#efe2c2'
        c.fillRect(-44, -44, 88, 88)
        c.fillStyle = '#51736c'
        c.beginPath()
        c.arc(0, 0, 24, 0, 6.2832)
        c.fill()
        c.restore()
      }
  })
  w.userData.water = (options.reflections ?? (mode === 'hujan' ? 0.65 : 0)) > 0
  ground(g, r, w.userData.water)
  const wall = ['#efd5a3', '#f1dfcd', '#efcfac', '#d0d7bb', '#f1d5c8', '#ebdfbd']
  for (let side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      let p = cottage(
        g,
        i,
        wall[(i + (side === 1 ? 1 : 3)) % 6],
        true,
        tile,
        porch,
        r,
        night,
        (i + (side === 1 ? 0 : 1)) % 4,
      )
      p.position.set(side * 5.92, 0, 5.785 - 8.038 * i)
      p.rotation.y = (-side * Math.PI) / 2
    }
  green(g, r)
  lights(g, night)
  batch(g)
  district(w, mode, options)
}
