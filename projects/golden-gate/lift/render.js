import {liftStart,liftEnd} from '../construction/timeline.js'
import * as T from '../../../engine/renderer/three.js'
import {steel} from './steel.js'
import {crew} from './crew.js'
import {shot,seat} from './motion.js'
import {bay, loadBay, fullPass} from './bay.js'

// Instance-space metres keep surface wear attached to a moving section.
async function loadSurfaces(){
  const loader=new T.TextureLoader()
  const [rust,grain]=await Promise.all(['steel','timber'].map(async id=>{
    const t=await loader.loadAsync('bay/'+id+'.webp')
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
    return t
  }))
  return surfaces(rust,grain)
}
function surfaces(rust,grain){
  const lit=(color,roughness=.68,metalness=.02,vertexColors=false)=>
    new T.MeshStandardMaterial({color,roughness,metalness,vertexColors})
  const metal=lit(0xffffff,.58,.16), timber=lit(0xffffff,.9)
  for(let [material,map] of [[metal,rust],[timber,grain]]){
    material.customProgramCacheKey=()=>map===rust?'millscale':'wood'
    material.onBeforeCompile=s=>{
      s.uniforms.grit={value:map}
      s.vertexShader='varying vec3 localP; varying vec3 localN; varying vec3 edge; varying vec3 halfSize;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
        edge=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        halfSize=.5*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        localP=(instanceMatrix*vec4(position,1.)).xyz;
        localN=normalize(mat3(instanceMatrix)*normal);
        #else
        edge=vec3(0.);
        halfSize=vec3(1.);
        localP=position;
        localN=normal;
        #endif
      `)
      s.fragmentShader='uniform sampler2D grit; varying vec3 localP; varying vec3 localN; varying vec3 edge; varying vec3 halfSize;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 n=abs(localN);
        vec2 coord=n.y>max(n.z,n.x)?localP.xz:n.x>n.z?localP.zy:localP.xy;
        vec3 margin=halfSize-abs(edge);
        vec2 uvEdge=n.y>max(n.z,n.x)?margin.xz:n.x>n.z?margin.zy:margin.xy;
        float lip=min(uvEdge.x,uvEdge.y);
        float polish=1.-smoothstep(0.,.007,lip);
      `+(map===rust?`
        vec3 wear=texture2D(grit,coord*vec2(.44,.237)).rgb;
        float stain=texture2D(grit,coord*.068).g;
        float chip=texture2D(grit,coord*vec2(1.6,.96)).b;
        float patina=smoothstep(.21,.69,wear.g+.22*chip);
        float streak=texture2D(grit,coord*vec2(2.21,.12)).b;
        float wearAmt=.21+.26*patina+.32*chip+.34*stain+.125*streak;
        diffuseColor.rgb*=wearAmt*(1.-.46*exp(-20.*max(0.,lip)));
        diffuseColor.rgb+=vec3(.154,.096,.046)*polish*(.3+chip);
        diffuseColor.rgb*=1.-.16*smoothstep(.76,.975,stain+wear.g*.22);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.066,.041,.023),.22*smoothstep(.64,.93,1.-chip));
        float speck=texture2D(grit,coord*vec2(1.82,3.8)).g;
        float wearLine=texture2D(grit,coord*vec2(4.12,.197)).b;
        float abrasion=smoothstep(.43,.86,1.-chip+.12*(1.-wear.g));
        float edgeMark=polish*smoothstep(.48,.8,speck);
        vec3 steel=vec3(.121,.083,.063)*(.6+speck);
        diffuseColor.rgb*=.94+.493*(speck-.61)+.23*(wearLine-.52);
        diffuseColor.rgb=mix(diffuseColor.rgb,steel,.56*edgeMark+.092*abrasion);
        wear.r+=.55*speck+.36*wearLine;
      `:`
        vec3 wear=texture2D(grit,coord.yx*vec2(.522,.173)).rgb;
        diffuseColor.rgb*=.093+2.82*wear.r;
        diffuseColor.rgb*=.66+.34*smoothstep(0.,.011,lip)+.24*polish;
        diffuseColor.rgb*=mix(1.,.47,step(.9,abs(localN.x)));
      `)).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
        vec3 a=cross(dy,normal),b=cross(normal,dx);
        float det=dot(dx,a);
        vec3 grad=dFdx(wear.r)*a+dFdy(wear.r)*b;
        normal=normalize(abs(det)*normal-sign(det)*grad*.00226);
      `)
    }
  }
  function plate(color){
    const paint=lit(color,.54,.21)
    paint.onBeforeCompile=metal.onBeforeCompile
    paint.customProgramCacheKey=metal.customProgramCacheKey
    return paint
  }
  function fabric(c,r=.88){
    const material=lit(c,r,.015,true)
    material.onBeforeCompile=s=>{
      s.uniforms.fiber={value:grain}
      s.vertexShader='varying vec3 pattern;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\npattern=position;')
      s.fragmentShader='uniform sampler2D fiber; varying vec3 pattern;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 fuv=vec2(pattern.x-.52*pattern.z,pattern.y+.21*pattern.x);
        float stain=texture2D(fiber,fuv*1.47).r;
        float thread=texture2D(fiber,fuv*.38).g;
        diffuseColor.rgb*=.43+stain*1.28+thread*.73;
      `)
    }
    return material
  }
  return {metal,timber,splice:plate(0x81351e),flange:plate(0x96391e),rivet:lit(0xffffff,.44,.23),wire:lit(0xffffff,.5,.21),
    black:lit(0x292724,.52,.28),hemp:lit(0x8d693e),
    skin:lit(0xb07149,.76),hair:lit(0x31221c),shadow:lit(0x572d1f),
    hat:lit(0x976036,.39,.09),boot:lit(0x44352b,.6),sole:lit(0x201e19),
    brass:lit(0xc38b43,.43,.6),glove:lit(0x9e7647),tool:lit(0x5c574c,.45,.64),
    lace:lit(0xa58d68),shirt:fabric(0x606f7a),cuff:fabric(0x88969a),
    pants:fabric(0x66553f),seam:lit(0x837056),belt:lit(0x48291b,.5),
    strap:lit(0x705238),stitch:lit(0x536169)}
}

