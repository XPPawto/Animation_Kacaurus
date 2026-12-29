import { V, rad, mix } from './look.js'
const C = (x) => Math.min(1, Math.max(0, x)),
  S = (x) => C(x) ** 2 * (3 - 2 * C(x))
const ramp = (t, a, b) => S((t - a) / (b - a))
const PI = Math.PI
// Each foot is held in world space for its stance.
export function step(a, t) {
  const [start, end, n, span = 0.46] = a.walk,
    run = a.run ?? (end - start) / n < 0.277
  const scale = a.scale ?? 1
  let ratio = C((t - start) / (end - start)),
    out = run ? 0.144 : 0.199
  let f =
    (ratio > 1 - out ? 1 - out + (ratio - 1 + out) * (1 - ((ratio - 1 + out) / out) * 0.5) : ratio) /
    (1 - out * 0.5)
  let s = n * f,
    idx = Math.min(n, Math.floor(s + 0.5)),
    q = (s - Math.max(0, idx - 0.5)) * (idx === 0 || idx === n ? 2 : 1)
  let amp = ramp(ratio, 0, 0.09) * (1 - ramp(ratio, 0.889, 1)),
    theta = PI * s,
    sin = Math.sin(theta)
  let phase = Math.cos(theta),
    y = run ? 0.084 * sin * sin - 0.058 * phase ** 2 : 0.042 * sin * sin - 0.044 * phase ** 2
  let st = {
    y: amp * y,
    x: amp * (run ? 0.038 : 0.054) * phase,
    roll: amp * (run ? 0.056 : 0.037) * phase,
    pitch: amp * (run ? 12.5 : 4.5),
    twist: -sin * amp * (run ? 0.23 : 0.141),
    foot: [],
    turn: [],
    bend: [],
    arm: [],
  }
  let yaw = a.yaw
  a.x += Math.sin(yaw * rad) * span * s * scale
  a.z += Math.cos(yaw * rad) * span * s * scale
  for (let i = 0; i < 2; i++) {
    let b = i * 2 - 1,
      moving = idx % 2 === i,
      up = moving ? Math.sin(q * PI) : 0
    let pos = moving ? mix(Math.max(0, idx - 1), Math.min(n, idx + 1), S(q)) : idx
    let foot = V(
      (['kaus', 'bapak'].includes(a.type) ? 0.344 : 0.286) * b,
      up * (run ? 0.22 : 0.155),
      span * (pos - s),
    )

    let bend = up * (0.901 - q * 1.63) * (run ? 1.5 : 0.79)
    st.bend.push(bend)
    st.turn.push(b * 0.067)
    st.foot.push(foot)
    const wave = b * sin * amp
    st.arm.push([
      b * (0.685 - 0.049 * wave),
      1.322 + (run ? 0.341 : 0.009) * amp + 0.09 * wave + 0.021 * phase,
      0.339 + (run ? 0.104 : 0.029) * amp + wave * (run ? 0.381 : 0.301),
    ])
  }
  if (a.prop || (a.action && a.action !== 'idle')) st.arm = [null, null]
  a.gait = st
}
