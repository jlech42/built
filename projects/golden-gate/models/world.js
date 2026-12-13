import {remnant} from './remnant.js'
import {sag} from '../construction/span.js'
import {directedView} from '../lift/motion.js'
import {onScreen,liftTime,liftStart} from '../construction/timeline.js'
import * as T from '../../../engine/renderer/three.js'
import {insert,recordedInsert} from '../../../engine/renderer/insert.js'
import {landscape,daylight} from './bay.js'
import {build,progress,mix,clamp,ease} from './model.js?v=2'
import {dimensions} from '../interface/dimensions.js'
import {compose,titleStart,titleEnd} from '../cinematography/cinematography.js'
import {garage} from '../construction/coachwork.js'
import {wardrobe,walking} from '../construction/figures.js'
import {animateBatch} from './batches.js'
import {masonry} from './fort.js'
const world=document.querySelector('#world'),guides=document.querySelector('#guides')
const cam=new T.PerspectiveCamera(34,1,.65,31500),scene=new T.Scene(),canvas=document.createElement('canvas')
const project=(x,y,z=0)=>{let p=new T.Vector3(x,y,z).project(cam);return [(p.x+1)*W/2,(1-p.y)*H/2]}
const {parts,movers,boats=[],steam}=build()
const focus=new T.Vector3(),morning=new T.Vector3(.164,.413,-.94).normalize()
let W,H,last,render,resize,detail,recording,paused=false