// Composite the linear, antialiased foreground with a separately exposed
// landscape. Depth-aware occlusion gives small seams and rivets contact.
const grade=`
varying vec2 st;
uniform sampler2D farColor,farDepth,mist,frame,depth;
uniform vec2 pixel;
uniform vec3 direction;
uniform mat4 viewRay;
uniform float exposure,soft;
float noise(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
float dist(vec2 p){
  float z=texture2D(depth,p).r;
  return .2/(1.-z*(1.-.2/320.));
}
vec3 film(vec3 v){
  v=max(vec3(0.),v);
  return pow(clamp(v*(1.76*v+.094)/(v*(1.65*v+.61)+.17),0.,1.),vec3(.45455));
}
float contact(float d){
  float occ=0.;
  vec2 duv=pixel*clamp(.017/pixel.y,11.,26.);
  for(int i=0;i<12;i++){
    float r=(float(i)+1.)/12.;
    float a=float(i)*2.39996;
    vec2 delta=vec2(cos(a),sin(a))*r*r*duv;
    float f=(d-dist(st+delta))/d;
    occ+=smoothstep(.00068,.0041,f)*(1.-smoothstep(.016,.065,f));
  }
  return max(.18,1.-1.19*occ/12.);
}
vec3 land(){
  vec3 ray=(viewRay*vec4(st*2.-1.,.5,1.)).xyz;
  float z=texture2D(farDepth,st).r;
  float d=30./(1.-z*(1.-30./26000.))*length(ray);
  vec3 dir=normalize(ray);
  if(dir.y<-.001)d=min(d,-direction.y/dir.y);
  vec3 c=texture2D(farColor,st).rgb;
  if(soft>0.){
    vec2 b=pixel*soft;
    c*=.28;
    c+=.12*(texture2D(farColor,st+vec2(b.x,0.)).rgb+texture2D(farColor,st-vec2(b.x,0.)).rgb);
    c+=.12*(texture2D(farColor,st+b*vec2(.5,.867)).rgb+texture2D(farColor,st-b*vec2(.5,.867)).rgb);
    c+=.12*(texture2D(farColor,st+b*vec2(-.5,.867)).rgb+texture2D(farColor,st-b*vec2(-.5,.867)).rgb);
  }
  vec4 cloud=texture2D(mist,st);
  float warm=pow(max(dot(normalize(vec3(.76,.36,-.58)),dir),0.),6.);
  vec3 air=mix(vec3(.626,.706,.751),vec3(.98,.852,.85),warm);
  float haze=(1.-exp(-d*.000233))*(1.-smoothstep(18000.,25300.,d));
  c=mix(c,air,haze);
  return c*(1.-cloud.a)+cloud.rgb;
}
void main(){
  vec4 color=texture2D(frame,st);
  vec3 c=vec3(0.);
  if(color.a<1.)c=land()*(1.-color.a);
  if(color.a>0.){
    float d=dist(st);
    vec3 obj=color.rgb/color.a;
    obj*=contact(d);
    obj=film(obj*exposure);
    obj=mix(obj,vec3(.679,.753,.81),smoothstep(2.,289.,d)*.36);
    c+=obj*color.a;
  }
  float l=dot(c,vec3(.27,.64,.09));
  c=mix(vec3(l),c,.79);
  c=c*vec3(1.027,1.014,1.)+vec3(.023,.028,.036)-.045*l;
  c*=1.-.455*dot(st-.5,st-.5);
  c+=(noise(gl_FragCoord.xy)-.5)*.023;
  gl_FragColor=vec4(c,1.);
}
`
// Standalone export and direct seeks use the same construction order as
// idle preparation. Finish the remaining steps before drawing the first pose.
export function finish(steps){
  let step
  do{step=steps.next()}while(!step.done)
  return step.value
}
export function prewarm(steps,schedule){
 let queued=false
 function run(){
   if(!steps)return
   if(steps.next().done)steps=null
   else schedule(run)
 }
 return t=>{
   if(!steps)return
   if(t>=liftStart&&t<liftEnd){
     finish(steps)
     steps=null
   }else if(!queued&&t>=21.74&&t<31.04){
     queued=true
     schedule(run)
   }
 }
}

