// Neighbourhood in world coordinates. A fixed grid means no regeneration at camera cuts.
import {
  T,
  V,
  seeded,
  rgb,
  surface,
  pbr,
  box,
  plane,
  canvas,
  cylinder,
  oval,
  group,
  rod,
  mark,
} from './look.js'

const cream = '#f5e5c8',
  brick = '#ad5237',
  dark = '#674638',
  steel = '#565767'
const walls = ['#e6cfad', '#eee1c4', '#d9b298', '#b6c7ae', '#dbbf99', '#abc1bc', '#f0d8b1']
const shades = ['#518478', '#ce6b47', '#e9af4f', '#497882', '#b45040']
const canopy = ['#658336', '#536e37', '#768943', '#889544', '#3c663f']
const both = [-1, 1]
function sky(world, mode) {
  const night = mode === 'malam',
    rain = mode === 'hujan'
  const s = new T.Mesh(
    new T.SphereGeometry(242, 40, 24),
    new T.ShaderMaterial({
      depthWrite: false,
      side: T.BackSide,
      uniforms: {
        top: { value: rgb(night ? '#253669' : rain ? '#78889d' : '#74b9df') },
        low: { value: rgb(night ? '#555583' : rain ? '#c6cfda' : '#f9ebd0') },
        cloud: { value: rgb(night ? '#635773' : rain ? '#adb5c2' : '#ffffea') },
        amount: { value: night ? 0.18 : rain ? 0.55 : 0.64 },
      },
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
      fragmentShader: `
    varying vec3 dir;uniform vec3 low,top,cloud;uniform float amount;
    float hash(vec2 p){p=fract(p*vec2(.123,.151));p+=dot(p,p+34.21);return fract(p.x*p.y);}
    float noise(vec2 p){
     vec2 z=floor(p),u=fract(p);u=u*u*(3.-2.*u);
     return mix(mix(hash(z),hash(z+vec2(1.,0.)),u.x),mix(hash(z+vec2(0.,1.)),hash(z+1.),u.x),u.y);
    }
    void main(){
     vec3 d=normalize(dir);float h=d.y;
     vec2 x=d.xz*1.74/max(.075,h+.063);
     float cover=.58*noise(x)+.29*noise(2.*x)+.13*noise(4.*x);
     vec3 base=mix(low,top,smoothstep(-.045,.63,h));
     gl_FragColor=vec4(mix(base,cloud,amount*smoothstep(.475,.71,cover)*smoothstep(.06,.24,h)),1.);
    }`,
    }),
  )
  s.frustumCulled = false
  s.renderOrder = -12
  s.layers.set(1)
  s.geometry.userData.local = true
  world.add(s)
}

// A bucket shares geometry and material. Split by district to let Three cull whole blocks.
function blocks(world) {
  let layout = 2166136261
  const buckets = new Map(),
    t = new T.Object3D()
  const prism = new T.BufferGeometry()
  const p = []
  for (let dir of both) {
    let z = dir * 0.5
    p.push(-0.5, 0, z, 0.5, 0, z, 0, 1, z)
  }
  for (let dir of both)
    p.push(
      0,
      1,
      -0.5,
      dir * 0.5,
      0,
      -0.5,
      dir * 0.5,
      0,
      0.5,
      0,
      1,
      -0.5,
      dir * 0.5,
      0,
      0.5,
      0,
      1,
      0.5,
    )
  prism.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  prism.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2))
  prism.computeVertexNormals()
  const geo = {
    block: new T.BoxGeometry(),
    round: new T.CylinderGeometry(1, 1, 1, 9),
    crown: new T.DodecahedronGeometry(1),
    roof: prism,
    peak: new T.ConeGeometry(1, 1, 12),
  }
  let m = surface('#ffffff', 0.11)
  const roof = surface('#fffefa', 0.045)
  roof.side = T.DoubleSide
  let pl = pbr('#ffffff'),
    tile = pbr('#ffffff', 'tile')
  tile.side = T.DoubleSide
  const mat = {
    wall: pl,
    roof,
    tile,
    plain: m,
    steel: pbr('#ffffff', 'metal'),
    lit: surface('#fffdec', 0.13, 0.44),
  }
  function put(x, y, z, w, h, d, c, shape = 'block', style = 'plain', yaw = 0, tilt = 0, roll = 0) {
    // Geometry signature is independent of material, lighting and batch order.
    for (const value of [x, y, z, w, h, d, yaw, tilt, roll])
      layout = Math.imul(layout ^ Math.round(value * 1000), 16777619)
    const key = [Math.floor((x + 18) / 36), Math.floor((z + 20) / 40), style, shape].join('/')
    if (!buckets.has(key)) buckets.set(key, { shape, style, items: [] })
    t.position.set(x, y, z)
    t.rotation.set(tilt, yaw, roll, 'YXZ')
    t.scale.set(w, h, d)
    t.updateMatrix()
    buckets.get(key).items.push([t.matrix.clone(), rgb(c)])
  }
  function finish() {
    const stats = { batches: 0, instances: 0, layout: layout >>> 0 }
    for (const { shape, style, items } of buckets.values()) {
      const mesh = new T.InstancedMesh(geo[shape], mat[style], items.length)
      mesh.name = 'kota/' + shape + '/' + style
      mesh.geometry.userData.local = true
      items.forEach(([transform, color], i) => {
        mesh.setMatrixAt(i, transform)
        mesh.setColorAt(i, color)
      })
      mesh.computeBoundingSphere()
      // The solar depth pass only covers the foreground.
      if (mesh.boundingSphere.center.length() - mesh.boundingSphere.radius > 26) mesh.layers.set(1)
      world.add(mesh)
      stats.batches++
      stats.instances += items.length
    }
    world.userData.city = stats
  }
  return { put, finish }
}

