import { textureSet, physical } from './materials.js'
import { effects, gradeGLSL } from './optics.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { T }
export const V = (...p) => new T.Vector3(...p),
  rad = Math.PI / 180,
  mix = (x, y, k) => x + (y - x) * k
export const rgb = (h) => new T.Color(h).convertLinearToSRGB()
export function place(p, o, x = 0, y = 0, z = 0) {
  p.add(o)
  o.position.set(x, y, z)
  return o
}
export const group = (p, ...x) => place(p, new T.Group(), ...x)
export function canvas(w, h, draw) {
  let a = document.createElement('canvas')
  a.width = w
  a.height = h
  draw(a.getContext('2d'), w, h)
  let t = new T.CanvasTexture(a)
  t.anisotropy = 4
  return t
}
export function seeded(n = 833) {
  return () => ((n = (Math.imul(n, 1664525) + 1013904223) | 0) >>> 0) / 4294967296
}
const climates = {
  // key direction, sky tint, indirect/shadow tint, rim, haze, absorption, key gain, fill
  rumah: [[-5, 6, 3], '#f9efdd', '#76677b', '#ffe2ac', '#fce0bb', 0.031, 0.988, 0.805],
  redup: [[5, 3, -2], '#b4c4d6', '#434763', '#ffc787', '#94a6c4', 0.048, 0.76, 0.71],
  hujan: [[-5, 5, -4], '#d6deec', '#455169', '#ffe2bb', '#b6c2d2', 0.092, 0.928, 0.83],
  siang: [[4.2, 5.4, -3.6], '#fff4d9', '#907987', '#ffe5b8', '#d3d8d2', 0.03, 1.045, 0.928],
  malam: [[-3, 5, 4], '#ffdab4', '#5e4a72', '#ffcd8e', '#35446e', 0.03, 1.026, 0.781],
  lampu: [[2, 4, 2], '#ffdfb7', '#613946', '#ffefaf', '#edcb89', 0.029, 1.015, 0.83],
}
const vertexShader = `
varying vec3 n,wp,objectPos;
varying vec2 tex;
varying vec3 hue;
void main(){
 vec4 local=vec4(position,1.);
 vec3 nn=normal;
 #ifdef USE_INSTANCING
   local=instanceMatrix*local;
   mat3 rot=mat3(instanceMatrix);
   nn=rot*(nn/vec3(dot(rot[0],rot[0]),dot(rot[1],rot[1]),dot(rot[2],rot[2])));
 #endif
 #ifdef USE_INSTANCING_COLOR
   hue=instanceColor;
 #else
   hue=vec3(1.);
 #endif
 vec4 w=modelMatrix*local;
 wp=w.xyz;objectPos=position;n=normalMatrix*nn;tex=uv;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const fragmentShader = `
