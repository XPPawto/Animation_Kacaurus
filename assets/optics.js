// Auxiliary passes work in display RGB, as do the cel materials.
import * as T from 'three'

export const quadVS = 'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}'
const vec = (...a) => new T.Vector3(...a)
export function effects(w, h, world, eye, mode, config, common, frame) {
  const night = mode === 'malam',
    wet = mode === 'hujan',
    street = config.street
  const mirrorAmount = street ? (config.reflections ?? (wet ? 0.65 : 0)) : 0
  const bloom = config.bloom ?? (night ? 0.67 : wet ? 0.32 : 0.29)
  const volume = config.volume ?? (night ? 0.93 : street ? 0.52 : 0.16)
  const uniforms = {},
    set = (key, value) => (uniforms[key] = { value })
  const tex = [],
    materials = []
  function target(scale, depth = false) {
    const rt = new T.WebGLRenderTarget(
      Math.max(1, Math.round(w * scale)),
      Math.max(1, Math.round(h * scale)),
      { depthBuffer: depth },
    )
    tex.push(rt)
    return rt
  }
  const reflection = mirrorAmount > 0 ? target(config.mirrorScale ?? 0.55, true) : null
  const mirror = eye.clone(),
    refVP = new T.Matrix4()
  common.mirrorVP = { value: refVP }
  common.reflected = { value: reflection?.texture ?? null }
  common.wet = { value: mirrorAmount }
  common.below = { value: 0 }
  const glow = bloom ? target(0.35) : null,
    blur = bloom ? target(0.35) : null
  const quad = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const color = new T.Color(),
    emitMat = new T.ShaderMaterial({
      uniforms: {
        tint: { value: color },
        depth0: { value: frame.depthTexture },
        res: { value: new T.Vector2(glow?.width, glow?.height) },
      },
      vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform sampler2D depth0;uniform vec2 res;uniform vec3 tint;void main(){if(gl_FragCoord.z>texture2D(depth0,gl_FragCoord.xy/res).r+.000035)discard;gl_FragColor=vec4(tint,1.);}',
      depthTest: false,
      depthWrite: false,
    })
  emitMat.onBeforeRender = (_renderer, _world, _camera, _geo, o) => {
    const u = o.material.uniforms
    color.copy(u.base.value).multiplyScalar(Math.min(1, u.light.value * 1.7))
    emitMat.uniformsNeedUpdate = true
  }
  const blurMat = new T.ShaderMaterial({
    uniforms: { src: { value: null }, stepUV: { value: new T.Vector2() } },
    vertexShader: quadVS,
    depthTest: false,
    fragmentShader:
      'varying vec2 uv0;uniform sampler2D src;uniform vec2 stepUV;void main(){vec3 c=vec3(0.);for(int i=-6;i<=6;i++){float f=float(i);c+=texture2D(src,uv0+f*stepUV).rgb*exp(-.095*f*f);}gl_FragColor=vec4(c*.1745,1.);}',
  })
  const plane = new T.PlaneGeometry(2, 2)
  quad.add(new T.Mesh(plane, blurMat))
  materials.push(emitMat, blurMat)
  set('glowTex', glow?.texture ?? null)
  set('glowStrength', bloom)
  set('volumeStrength', volume)
  set('weather', night ? 2 : wet ? 1 : 0)
  set('gradeStrength', config.gradeStrength ?? 1)
  set('inverseVP', new T.Matrix4())
  set('camOrigin', eye.position)
  set(
    'lamps',
    Array.from({ length: 4 }, () => vec(0, -99, 0)),
  )
  common.localLamps = uniforms.lamps
  common.streetNight = { value: night && street ? 1 : 0 }
  set('sunDepth', common.shadow.value)
  set('sunVP', common.projectSun.value)
  set('sunDir', common.key.value)
  const lightList = []
  let indexed = false
  return {
    uniforms,
    prepare(renderer) {
      eye.updateMatrixWorld()
      const u = uniforms
      u.inverseVP.value.multiplyMatrices(eye.matrixWorld, eye.projectionMatrixInverse)
      if (!indexed)
        world.traverse((o) => {
          if (o.material?.uniforms?.light?.value > 0.18 && !o.isInstancedMesh) {
            o.layers.enable(3)
            if (o.userData.lantern) lightList.push(o.getWorldPosition(vec()))
          }
        })
      indexed = true
      for (let i = 0; i < Math.min(lightList.length, 4); i++) u.lamps.value[i].copy(lightList[i])
      if (reflection && world.userData.water && eye.position.y > 0.01) {
        // Reflect the entire camera basis about y=0. Re-project in world space on the road.
        const at = eye.getWorldDirection(vec()).add(eye.position)
        at.y = -at.y
        mirror.position.copy(eye.position)
        mirror.position.y *= -1
        mirror.up.set(0, 1, 0).applyQuaternion(eye.quaternion)
        mirror.up.y *= -1
        mirror.lookAt(at)
        mirror.updateMatrixWorld()
        mirror.projectionMatrix.copy(eye.projectionMatrix)
        refVP.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
        mirror.layers.set(0)
        mirror.layers.enable(1)
        common.below.value = 1
        renderer.setRenderTarget(reflection)
        renderer.render(world, mirror)
        common.below.value = 0
      }
    },
    after(renderer) {
      if (!glow) return
      const mask = eye.layers.mask,
        bg = world.background
      world.background = null
      world.overrideMaterial = emitMat
      eye.layers.set(3)
      renderer.setRenderTarget(glow)
      renderer.render(world, eye)
      world.background = bg
      world.overrideMaterial = null
      eye.layers.mask = mask
      for (const [a, b, x, y] of [
        [glow, blur, 1, 0],
        [blur, glow, 0, 1],
      ]) {
        blurMat.uniforms.src.value = a.texture
        blurMat.uniforms.stepUV.value.set(x / a.width, y / a.height)
        renderer.setRenderTarget(b)
        renderer.render(quad, camera)
      }
    },
    dispose() {
      tex.forEach((a) => a.dispose())
      materials.forEach((a) => a.dispose())
      plane.dispose()
    },
  }
}