// The chapter and the standalone player share the same model and motion.
export async function createScene(canvas){
  const [m,env]=await Promise.all([loadSurfaces(),loadBay()])
  return finish(sceneFor(canvas,m,env))
}

export function sharedScene(canvas,renderer,u,ridges){
  if(!ridges)throw Error('Terrain unavailable for the lift')
  const env=bay(ridges,u.waves.value,u.shore.value,u.clouds.value,u.scrub.value,u.outcrop.value,u.bluff.value)
  return sceneFor(canvas,surfaces(u.steel.value,u.timber.value),env,renderer)
}

function* sceneFor(canvas,m,environment,shared){
  const env=yield* environment
  yield
  const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'})
  if(!gl)throw Error('WebGL 2 unavailable')
  const renderer=shared||new T.WebGLRenderer({canvas,context:gl,powerPreference:'high-performance'})
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.2,320)
  const move=yield* steel(scene,m)
  yield
  const pose=yield* crew(scene,m)
  const key=new T.DirectionalLight(0xffedce,6.41)
  const bounce=new T.HemisphereLight(0xcbdffb,0xd6a87a,.713)
  const fill=new T.DirectionalLight(0xffdcbc,.73)
  fill.position.set(.62,.41,.82)
  scene.add(key,key.target,bounce,fill)
  key.castShadow=true
  key.shadow.mapSize.set(2048,2048)
  key.shadow.bias=-.000018
  key.shadow.normalBias=.009
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  const half=renderer.extensions.has('EXT_color_buffer_float')
  const frame=new T.WebGLRenderTarget(1,1,{
    samples:Math.min(4,renderer.capabilities.maxSamples),
    type:half?T.HalfFloatType:T.UnsignedByteType,
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  canvas.addEventListener('webglcontextlost',()=>{
    frame.dispose()
    env.dispose()
  })
  const u={frame:{value:frame.texture},depth:{value:frame.depthTexture},farColor:{value:env.water},farDepth:{value:env.depth},
    mist:{value:env.mist},viewRay:{value:new T.Matrix4()},direction:{value:new T.Vector3()},
    pixel:{value:new T.Vector2()},exposure:{value:1.06},soft:{value:0}}
  const post=fullPass(u,grade)
  let W,H
  function resize(w,h,quality=1){
    const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3100000/(w*h)))*quality
    W=shared?canvas.width:Math.max(1,Math.round(w*ratio))
    H=shared?canvas.height:Math.max(1,Math.round(h*ratio))
    cam.aspect=w/h
    u.pixel.value.set(1/W,1/H)
    if(!shared)renderer.setSize(W,H,false)
    frame.setSize(W,H)
    env.resize(W,H)
  }
  function draw(t,mode){
    const {eye,aim,fov,view}=shot(t,mode,cam.aspect)
    u.soft.value=(view===1?1.32:view===4?1.62:view===3?.75:.41)*Math.min(W/1180,1.85)
    cam.position.fromArray(eye);cam.lookAt(...aim)
    cam.clearViewOffset()
    cam.fov=fov
    // Leave room for the main playhead's caption, especially when the
    // signalman is standing at the left end of the landing stage.
    if(shared){
      const phone=cam.aspect<.82,shiftX=phone?0:view===1?.164:view===6?.111:view===4?.104:.065
      const shiftY=phone?(view===1?.064:.098):view===1?.078:.036
      cam.setViewOffset(W,H,-W*shiftX,H*shiftY,W,H)
    }
    cam.updateProjectionMatrix()
    move(t);pose(t)
    const size=view===2?41:view===5?21:view===3?15:view===4?2.95:view===6?5.2:9.4
    const shadow=key.shadow.camera
    key.target.position.set(...aim)
    key.position.copy(key.target.position).addScaledVector(env.sun,96)
    Object.assign(shadow,{left:-size,right:size,bottom:-size,top:size,near:18,far:188})
    shadow.updateProjectionMatrix()
    env.render(renderer,cam,t)
    renderer.shadowMap.needsUpdate=true
    renderer.setRenderTarget(frame);renderer.render(scene,cam)
    u.viewRay.value.copy(cam.matrixWorld).setPosition(0,0,0).multiply(cam.projectionMatrixInverse)
    u.direction.value.set(0,seat+cam.position.y,0)
    renderer.setRenderTarget(null);renderer.render(post,cam)
  }
  // On browsers with parallel compilation, queue the shaders during an
  // idle frame. Direct links may have rendered the shot already.
  if(shared&&window.requestIdleCallback&&gl.getExtension('KHR_parallel_shader_compile')){
    requestIdleCallback(()=>{
      if(W||gl.isContextLost())return
      const previous=renderer.getRenderTarget()
      try{
        renderer.setRenderTarget(frame)
        renderer.compile(scene,cam)
        renderer.compile(env.scene,cam)
      }finally{renderer.setRenderTarget(previous)}
      renderer.compile(post,cam)
    })
  }
  return {resize,draw,cam}
}