varying vec3 n,wp,objectPos;varying vec2 tex;
varying vec3 hue;
uniform vec3 base,key,air,shade,rim,haze,localLamps[4];
uniform float streetNight;
uniform float fog,gain,fill,detail,light,flatness,below;
${physical}
uniform mat4 projectSun;
uniform sampler2D shadow;
#ifdef PRINT
uniform sampler2D paint;
uniform vec2 repeatMap;
#endif
float occluded(float NoL){
 vec3 q=(projectSun*vec4(wp,1.)).xyz*.5+.5;
 vec2 v=abs(q.xy-.5);
 float extent=1.-smoothstep(.433,.492,max(v.x,v.y));
 if(extent<.001||q.z>1.||NoL<-.2)return 0.;
 float baseD=q.z-.00058-.00125*(1.-NoL);
 // Screen-stable PCF. Search caster distance before widening the penumbra.
 float avg=0.,steps=0.;
 vec2 r=vec2(.866,.5); mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
 for(int i=0;i<5;i++){
 float delta=baseD-texture2D(shadow,q.xy+r*.0015).r;
 float b=smoothstep(.0,.0015,delta);
 avg+=max(0.,delta)*b; steps+=b; r=rot*r;
 }
 float radius=.0011+.0064*smoothstep(.001,.12,avg/max(.001,steps));
 float sh=0.;
 for(int i=0;i<20;i++){
 float d=sqrt((float(i)+.5)/20.);
 float z=texture2D(shadow,q.xy+radius*d*r).r;
 sh+=smoothstep(.00012,.0026,baseD-z-radius*d*(1.-NoL)*.84);
 r=rot*r;
 }
 return extent*(sh*.05);
}
void main(){
 if(below>.5&&wp.y<.001)discard;
 vec3 ink=base;
 ink*=hue;
 #ifdef PRINT
 vec4 b=texture2D(paint,tex*repeatMap); if(b.a<.015)discard; ink*=b.rgb;
 #endif
 vec3 N=normalize(n),L=normalize(mat3(viewMatrix)*key);
 vec3 V=normalize(mat3(viewMatrix)*(cameraPosition-wp));
 #ifdef MICRO
 vec3 wn=abs(N*mat3(viewMatrix));
 vec2 coords=(wn.y>.64?wp.xz:wn.x>wn.z?wp.zy:wp.xy)*tileRate;
 #ifdef ROOFTILE
 coords=tex*vec2(2.,1.3);
 #endif
 vec3 texel=texture2D(albedoRough,coords).rgb;
 ink*=texel.r;
 N=bump(N,(viewMatrix*vec4(wp,1.)).xyz,coords);
 #endif
 float d=dot(N,L),up=dot(N,mat3(viewMatrix)*vec3(0.,1.,0.));
 float NV=clamp(dot(N,V),0.,1.),rimBand=1.-NV;
 float shadeMap=occluded(d);
 float direct=(.635*smoothstep(-.096,.16,d)+.365*max(0.,d))*(1.-.96*shadeMap);
 float sky=.975+.043*up+.017*smoothstep(-.78,.02,d);
 vec3 dark=ink*fill*(vec3(.907,.902,.915)+shade*.161)*sky+shade*.019;
 vec3 bright=ink*gain*(.68+.32*air)+air*.009;
 vec3 col=mix(dark,bright,direct);
 #ifdef USE_INSTANCING
 // Extra grounding for small facades beyond the key's shadow frustum.
 col*=.843+.157*smoothstep(.0,1.36,wp.y);
 #endif
 col+=ink*vec3(.04,.019,.007)*max(0.,-up)*.72;
 float sunEdge=smoothstep(-.17,.48,d)*(1.-.68*shadeMap);
 float line=smoothstep(.495,.688,rimBand+.091*max(d,0.));
 if(detail>1.071&&detail<1.09){
 float tangent=smoothstep(.355,.58,rimBand)*smoothstep(.01,.32,d);
 line=1.23*tangent;
 }
 float wrap=smoothstep(.075,.91,rimBand)*.114;
 float fresnel=smoothstep(.79,.96,rimBand)*.089;
 float material=clamp(dot(ink,vec3(.28,.57,.15))*2.2,.34,1.);
 float spark=.035*smoothstep(.891,.997,dot(N,normalize(L+V)));
 col+=detail*material*rim*((.248*line+wrap+spark)*sunEdge+fresnel);
 if(detail>1.071&&detail<1.09){
    float faceSide=dot(N,vec3(sign(L.x),0.,0.));
    float side=smoothstep(.701,.852,faceSide+.11*rimBand)*(1.-.52*smoothstep(.314,.486,objectPos.z)*(1.-smoothstep(.085,.263,abs(objectPos.x))));
    float bottom=1.-smoothstep(-.53,-.365,objectPos.y);
    col=mix(col,ink*vec3(.936,.933,.928),.27);
    col+=rim*side*.119*(1.-smoothstep(.22,.64,NV)*.09);
    col=min(col,ink*.74+vec3(.431,.471,.451));
    col*=1.-bottom*.077;
 }
 #ifdef MICRO
 float rough=clamp(texel.g,.23,.98);
 #ifdef MIRROR
 float coverage=wet*(.33+.67*texel.b);
 rough=mix(rough,.22,coverage);
 vec4 reflectedPos=mirrorVP*vec4(wp,1.);
 vec2 coord=reflectedPos.xy/reflectedPos.w*.5+.5;
 vec3 delta=N*mat3(viewMatrix);
 vec2 specUV=clamp(coord+.026*delta.xz,0.,1.);
 vec3 pool=texture2D(reflected,specUV).rgb;
 float spread=.003*rough;
 pool=.48*pool+.26*(texture2D(reflected,specUV+vec2(0.,spread)).rgb+texture2D(reflected,specUV-vec2(0.,spread)).rgb);
 float F=.27+.68*pow(1.-NV,3.);
 col=mix(col*(1.-.19*coverage),pool,coverage*F);
 #endif
 vec3 bounce=micro(N,V,L,ink,rough);
 col+=air*min(bounce,vec3(.42))*(.32+.45*metallic)*(1.-shadeMap);
 #endif
 if(streetNight>.5) {
   for(int i=0;i<4;i++){
     vec3 dlight=localLamps[i]-wp;
     if(dlight.y>.0&&dlight.y<6.3){
       float spread=1.-smoothstep(.11,.76,length(dlight.xz)/(.21+dlight.y));
       float diffuse=max(0.,dot(N,normalize(mat3(viewMatrix)*dlight)));
       col+=ink*vec3(.40,.263,.095)*spread*(.16+.84*diffuse);
     }
   }
 }
 col=mix(col,ink,flatness)+light*ink;
 // Mild rolloff keeps the yellow shirt and warm highlights distinct.
 vec3 pp=max(col-vec3(.859),vec3(0.)); col-=pp*pp/(pp+vec3(.191));
 float dist=length(cameraPosition-wp);
 float mist=1.-exp(-max(0.,dist-7.)*fog);
 float alpha=1.;
 #ifdef PRINT
 alpha=b.a;
 #endif
 gl_FragColor=vec4(mix(col,haze,mist),alpha);
}`
const geometries = new Map()
function geo(k, fn) {
  if (!geometries.has(k)) geometries.set(k, fn())
  return geometries.get(k)
}
let mats, common, maps, textureSeed
export function pbr(base, kind = 'plaster', mirror = false) {
  const mat = surface(base, 0.08)
  const id = kind + ':' + mat.uuid + ':' + mirror
  if (!mats.has(id)) {
    if (!maps.has(kind)) maps.set(kind, textureSet(kind, textureSeed))
    const [albedo, normal] = maps.get(kind)
    const s = new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      defines: {
        ...mat.defines,
        MICRO: 1,
        ...(mirror ? { MIRROR: 1 } : {}),
        ...(kind === 'tile' ? { ROOFTILE: 1 } : {}),
      },
      uniforms: {
        ...mat.uniforms,
        albedoRough: { value: albedo },
        normalTex: { value: normal },
        tileRate: { value: kind === 'road' ? 0.153 : 0.362 },
        metallic: { value: kind === 'metal' ? 0.73 : 0 },
      },
    })
    mats.set(id, s)
  }
  return mats.get(id)
}
export function surface(color, detail = 1, light = 0, flatness = 0) {
  if (color?.isMaterial) return color
  const painted = !!color.isTexture
  let k = [painted ? color.uuid : color, detail, light, flatness].join(',')
  if (!mats.has(k)) {
    let m = new T.ShaderMaterial({
      defines: painted ? { PRINT: 1 } : {},
      vertexShader,
      fragmentShader,
      uniforms: {
        ...common,
        base: { value: rgb(painted ? '#ffffff' : color) },
        detail: { value: detail },
        light: { value: light },
        flatness: { value: flatness },
        paint: { value: painted ? color : null },
        repeatMap: { value: painted ? color.repeat : null },
      },
    })
    mats.set(k, m)
  }
  return mats.get(k)
}
export function mesh(p, g, k, ...xyz) {
  return place(p, new T.Mesh(g, surface(k)), ...xyz)
}
export const box = (p, x, y, z, w, h, d, k, r = 0.008, seg = 1) =>
  mesh(
    p,
    geo(['q', w, h, d, r, seg].join(), () =>
      r ? new RoundedBoxGeometry(w, h, d, seg, r) : new T.BoxGeometry(w, h, d),
    ),
    k,
    x,
    y,
    z,
  )
export function oval(p, x, y, z, w, h, d, k, s = 12) {
  let o = mesh(
    p,
    geo('o' + s, () => new T.SphereGeometry(1, s, Math.floor(s * 0.75))),
    k,
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
export function cylinder(p, x, y, z, a, b, h, k, s = 16) {
  return mesh(
    p,
    geo(['c', a, b, h, s].join(), () => new T.CylinderGeometry(a, b, h, s)),
    k,
    x,
    y,
    z,
  )
}
export const plane = (p, x, y, z, w, h, k) =>
  mesh(
    p,
    geo(['p', w, h].join(), () => new T.PlaneGeometry(w, h)),
    k,
    x,
    y,
    z,
  )
export function ring(p, x, y, z, r, t, k) {
  return mesh(
    p,
    geo(['r', r, t].join(), () => new T.TorusGeometry(r, t, 7, 28)),
    k,
    x,
    y,
    z,
  )
}
export function rod(p, a, b, r, k) {
  let dir = b.clone().sub(a),
    o = cylinder(p, 0, 0, 0, r, r, dir.length(), k, 9)
  o.position.copy(a).lerp(b, 0.5)
  o.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize())
  return o
}
export function mark(p, x, z, w, d, str = 0.35) {
  const k = 'contact' + str
  if (!mats.has(k)) {
    let map = canvas(96, 96, (c) => {
      let g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
      g.addColorStop(0, '#321d29')
      g.addColorStop(0.5, '#30172e80')
      g.addColorStop(1, '#39192500')
      c.fillStyle = g
      c.fillRect(0, 0, 96, 96)
    })
    mats.set(
      k,
      new T.MeshBasicMaterial({ map, transparent: true, opacity: str, depthWrite: false }),
    )
  }
  let o = plane(p, x, 0.009, z, w, d, mats.get(k))
  o.rotation.x = -Math.PI / 2
  o.layers.set(1)
  return o
}
// Work directly in display RGB. Grade once at the end.
export function studio(w, h, mood = 'rumah', settings = {}) {
  if (!climates[mood]) throw Error('Unknown light ' + mood)
  let [key, air, shade, rim, haze, fog, gain, fill] = climates[mood]
  let world = new T.Scene(),
    eye = new T.PerspectiveCamera(40, w / h, 0.09, 275),
    sun = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 42)
  world.background = rgb({ malam: '#353d6d', hujan: '#9daaba', siang: '#c5dfef' }[mood] || haze)
  eye.layers.enable(1)
  eye.layers.enable(2)
  let make = (a, b) =>
    new T.WebGLRenderTarget(a, b, { depthTexture: new T.DepthTexture(a, b, T.UnsignedIntType) })
  let depth = make(2048, 2048),
    frame = make(Math.round(w * (settings.aa || 1.25)), Math.round(h * (settings.aa || 1.25))),
    override = new T.MeshDepthMaterial(),
    m = new T.Matrix4()
  frame.samples = settings.msaa ?? 4
  let dir = V(...(settings.sun || key)).normalize()
  sun.position.copy(dir).multiplyScalar(18)
  sun.position.y += 1.76
  sun.position.z += settings.sunZ ?? -2.35
  sun.lookAt(0, 1.76, settings.sunZ ?? -2.35)
  sun.updateMatrixWorld()
  m.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)
  common = {}
  textureSeed = settings.seed ?? 20262
  maps = new Map()
  mats = new Map()
  for (let [k, value] of Object.entries({
    key: dir,
    air: rgb(air),
    shade: rgb(shade),
    rim: rgb(rim),
    haze: rgb(haze),
    fog:
      settings.fog ??
      (settings.street ? (mood === 'hujan' ? 0.017 : mood === 'malam' ? 0.008 : 0.0087) : fog),
    gain: settings.gain ?? gain,
    fill: settings.fill ?? fill,
    projectSun: m,
    shadow: depth.depthTexture,
  }))
    common[k] = { value }
  const fx = effects(w, h, world, eye, mood, settings, common, frame)
  const managedMaps = maps
  const post = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const uniforms = {
    ...fx.uniforms,
    src: { value: frame.texture },
    depthMap: { value: frame.depthTexture },
    focus: { value: 5 },
    dof: { value: settings.dof ?? (settings.street ? 0.43 : 1) },
    lines: { value: settings.lines ?? 0.74 },
    unit: { value: new T.Vector2(1 / 576, 1 / 1024) },
  }
  post.add(
    new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms,
        vertexShader: 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `
 varying vec2 uv0;uniform sampler2D src,depthMap;uniform vec2 unit;uniform float focus,dof,lines;
 ${gradeGLSL}
 float Z(vec2 uv){return .09*275./(275.-texture2D(depthMap,uv).x*(275.-.09));}
 void main(){
 vec2 uv=uv0;float z=Z(uv);
 float blur=clamp((abs(z-focus)-.74)*1.15,0.,4.3)*dof;
 vec3 base=texture2D(src,uv).rgb, soft=base;
 float edge=0.,ao=0.,weight=1.;
 vec2 r=vec2(.7071,.7071);
 mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
 for(int i=0;i<16;i++){
 vec2 d=r*unit;
 float k=sqrt((float(i)+.5)/16.);
 vec2 offset=uv+d*max(.64,blur)*k;
 float m=Z(offset);
 float w=1.-smoothstep(.64,1.85,z-m)*smoothstep(.3,1.2,blur);
 soft+=texture2D(src,offset).rgb*w; weight+=w;
 if(i<10){
 vec2 dims=vec2(textureSize(depthMap,0));
 vec2 center=(floor(uv*dims)+.5)/dims;
 vec2 dd=round(d*.85*dims)/dims;
 float key=Z(center+dd)-z;
 float invK=Z(center-dd)-z;
 edge+=smoothstep(.015,.086,min(abs(key),abs(key+invK)*.7))*(1.-.84*smoothstep(7.1,12.,z));
 float delta=z-Z(uv+d*mix(2.,8.,k));
 ao+=smoothstep(.035,.161,delta)*(1.-smoothstep(.25,.91,delta));
 }

 r=rot*r;
 }
 vec3 col=mix(base,soft/weight,.84+.16*smoothstep(.25,1.4,blur));
 col*=1.-min(.422,lines*.108*edge)*(1.-smoothstep(.37,1.96,blur))-.0126*ao;

 col=mix(col,col*vec3(.922,.902,.873),.96*smoothstep(4.8,11.3,z));
 col=mix(col,vec3(.414,.359,.413),.035);
 col*=1.011-.092*dot(uv-.5,uv-.5);
 gl_FragColor=vec4(finishColor(col,uv,z),1.);
 }`,
      }),
    ),
  )
  return {
    world,
    eye,
    render(renderer, focus) {
      uniforms.focus.value = focus
      world.overrideMaterial = override
      renderer.setRenderTarget(depth)
      renderer.render(world, sun)
      world.overrideMaterial = null
      fx.prepare(renderer)
      renderer.setRenderTarget(frame)
      renderer.render(world, eye)
      fx.after(renderer)
      renderer.setRenderTarget(null)
      renderer.render(post, flat)
    },
    dispose() {
      world.traverse((a) => {
        if (
          a.geometry?.userData.local ||
          a.geometry?.type === 'TubeGeometry' ||
          a.geometry?.type === 'CircleGeometry'
        )
          a.geometry.dispose()
        if (a.isInstancedMesh) a.dispose()
        if (a.material && !a.material.isMaterial) return
        if (a.material?.map) a.material.map.dispose()
        a.material?.uniforms?.paint?.value?.dispose()
        a.material?.dispose()
      })
      fx.dispose()
      managedMaps.forEach((set) => set.forEach((t) => t.dispose()))
      post.children[0].material.dispose()
      post.children[0].geometry.dispose()
      depth.dispose()
      frame.dispose()
      override.dispose()
    },
  }
}