export const gradeGLSL = `
uniform vec3 camOrigin,sunDir,lamps[4];
uniform mat4 inverseVP,sunVP;
uniform float glowStrength,volumeStrength,weather,gradeStrength;
uniform sampler2D glowTex,sunDepth;
vec3 scatter(vec2 uv){
 if(volumeStrength<=.0)return vec3(0.);
 vec4 endp=inverseVP*vec4(uv*2.-1.,texture2D(depthMap,uv).x*2.-1.,1.);
 vec3 v=endp.xyz/endp.w-camOrigin;
 float reach=min(length(v),26.), stepD=reach/20.;
 vec3 ray=normalize(v),p=camOrigin+ray*(stepD*.5);
 vec3 cc=vec3(0.);
 float phase=.26+.74*pow(max(0.,dot(ray,sunDir)),4.);
 for(int i=0;i<20;i++){
   if(weather>1.5){
    for(int j=0;j<4;j++){
     vec3 delta=lamps[j]-p;
     if(delta.y>0.&&delta.y<6.15){
       float r=.19+.49*delta.y;
       float cone=1.-smoothstep(.12*r,r,length(delta.xz));
       cc+=vec3(1.,.69,.34)*(.213*cone/(1.+.35*delta.y*delta.y))*stepD;
     }
    }
   }else{
     vec3 q=(sunVP*vec4(p,1.)).xyz*.5+.5;
     vec2 d=abs(q.xy-.5);
     float wt=1.-smoothstep(.39,.49,max(d.x,d.y));
     float vis=smoothstep(-.001,.003,texture2D(sunDepth,q.xy).x-q.z);
     cc+=wt*vis*stepD*phase*(weather>.5?vec3(.011,.013,.017):vec3(.014,.011,.006));
   }
   p+=stepD*ray;
 }
 return cc*volumeStrength;
}
vec3 finishColor(vec3 col,vec2 uv,float z){
 vec3 glow=vec3(0.);
 if(glowStrength>.0){
  vec3 a=texture2D(glowTex,uv).rgb;
  glow=sqrt(max(a,vec3(0.)))*.63*glowStrength;
 }
 col+=glow+scatter(uv);
 float grey=dot(col,vec3(.213,.715,.072));
 vec3 shadow=weather>1.5?vec3(.051,.037,.078):weather>.5?vec3(.042,.045,.061):vec3(.031,.027,.042);
 vec3 hi=weather>1.5?vec3(1.,.949,.91):weather>.5?vec3(.976,.992,1.):vec3(1.,.982,.947);
 vec3 tint=mix(vec3(grey),col,weather>.5&&weather<1.5?.933:1.014);
 tint=tint*hi+shadow*(1.-smoothstep(.0,.56,grey));
 vec3 d=max(tint-.84,vec3(0.));
 tint-=d*d/(d+.211);
 // Open up the middle values while preserving the black hair and the lamp cores.
 float lift=smoothstep(.0,.36,grey)*(1.-smoothstep(.76,1.,grey));
 tint+=vec3(.021,.028,.032)*lift*(weather>1.5?.72:1.);
 return mix(col,tint,gradeStrength);
}
`