function position(t,mode,match){
 cam.userData.title=mode==='title'
 cam.userData.galleries=!mode&&!match&&W>=H&&t>=26.2&&t<liftStart
 cam.clearViewOffset()
 cam.fov=34;cam.near=.65
 if(match){
   focus.fromArray(match.aim)
   cam.position.fromArray(match.eye)
   cam.lookAt(...match.aim);cam.rotateZ(match.tilt||0)
   cam.fov=match.fov
   cam.setViewOffset(W,H,(match.offX||0)*W,(match.offY||0)*H,W,H)
   cam.updateMatrixWorld()
   return [Math.min(.55,project(-1280,0)[1]/H),0,match.aim[0],cam.position.distanceTo(new T.Vector3(...match.aim)),match.aim[1]]
 }
 let [x,y,d,theta,h,sx,sy,z,fov]=compose(t,mode,W/H)
 cam.fov=fov;cam.near=d<2?.041:d<45?.16:.65
 cam.focus=Math.hypot(d,h-y)
 cam.position.set(x+d*Math.cos(theta),h,z+d*Math.sin(theta))
 focus.set(x,y,z)
 cam.lookAt(x,y,z);cam.setViewOffset(W,H,(.5-sx)*W,(.5-sy)*H,W,H)
 cam.updateMatrixWorld()
 // Keep the distant waterline behind the foot of the Marin pier.
 let edge=project(-1280,0)[1]/H
 return [Math.min(.56,edge-.013),theta,x,d,y]
}
// Extra motion channels stretch the vertical part of a hoist line and rotate
// the spokes on a spinning wheel. Static instances keep the fast path.
function transform(ma,i,v){
 if(v[3]!==undefined||v[4]!==undefined){
   const c=Math.cos(v[4]||0),s=Math.sin(v[4]||0),sy=v[3]??1,sx=v[5]??1
   const yaw=v[6]||0,cy=Math.cos(yaw),sn=Math.sin(yaw)
   for(let j=i;j<=i+12;j+=4){
     const x=ma[j]*sx,y=ma[j+1]*sy
     let X=c*x-s*y,Z=ma[j+2]
     ma[j]=cy*X+sn*Z;ma[j+1]=s*x+c*y;ma[j+2]=-sn*X+cy*Z
   }
 }
 ma[i+12]+=v[0];ma[i+13]+=v[1];ma[i+14]+=v[2]
}
function webgl(gl){
 const r=new T.WebGLRenderer({canvas,context:gl,antialias:false,alpha:false,powerPreference:'high-performance'})
 r.autoClear=false
 r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xffedd1,4.6)
 const bounce=new T.HemisphereLight(0xc1d6fa,0xe4ab81,.89)
 const fill=new T.DirectionalLight(0xffe4c8,.38)
 fill.position.set(-.39,.47,-.8)
 scene.add(sun,bounce,fill,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 const env=landscape(scene,r,sun,()=>{last=null})
 const crown=new T.IcosahedronGeometry(.5,1)
 const p=crown.getAttribute('position')
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const s=1+.16*Math.cos(x*18+z*5)*Math.sin(y*27-z*14)+.091*Math.cos(z*32-y*18)
   p.setXYZ(i,x*s,y*s,z*s)
 }
 crown.computeVertexNormals()
 // For a beam pointing south (+X), local +Z points down.
 const catchNet=new T.PlaneGeometry(1,1,12,6)
 const mesh=catchNet.getAttribute('position')
 for(let i=0;i<mesh.count;i++)mesh.setZ(i,sag(2*mesh.getX(i),2*mesh.getY(i)))
 catchNet.computeVertexNormals()
 const torn=remnant()
 let geometry={catchNet,torn,button:new T.SphereGeometry(.5,48,24),...garage(),...wardrobe(),masonry:masonry(),crown,cube:new T.BoxGeometry(),pipe:new T.CylinderGeometry(.5,.5,1,14),
   ring:new T.CylinderGeometry(.5,.5,1,28),rod:new T.CylinderGeometry(.5,.5,1,7),
   ball:new T.SphereGeometry(.5,9,6),disc:new T.SphereGeometry(.5,7,4),stone:new T.DodecahedronGeometry(.5,0),
   taper:new T.CylinderGeometry(.41,.5,1,12),
   bow:new T.CylinderGeometry(.50,.42,1,18),lamp:new T.SphereGeometry(.5,12,6)
 }
 const batches=new Map()
 for(let p of parts){
   let shape=p.shape||(p.round?'pipe':'cube')
   let kind=p.kind||'steel'
   let id=shape+'-'+kind
   if(!batches.has(id))batches.set(id,{shape,kind,parts:[]})
   const b=batches.get(id)
   p.rgb=new T.Color(p.c).toArray()
   b.parts.push(p)
 }
 for(const b of batches.values()){
   const m=b.mesh=new T.InstancedMesh(geometry[b.shape],env.finish(b.kind),b.parts.length)
   if(b.kind==='visitor'){
     m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
     m.customDepthMaterial.onBeforeCompile=shader=>walking(shader,env.walk,false)
   }
   m.frustumCulled=false
   m.receiveShadow=m.castShadow=b.kind!=='net'&&b.kind!=='manila'&&b.kind!=='contact'
   m.setColorAt(0,new T.Color())
   m.instanceColor.setUsage(T.DynamicDrawUsage);m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   b.update=animateBatch(m,b.parts,transform)
   b.parts=null
   scene.add(m)
 }
 resize=()=>{
   const limit=matchMedia('(pointer:coarse)').matches?1490000:3400000
   let ratio=Math.min(2,devicePixelRatio||1,2510/W,Math.sqrt(limit/(W*H)))
   r.setPixelRatio(ratio);r.setSize(W,H,false)
   env.resize(W*Math.min(.68,ratio*.63),H*Math.min(.68,ratio*.63))
 }
 let shadowKey
 canvas.addEventListener('webglcontextrestored',()=>{shadowKey=null})
 render=(t,line,theta,x,d,y=94,match)=>{
   // High sun in the May 1936 photograph casts shadows almost along the crossing.
   const activeSun=match?.sun?new T.Vector3(...match.sun).normalize():
     !match&&(t>=26.2&&t<29.74||t>=38.58&&t<39.42||t>=51.84&&t<52.84)?morning:daylight
   env.uniforms.sunlight.value=activeSun
   // Open the shadows under the riveting decks for the low approach.
   bounce.intensity=cam.userData.galleries?1.31:.89
   sun.color.setHex(cam.userData.title?0xffd6a2:0xffedd1)
   // Keep the map centred on the action, including work away from the
   // bridge axis. At eye level, favour the people closest to the camera.
   const close=!match&&t>=52.84&&t<52.889&&d<135
   if(close)focus.lerp(cam.position,.78)
   if(match?.sun)focus.set(-532,102,0)
   const reach=match?.sun?1004:close?42:d<2?1.24:Math.max(6,Math.min(740,d*.76))
   const stamp=[focus.x,focus.y,focus.z,reach,t,match?.sun].join(',')
   const sc=sun.shadow.camera,range=reach<3?18:reach<70?362:1440
   sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(activeSun,range)
   sun.shadow.normalBias=reach<3?.00046:Math.min(.131,.0032+reach*.00071)
   sun.shadow.bias=-Math.max(.000009,Math.min(.000063,reach*.00000065))
   Object.assign(sc,{left:-reach,right:reach,top:reach,bottom:-reach,near:10,far:range*2})
   sc.updateProjectionMatrix()

   for(const batch of batches.values())batch.update(t,cam.position,match)
   r.shadowMap.needsUpdate=stamp!==shadowKey
   shadowKey=stamp
   const elapsed=onScreen(t)
   env.view(cam,t,elapsed,boats,match,steam)
 }
 function fallback(error){
   console.warn('Using the recorded tower lift.',error)
   recording=recordedInsert(world,'lift/film.mp4')
 }
 // Fetch the code alongside the main bay so even a cold seek needs
 // no asynchronous handoff. Defer the second scene and its buffers.
 return Promise.all([env.ready,import('../lift/render.js')]).then(([,mod])=>{
   function* buildLift(){
     try{
       const close=yield* mod.sharedScene(canvas,r,env.uniforms,env.takeRidges())
       const paint=insert(r,{...close,draw:({seconds,view})=>close.draw(seconds,view)})
       detail=(seconds,view)=>{shadowKey=null;return paint({seconds,view},W,H)}
       liveLift=true
     }catch(error){fallback(error)}
   }
   prepareLift=mod.prewarm(buildLift(),run=>window.requestIdleCallback?
     window.requestIdleCallback(run,{timeout:400}):requestAnimationFrame(run))
 }).catch(fallback)
}
const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'})
export let liveLift=false,prepareLift
export const accelerated=!!gl
// Keep camera and construction imports behind the player's prepare step.
export const titleDuration=accelerated?16:0
export function drawTitle(seconds){
 if(accelerated)draw(titleStart+(titleEnd-titleStart)*seconds/titleDuration,'title',false)
}
export const ready=gl?webgl(gl):import('./software.js').then(async module=>{
   const fallback=await module.software(canvas,cam,parts,transform)
   resize=()=>fallback.resize(W,H)
   render=fallback.render
   recording=recordedInsert(world,'lift/film.mp4')
})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;last=null})
canvas.addEventListener('webglcontextrestored',()=>{paused=false;last=null;W=0})
world.append(canvas)
export function draw(t,mode,labels,match=null){
 const width=world.clientWidth||innerWidth,height=world.clientHeight||innerHeight
 const key=[t,mode,labels,width,height,match?.eye,match?.aim,match?.fov,match?.tilt,match?.offX,match?.offY].join('/')
 if(paused||last===key)return
 if(W!==width||H!==height){W=width;H=height;resize()}
 const time=mode!=='title'&&!match?liftTime(t):null
 const local=time!==null&&detail?detail(time,mode):null
 const film=recording?.(time)
 if(film){
   const view=directedView(time)
   world.style.setProperty('--subject',view===1?'23%':view===6?'41%':'50%')
 }
 if(!local&&!film){
   const pose=position(t,mode,match)
   for(let f of movers)if(t>=f.first&&t<f.last)f.v=f(t)
   render(t,...pose,match)
 }
 if(labels&&!film)dimensions(guides,local||cam,t,mode,W,H,local?time:null)
 else if(guides.firstChild)guides.innerHTML=''
 last=key
}