function warung(world, x, z, flip, night) {
  const root = group(world, x, 0.045, z)
  root.rotation.y = (flip * Math.PI) / 2
  const panel = (a, b, d, w, h, l, c) => box(root, a, b, d, w, h, l, c, 0.014)
  const width = 4.25
  panel(0, 0.072, 0, 5.03, 0.145, 3.04, '#b7aa95')
  panel(0, 1.34, -0.97, width, 2.5, 0.16, '#448b80')
  for (let a of both) {
    panel(2 * a, 1.44, 0.59, 0.13, 2.77, 0.14, dark)
    panel(2 * a, 1.44, -0.91, 0.13, 2.77, 0.14, dark)
  }
  panel(0, 0.68, 0.58, 3.84, 1.1, 0.69, '#499a87')
  for (let i = 0; i < 13; i++) panel(-1.775 + i * 0.295, 0.692, 0.945, 0.267, 1, 0.056, '#4f9f8d')
  panel(0, 1.24, 0.58, 4.16, 0.097, 1.04, cream)
  for (let a of both) {
    for (let i of both) panel(a * 1.02 + i * 0.241, 0.429, 1.302, 0.084, 0.624, 0.278, dark)
    panel(a * 1.02, 0.748, 1.304, 0.657, 0.118, 0.371, '#a87549')
  }
  panel(0, 1.681, -0.72, 3.652, 0.091, 0.424, dark)
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.302,
      c = i % 2 ? '#994831' : '#d98e31'
    cylinder(root, x, 1.899, -0.747, 0.092, 0.114, 0.354, c, 10)
    cylinder(root, x, 2.121, -0.747, 0.048, 0.061, 0.106, c, 10)
    cylinder(root, x, 1.915, -0.747, 0.108, 0.115, 0.146, cream, 10)
  }
  for (let j = 0; j < 12; j++) {
    const col = j % 2 ? '#be4834' : cream
    panel(-2.09 + j * 0.38, 2.84, 0, 0.383, 0.105, 2.99, col).rotation.x = 0.105
    panel(-2.09 + j * 0.38, 2.54, 1.44, 0.378, 0.329, 0.079, col)
    oval(root, -2.09 + j * 0.38, 2.375, 1.443, 0.19, 0.099, 0.047, col)
  }
  for (let j = 0; j < 8; j++) {
    const X = -1.54 + j * 0.428
    cylinder(
      root,
      X,
      1.437,
      0.69,
      0.144,
      0.144,
      0.301,
      ['#ccb481', '#e0a654', '#8e5638', '#dd7b4c'][j % 4],
    )
    cylinder(root, X, 1.608, 0.69, 0.157, 0.157, 0.045, cream)
  }
  const sign = canvas(768, 180, (c, w, h) => {
    c.fillStyle = '#f7db97'
    c.fillRect(0, 0, w, h)
    c.lineWidth = 9
    c.strokeStyle = '#8d3e30'
    c.strokeRect(10, 11, w - 20, h - 22)
    c.fillStyle = '#8d3e30'
    c.font = '900 112px Arial'
    c.textAlign = 'center'
    c.fillText('WARUNG', w / 2, 132)
  })
  panel(0, 3.35, -0.49, 3.62, 0.88, 0.13, dark)
  plane(root, 0, 3.35, -0.415, 3.55, 0.809, sign)
  for (let a of both) {
    oval(root, a * 1.2, 2.39, 0.36, 0.096, 0.128, 0.096, surface('#fff2b1', 0, night ? 0.88 : 0.03))
    cylinder(root, a * 1.2, 2.717, 0.36, 0.015, 0.015, 0.242, dark)
    cylinder(root, a * 1.2, 2.55, 0.36, 0.11, 0.24, 0.172, '#46716b')
  }
  mark(root, 0, 0.13, 6, 4, 0.42)
}

