// Height, roughness and albedo use the same periodic field. No remote textures.
import * as T from 'three'
const size = 256
export function textureSet(name, seed) {
  const roof = name === 'tile',
    road = name === 'road'
  const N = size,
    S = N * N
  const relief = new Float32Array(S),
    data = new Uint8Array(4 * S),
    normal = new Uint8Array(4 * S)
  const hash = (x, y) => {
    let n = Math.imul(x, 1664525) ^ Math.imul(y, 374761393) ^ seed
    n = Math.imul(n ^ (n >>> 13), 1274126177)
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296
  }
  const ease = (x) => x * x * (3 - 2 * x),
    mix = (a, b, k) => a + k * (b - a)
  const noise = (x, y, n) => {
    let u = (x * n) / N,
      v = (y * n) / N,
      i = Math.floor(u),
      j = Math.floor(v)
    const h = (a, b) => hash((i + a) % n, (j + b) % n)
    return (
      mix(mix(h(0, 0), h(1, 0), ease(u - i)), mix(h(0, 1), h(1, 1), ease(u - i)), ease(v - j)) - 0.5
    )
  }
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x
      let grit = hash(x, y) - 0.5,
        broad = noise(x, y, 4) + 0.42 * noise(x, y, 12),
        small = noise(x, y, 52)
      let h = grit * 0.035 + small * 0.042 + broad * 0.015,
        grain = grit * 0.037 + small * 0.031 + broad * 0.071
      if (roof) {
        const u = x % 32,
          v = y % 32,
          f = 0.5 + 0.5 * Math.cos((u / 32) * 2 * Math.PI)
        h += 0.37 * f + 0.17 * (v / 32)
        grain += 0.06 * f - 0.118 * (v < 2) - 0.073 * (u < 2) + 0.1 * (hash(x >> 5, y >> 5) - 0.5)
      }
      relief[i] = h
      let k = 4 * i
      data[k] = Math.round(Math.min(255, 239 + 210 * grain))
      data[k + 1] = Math.max(
        36,
        Math.min(249, Math.round((road ? 163 : roof ? 196 : 228) + 63 * small + 51 * broad)),
      )
      data[k + 2] = road
        ? Math.round(255 * ease(Math.min(1, Math.max(0, 0.44 + 1.72 * broad + 0.11 * small))))
        : 0
      data[k + 3] = 255
    }
  const height = (x, y) => relief[((y + N) % N) * N + ((x + N) % N)]
  for (let i = 0; i < S; i++) {
    const x = i % N,
      y = i >> 8
    const p = height(x - 1, y) - height(x + 1, y),
      q = height(x, y - 1) - height(x, y + 1)
    let v = new T.Vector3(p, q, roof ? 0.49 : 1).normalize()
    normal.set(
      [
        Math.round(127.5 * (v.x + 1)),
        Math.round(127.5 * (v.y + 1)),
        Math.round(127.5 * (v.z + 1)),
        255,
      ],
      i * 4,
    )
  }
  return [data, normal].map((values) => {
    const tex = new T.DataTexture(values, N, N)
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.generateMipmaps = true
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.anisotropy = 4
    tex.needsUpdate = true
    return tex
  })
}

export const physical = `
#ifdef MICRO
uniform sampler2D albedoRough,normalTex;
uniform float tileRate,metallic;
#ifdef MIRROR
uniform sampler2D reflected;
uniform mat4 mirrorVP;
uniform float wet;
#endif
// Tangents from the UV and view-space gradients, including rotated roof panels.
vec3 bump(vec3 n0,vec3 p,vec2 uv){
 vec3 a=dFdx(p),b=dFdy(p);
 vec2 u=dFdx(uv),v=dFdy(uv);
 vec3 r=cross(b,n0),s=cross(n0,a);
 vec3 X=r*u.x+s*v.x,Y=r*u.y+s*v.y;
 float f=inversesqrt(max(1e-10,max(dot(X,X),dot(Y,Y))));
 return normalize(mat3(X*f,Y*f,n0)*(texture2D(normalTex,uv).xyz*2.-1.));
}
vec3 micro(vec3 N,vec3 V,vec3 L,vec3 albedo,float rough){
 vec3 H=normalize(V+L);
 float nh=max(0.,dot(N,H)),nl=max(0.,dot(N,L)),nv=max(.002,dot(N,V)),vh=max(0.,dot(V,H));
 float a=rough*rough,a2=a*a,k=(rough+1.)*(rough+1.)*.125;
 float D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.)+.00001);
 float G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);
 vec3 f0=mix(vec3(.04),albedo*albedo,metallic);
 vec3 F=f0+(1.-f0)*pow(1.-min(1.,vh),5.);
 vec3 diffuse=(1.-F)*(1.-metallic)*albedo*albedo/3.14159;
 return (diffuse+D*G*F/(4.*nv*nl+.0001))*nl;
}
#endif
`
