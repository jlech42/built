import {onScreen} from '../construction/timeline.js'
import * as T from '../../../engine/renderer/three.js'
import {landscape,daylight} from './bay.js'
import {build,progress,mix,clamp,ease} from './model.js?v=2'
import {dimensions} from '../interface/dimensions.js'
import {compose} from '../cinematography/cinematography.js'
import {garage} from '../../../library/vehicles/cars.js'
import {wardrobe,walking} from '../../../library/workers/people.js'
import {masonry} from './fort.js'
const world=document.querySelector('#world'),guides=document.querySelector('#guides')
const cam=new T.PerspectiveCamera(34,1,.65,31500),scene=new T.Scene(),canvas=document.createElement('canvas')
const project=(x,y,z=0)=>{let p=new T.Vector3(x,y,z).project(cam);return [(p.x+1)*W/2,(1-p.y)*H/2]}
const {parts,movers,boats=[],steam}=build()
let W,H,last,render,resize,paused=false

function position(t,mode,match){
 cam.clearViewOffset()
 cam.fov=34
 if(match){
   cam.position.fromArray(match.eye)
   cam.lookAt(...match.aim);cam.rotateZ(match.tilt||0)
   cam.fov=match.fov
   cam.setViewOffset(W,H,(match.offX||0)*W,(match.offY||0)*H,W,H)
   cam.updateMatrixWorld()
   return [Math.min(.55,project(-1280,0)[1]/H),0,match.aim[0],cam.position.distanceTo(new T.Vector3(...match.aim)),match.aim[1]]
 }
 let [x,y,d,theta,h,sx,sy,z,fov]=compose(t,mode,W/H)
 cam.fov=fov
 cam.position.set(x+d*Math.cos(theta),h,z+d*Math.sin(theta))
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
 const sun=new T.DirectionalLight(0xffe2bc,3.6)
 const bounce=new T.HemisphereLight(0xd4e4ff,0xe1ae94,1.08)
 scene.add(sun,bounce,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 sun.shadow.normalBias=.078;sun.shadow.bias=-.000078
 const env=landscape(scene,r,sun,()=>{last=null})
 const crown=new T.IcosahedronGeometry(.5,1)
 const p=crown.getAttribute('position')
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   const s=1+.16*Math.cos(x*18+z*5)*Math.sin(y*27-z*14)+.091*Math.cos(z*32-y*18)
   p.setXYZ(i,x*s,y*s,z*s)
 }
 crown.computeVertexNormals()
 let geometry={...garage(),...wardrobe(),masonry:masonry(),crown,cube:new T.BoxGeometry(),pipe:new T.CylinderGeometry(.5,.5,1,14),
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
   m.frustumCulled=false;m.receiveShadow=b.kind!=='net';m.castShadow=b.kind!=='net'
   m.setColorAt(0,new T.Color())
   m.instanceColor.setUsage(T.DynamicDrawUsage);m.instanceMatrix.setUsage(T.DynamicDrawUsage)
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
   const activeSun=match?.sun?new T.Vector3(...match.sun).normalize():daylight
   env.uniforms.sunlight.value=activeSun
   if(match?.sun)x=-532
   const length=match?.sun?1004:Math.max(51,Math.min(690,d*.66))
   const center=Math.min(199,Math.max(31,y))
   const stamp=[x,center,length,t,match?.sun].join(',')
   const sc=sun.shadow.camera
   sun.target.position.set(x,center,0);sun.position.copy(sun.target.position).addScaledVector(activeSun,1300)
   Object.assign(sc,{left:-length,right:length,top:length,bottom:-length,near:210,far:2400})
   sc.updateProjectionMatrix()

   for(const {mesh:m,parts:list} of batches.values()){
     let n=0,ma=m.instanceMatrix.array,ca=m.instanceColor.array
     for(let p of list){
       if(t<p.start||t>=p.end||match&&p.motion?.vessel)continue
       if(p.radius){
          const dx=p.m[12]+(p.motion?p.motion.v[0]:0)-cam.position.x
          if(Math.abs(dx)>p.radius||Math.abs(cam.position.z-p.m[14]-(p.motion?p.motion.v[2]:0))>p.radius)continue
       }
       ma.set(p.m,n*16);ca.set(p.rgb,n*3)
       if(p.motion)transform(ma,n*16,p.motion.v)
       n++
     }
     m.count=n;m.visible=n>0
     if(n){
       m.instanceMatrix.clearUpdateRanges();m.instanceColor.clearUpdateRanges()
       m.instanceMatrix.addUpdateRange(0,n*16);m.instanceColor.addUpdateRange(0,n*3)
       m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
     }
   }
   r.shadowMap.needsUpdate=stamp!==shadowKey
   shadowKey=stamp
   const elapsed=onScreen(t)
   env.view(cam,t,elapsed,boats,match,steam)
 }
 return env.ready
}
const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'})
export const ready=gl?webgl(gl):import('./software.js').then(async module=>{
   const fallback=await module.software(canvas,cam,parts,transform)
   resize=()=>fallback.resize(W,H)
   render=fallback.render
})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;last=null})
canvas.addEventListener('webglcontextrestored',()=>{paused=false;last=null;W=0})
world.append(canvas)
export function draw(t,mode,labels,match=null){
 const width=world.clientWidth||innerWidth,height=world.clientHeight||innerHeight
 const key=[t,mode,labels,width,height,match?.eye].join('/')
 if(paused||last===key)return
 if(W!==width||H!==height){W=width;H=height;resize()}
 const pose=position(t,mode,match)
 for(let f of movers)if(t>=f.first&&t<f.last)f.v=f(t)
 render(t,...pose,match)
 if(labels)dimensions(guides,cam,t,mode,W,H);else if(guides.firstChild)guides.innerHTML=''
 last=key
}