// A parked step-through scooter. Its local X axis runs between the two axles.
function motor(world, x, z, yaw, paint) {
  const p = group(world, x, 0.001, z)
  p.rotation.y = yaw
  const part = (a, b, d, w, h, l, c, r = 0.035) => box(p, a, b, d, w, h, l, c, r, 2)
  const rubber = '#39333a',
    rim = '#c5c0ae',
    charcoal = '#4a4240'
  for (let a of both) {
    const ax = a * 0.847
    for (const [radius, depth, color] of [
      [0.343, 0.164, rubber],
      [0.246, 0.181, rim],
      [0.191, 0.19, charcoal],
      [0.084, 0.205, rim],
    ]) {
      cylinder(p, ax, 0.344, 0, radius, radius, depth, color, 24).rotation.x = Math.PI / 2
    }
    rod(p, V(0.85, 0.35, a * 0.113), V(0.47, 1.34, a * 0.113), 0.042, rim)
    rod(p, V(-0.85, 0.35, a * 0.127), V(-0.68, 0.843, a * 0.127), 0.045, charcoal)
    rod(p, V(0.39, 1.389, a * 0.228), V(0.328, 1.687, a * 0.383), 0.014, charcoal)
    oval(p, 0.324, 1.705, a * 0.383, 0.052, 0.089, 0.108, charcoal)
    rod(p, V(0.31, 1.412, a * 0.377), V(0.334, 1.412, a * 0.538), 0.042, charcoal)
  }
  part(-0.61, 0.454, 0, 1.027, 0.239, 0.398, rubber, 0.083)
  part(-0.623, 0.762, 0, 1.276, 0.358, 0.445, paint, 0.121).rotation.z = -0.113
  part(-0.583, 0.995, 0, 1.237, 0.174, 0.474, charcoal, 0.078).rotation.z = -0.07
  part(-1.216, 0.81, 0, 0.128, 0.137, 0.255, '#e85034')
  part(0.115, 0.46, 0, 0.671, 0.14, 0.437, rubber)
  part(0.494, 0.821, 0, 0.289, 0.878, 0.435, paint, 0.097).rotation.z = -0.351
  part(0.785, 0.787, 0, 0.661, 0.128, 0.267, paint, 0.054)
  part(0.506, 1.328, 0, 0.403, 0.292, 0.487, paint, 0.097)
  part(0.715, 1.349, 0, 0.072, 0.18, 0.318, '#ffeca9')
  part(0.383, 1.398, 0, 0.086, 0.081, 0.895, charcoal)
  part(-0.602, 0.376, 0.244, 0.892, 0.163, 0.13, rim, 0.058).rotation.z = -0.072
  rod(p, V(-0.241, 0.416, 0.083), V(-0.309, 0.025, 0.276), 0.028, charcoal)
  mark(p, 0, 0.015, 3.08, 0.942, 0.51)
}
export function district(world, mode, opt) {
  const night = mode === 'malam',
    r = seeded(opt.seed ?? 20262),
    pick = (list) => list[Math.floor(r() * list.length)]
  const { put, finish } = blocks(world)
  sky(world, mode)
  // The road continues below the near concrete, including both cross streets.
  const road = plane(
    world,
    0,
    -0.046,
    0,
    385,
    385,
    pbr(night ? '#716875' : '#928783', 'road', world.userData.water),
  )
  road.rotation.x = -Math.PI / 2
  if (world.userData.water) road.layers.set(2)
  function tree(x, z, h) {
    put(x, h * 0.36, z, h * 0.035, h * 0.72, h * 0.035, '#775843', 'round')
    for (let j = 0; j < 6; j++) {
      let a = j * 2.4,
        b = j === 0 ? 0 : h * 0.184,
        k = h * (0.235 + r() * 0.086)
      put(
        x + b * Math.cos(a),
        h * (j === 0 ? 0.91 : 0.68 + 0.13 * r()),
        z + b * Math.sin(a),
        k,
        k * 0.91,
        k,
        pick(canopy),
        'crown',
        'plain',
        a,
      )
    }
  }
  function house(x, z, side, detail) {
    const floors = r() < 0.42 ? 2 : 1,
      store = detail && r() < 0.44
    const color = pick(walls),
      accent = pick(shades),
      h = 3.79 + (floors - 1) * 3.24 + r() * 0.63,
      roofCol = pick(['#bb6143', '#b65233', '#94472f', '#a86446'])
    const width = 7.25 + r() * 0.45
    const B = (u, y, v, a, b, d, c, style = 'plain', tilt = 0) =>
      put(x + side * v, y, z - side * u, a, b, d, c, 'block', style, (side * Math.PI) / 2, tilt)
    B(0, h / 2, 0, width, h, 7.63, color, detail ? 'wall' : 'plain')
    B(0, 0.149, 0.49, width + 0.1, 0.32, 8.75, '#c3ac92')
    B(0, h - 0.067, 0, width + 0.21, 0.216, 8.26, cream)
    const rise = 1.18 + r() * 0.82,
      theta = Math.atan(rise / 4.28)
    put(x, h, z, 8.54, rise, width, roofCol, 'roof', 'roof')
    for (let d of both)
      B(
        0,
        h + rise * 0.5,
        2.14 * d,
        width + 0.19,
        0.136,
        Math.hypot(4.28, rise) + 0.112,
        roofCol,
        detail ? 'tile' : 'plain',
        theta * d,
      )
    B(0, h + rise + 0.1, 0, width + 0.16, 0.208, 0.279, brick)
    for (let dir of both) {
      for (let level = 0; level < floors; level++) {
        const y = 2.09 + 3.27 * level
        for (let k of both) {
          B((width * 0.5 + 0.014) * dir, y, k * 1.87, 0.068, 1.89, 1.42, cream)
          B(
            (width * 0.5 + 0.054) * dir,
            y,
            k * 1.87,
            0.05,
            1.623,
            1.135,
            r() < 0.34 && night ? '#ffcf7d' : '#546f7a',
          )
        }
      }
    }
    if (!detail) {
      for (let i of both)
        B(i * 1.78, h * 0.61, 3.831, 1.45, 1.26, 0.078, r() < 0.45 && night ? '#ffc684' : '#768280')
      return
    }
    for (let f = 0; f < floors; f++) {
      for (let j = -1; j < 2; j++) {
        let y = 2.04 + 3.18 * f,
          u = 2.21 * j
        const door = !f && !j,
          windowColor = r() < 0.47 && night ? '#ffd68d' : '#647b80'
        B(u, y - (door ? 0.37 : 0), 3.86, 1.86, door ? 2.97 : 1.98, 0.133, cream)
        B(
          u,
          y - (door ? 0.37 : 0),
          3.948,
          1.67,
          door ? 2.78 : 1.76,
          0.085,
          door ? dark : windowColor,
          !door && windowColor === '#ffd68d' ? 'lit' : 'plain',
        )
        B(u, y + 0.432, 4.01, 1.71, 0.068, 0.053, cream)
        if (!door) B(u, y, 4.01, 0.06, 1.83, 0.056, cream)
      }
    }
    for (let d of both) {
      B(width * 0.5 * d, 2.14, 0, 0.094, 1.71, 2.12, cream)
      B(
        (width * 0.5 + 0.055) * d,
        2.14,
        0,
        0.048,
        1.52,
        1.94,
        r() > 0.3 && night ? '#ffcb7e' : '#687476',
      )
      B((width * 0.5 + 0.084) * d, 2.14, 0, 0.04, 1.55, 0.071, cream)
      B(3.43 * d, 1.68, 4.83, 0.131, 3.13, 0.132, dark)
    }
    if (store) {
      for (let i = 0; i < 11; i++) {
        let c = i % 2 ? cream : accent
        B((i - 5) * 0.657, 3.32, 4.81, 0.66, 0.117, 2.21, c, 'plain', 0.19)
        B((i - 5) * 0.657, 2.99, 5.887, 0.66, 0.318, 0.13, c)
      }
    } else B(0, 3.37, 4.58, width, 0.14, 1.89, accent, 'plain', 0.193)
    if (floors > 1) {
      B(0, 3.68, 4.5, width, 0.18, 1.66, cream)
      B(0, 4.56, 5.245, width, 0.09, 0.093, dark)
      for (let i = -9; i <= 9; i++) B(i * 0.399, 4.12, 5.245, 0.052, 0.871, 0.061, dark)
    }
    if (r() < 0.35) {
      const dx = x - side * 1.71
      put(dx, h + rise * 0.93 - 0.236, z - 1.61, 1.04, 0.682, 1.09, steel, 'round')
      put(dx, h + rise * 0.93 + 0.68, z - 1.61, 0.724, 1.34, 0.724, '#ca6834', 'round')
      put(dx, h + rise * 0.93 + 1.39, z - 1.61, 0.762, 0.116, 0.762, '#713f32', 'round')
    }
  }
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const x = 36 * i,
        z = 40 * j
      for (let side of both) {
        if (!i && !j) continue
        const close = Math.abs(i) <= 1 && Math.abs(j) <= 1
        put(x - side * 17.88, 0.027, z, 25.3, 0.135, 32.32, '#b6a995')
        for (let a of [-12, -4, 4, 12]) {
          const X = x - 11.11 * side,
            Z = z + a
          house(X, Z, side, close)
          if (r() < 0.61) tree(x - side * 5.69, Z + 3.19, 4.5 + 3.96 * r())
        }
      }
    }
  if (opt.parked !== false) {
    motor(world, -4.01, -8.68, 0.5, '#a64133')
    motor(world, 3.97, 10.66, Math.PI + 0.41, '#438079')
  }
  // Keep markings on the road rather than on the raised sidewalks.
  for (const d of both) {
    for (let j = -3; j <= 3; j++) put(j * 1.16, 0.009, d * 18.04, 0.648, 0.014, 1.56, '#e8dcc4')
    for (let j = -7; j <= 7; j++) put(j * 3.85, -0.034, d * 21.52, 1.93, 0.016, 0.15, '#e8dcc4')
    for (let x of [-5.61, 5.61]) {
      put(x, 2.34, 24.81 * d, 0.05, 4.82, 0.05, steel, 'round', 'steel')
      put(x, 4.421, 24.81 * d, 0.224, 0.196, 0.219, cream, 'round')
      put(x, 4.018, 24.81 * d, 2.11, 0.746, 0.135, cream)
      put(x, 4.018, 24.81 * d, 2.024, 0.661, 0.147, '#1e6851')
      const label = canvas(512, 138, (c, w, h) => {
        c.fillStyle = '#f9eed4'
        c.font = 'bold 73px Arial'
        c.textAlign = 'center'
        c.fillText(x < 0 ? '← PASAR' : 'TAMAN →', w / 2, 97)
      })
      plane(world, x, 4.018, 24.726 * d, 1.988, 0.558, label).rotation.y = d > 0 ? Math.PI : 0
    }
  }
  // Elevated shop signs, a public clock tower, water tanks and distant slab apartments.
  for (const d of both) {
    // End walls face the cross street.
    for (let n of both)
      for (let a of both) {
        const X = d * (12.48 + 2.024 * a),
          z = n * 15.932 + 0.352
        put(X, 2.21, z, 1.827, 1.966, 0.128, cream)
        put(X, 2.21, z + 0.065 * n, 1.583, 1.726, 0.058, '#536e78')
        put(X, 2.21, z + 0.103 * n, 0.068, 1.772, 0.055, cream)
        put(X, 2.645, z + 0.103 * n, 1.694, 0.065, 0.055, cream)
      }
    // Backyards cover space behind the foreground row.
    for (let k = 0; k < 4; k++) {
      house(24.83 * d, 8 * k - 12, d, true)
      tree((18.25 + r()) * d, 8 * k - 12, 6.3 + r() * 4)
    }
    for (let j = -3; j <= 3; j++) {
      const u = 36 * j
      for (let k = 0; k < 6; k++) {
        const x = u - 14 + 5.52 * k,
          z = (147 + r() * 13) * d
        if (Math.abs(x) < 8 || r() < 0.29) continue
        const ht = 11 + r() ** 2 * 30 + 11 * Math.cos(x * 0.084) ** 4
        put(
          x,
          ht / 2,
          z,
          5.27,
          ht,
          8,
          pick(['#62707b', '#b18b70', '#98897d', '#b7b0a0', '#92a39e']),
        )
        put(x, ht + 0.72, z, 3.13, 1.45, 5.23, steel)
        for (let y = 3; y < ht - 1; y += 3.6)
          put(x, y, z - d * 4.1, 4.34, 1.73, 0.26, r() > 0.75 && night ? '#ffba5c' : '#3d5664')
      }
    }
  }
  // Foot of the distant skyline is fully modelled, independent of the view direction.
  for (let i = 0; i < 44; i++) {
    const a = (i * Math.PI) / 22,
      b = 182 + 14 * r(),
      x = b * Math.sin(a),
      z = b * Math.cos(a)
    put(
      x,
      -4,
      z,
      49,
      12 + 20 * r(),
      40,
      pick(['#668079', '#687f7e', '#939b86']),
      'peak',
      'plain',
      a,
    )
    if (Math.abs(x) > 129 && Math.abs(z) < 115) {
      const H = 11 + 42 * r()
      put(x * 0.89, H / 2, z, 13, H, 14, pick(walls))
      for (let y = 3; y < H; y += 3) put(x * 0.89, y, z, 13.2, 1.21, 14.2, '#687c85')
    }
  }
  warung(world, -6.5, -17.69, 1, night)
  warung(world, 6.6, 17.61, -1, night)
  for (let d of both) {
    const z = d * 65
    put(0, 3, z, 10, 6, 8, '#d7ae76', 'block', 'wall')
    put(0, 6, z, 11, 0.34, 9, brick)
    put(0, 2.29, z - d * 4.027, 3.91, 4.58, 0.202, dark)
    for (let i of both) {
      put(i * 0.913, 2.136, z - d * 4.18, 1.659, 4.198, 0.181, '#507577')
      put(i * 3.74, 2.6, z - d * 4.19, 1.349, 3.64, 0.23, cream)
      put(i * 3.74, 2.6, z - d * 4.34, 1.073, 3.34, 0.16, '#456b73')
      put(i * 2.57, 2.69, z - d * 4.407, 0.434, 5.38, 0.534, cream)
    }
    put(0, 5.14, z - d * 4.57, 10.36, 0.282, 2.02, brick)
    for (let i = 0; i < 3; i++)
      put(0, 0.125 + i * 0.25, z - d * (5.41 - i * 0.479), 7, 0.25, 1.25, '#998476')
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      put(
        Math.sin(a) * 1.484,
        10.3 + Math.cos(a) * 1.484,
        z - d * 2.761,
        0.111,
        0.218,
        0.04,
        dark,
        'block',
        'plain',
        0,
        0,
        -a,
      )
    }
    put(0, 9, z, 5, 9, 5, cream, 'block', 'wall')
    put(0, 13.4, z, 6, 0.294, 6, dark)
    put(0, 14.72, z, 4.86, 3.32, 4.86, '#437468', 'peak', 'plain', Math.PI * 0.25)
    put(0, 16.52, z, 0.071, 2.91, 0.071, dark, 'round')
    const front = z - d * 2.531
    cylinder(world, 0, 10.3, front, 1.939, 1.939, 0.16, '#75533b', 32).rotation.x = Math.PI / 2
    cylinder(
      world,
      0,
      10.3,
      front - d * 0.1,
      1.7,
      1.7,
      0.16,
      surface('#fff1bf', 0, night ? 0.45 : 0.045),
      32,
    ).rotation.x = Math.PI / 2
    rod(world, V(0, 10.3, front - d * 0.23), V(-0.86, 10.83, front - d * 0.23), 0.118, dark)
    rod(world, V(0, 10.3, front - d * 0.23), V(0.86, 11.29, front - d * 0.23), 0.091, dark)
    for (let a of both) tree(a * 4.15, z - d * 5, 5.75)
  }
  for (const d of both)
    for (const side of both) {
      const x = side * 5.77
      for (const n of [23.11, 37.93, 49.8]) {
        put(x, 0.34, d * n, 0.653, 0.57, 0.672, '#b56146', 'round')
        for (let k = 0; k < 8; k++) {
          put(
            x + 0.17 * Math.sin(k * 3.52),
            0.887 + 0.462 * r(),
            d * n + 0.284 * Math.cos(k * 3.52),
            0.36,
            0.554,
            0.358,
            pick(canopy),
            'crown',
            'plain',
            k * 3.52,
            0.522,
          )
        }
      }
    }
  finish()
}
