import assert from 'node:assert/strict'
import * as Three from '../engine/renderer/three.js'
import {duration,beats,pos,onScreen,month,fromTick,liftStart,liftEnd,liftTime} from '../projects/golden-gate/construction/timeline.js'
import {duration as liftLength,phaseAt} from '../projects/golden-gate/lift/motion.js'
import {moments,momentAt,stamp} from '../projects/golden-gate/cinematography/moments.js'
import {animateBatch} from '../projects/golden-gate/models/batches.js'
import {compose} from '../projects/golden-gate/cinematography/cinematography.js'
import {cameras} from '../projects/golden-gate/cinematography/cameras.js'
import {fracture,scatter,riveter} from '../projects/golden-gate/construction/ceremony.js'
import {steelHeight} from '../projects/golden-gate/construction/towers.js'
import {remnant} from '../projects/golden-gate/models/remnant.js'
import {shuttle,grade,pressAt} from '../projects/golden-gate/construction/spinning.js'
import {liftingHeight} from '../projects/golden-gate/construction/floor.js'
import {span,halfWidth,cable,road} from '../projects/golden-gate/research/survey.js'
import {chapters,photos,events,detailCaption} from '../projects/golden-gate/research/history.js'

// The chapter list, URL, range control and film must all land on the
// same side of a cut. A fraction of a tick is visible at a close-up.
const tick=t=>month(fromTick(Math.round(pos(t)*100000)))
for(const [t] of beats)assert.equal(tick(t),t)
assert.equal(new Set(moments.map(m=>m.key)).size,moments.length)
for(const [i,m] of moments.entries()){
 assert.ok(m.start>=(moments[i-1]?.end??0)&&m.end>m.start)
 assert.equal(tick(m.start),m.start)
 assert.equal(momentAt(tick(m.start)),m)
 assert.notEqual(momentAt(m.end),m)
 assert.ok(onScreen(m.end)-onScreen(m.start)>=3,m.name)
}
assert.equal(stamp(liftStart),'1:44')
assert.equal(stamp(month(1)),'5:09')
assert.ok(Math.abs(onScreen(liftEnd)-onScreen(liftStart)-liftLength)<1e-8)
assert.equal(liftTime(liftEnd),null)
assert.equal(liftTime(liftStart-.00001),null)
const after=(t,s)=>month((onScreen(t)+s)/duration)
for(let i=liftLength*24-1;i>=0;i--){
 const time=liftTime(after(liftStart,i/24))
 assert.ok(Math.abs(time-i/24)<.00001)
}
for(const [s,index] of [[0,0],[13,1],[27,2],[37,3]])assert.equal(phaseAt(liftTime(after(liftStart,s))),index)

// The displayed 3:54 and the chapter entry share one cut. Check the
// carriage corners (including the uphill end) and the entire beam web.
assert.equal(month(234/duration),momentAt(46.34).start)
assert.ok(month(232/duration)<46)
assert.ok(month(182/duration)<36.86)
for(const s of [228,230,232]){
 const t=month(s/duration)
 assert.equal(detailCaption(t)??events.findLast(([d])=>d<=t)[1],
   'A traveling derrick overturns on October 21. Kermit Moore is the project’s first fatality.')
}
assert.match(chapters.find(([d])=>d===41.55)[5],/Kermit Moore.*first worker/)
for(const s of [178,180,182])assert.match(detailCaption(month(s/duration)),/wire around the wheel/)
assert.equal(detailCaption(month(184/duration)),null)
assert.match(detailCaption(month(290/duration)),/gold breaks/)
assert.match(detailCaption(month(291/duration)),/steel rivet/)
// No cap fan. The face has a rolled edge, a high spot and a local bite.
const torn=remnant(),p=torn.attributes.position
const depth=(i,j)=>p.getY(33*j+i)
assert.ok(depth(16,16)>.3&&depth(0,16)<0)
assert.ok(depth(4,21)+.15<depth(28,21))
assert.ok(torn.attributes.normal.getY(16*33+16)>.8)
assert.match(detailCaption(month(202/duration)),/loop over the bolted band/)
function verifyFraming(aspect,bases){
 const camera=new Three.PerspectiveCamera(36,aspect,.16,31500)
 function frame(t,points){
   const [x,y,d,a,h,u,v,z,fov]=compose(t,0,aspect)
   camera.position.set(x+d*Math.cos(a),h,z+d*Math.sin(a))
   camera.fov=fov
   camera.lookAt(x,y,z)
   camera.setViewOffset(aspect,1,(.5-u)*aspect,.5-v,aspect,1)
   camera.updateMatrixWorld()
   for(const point of points){
     const p=new Three.Vector3(...point).project(camera)
     const px=(1+p.x)/2,py=(1-p.y)/2
     assert.ok(px>.045&&px<.955&&py>.075&&py<(aspect<1?.66:.81),[t,aspect,px,py].join(' '))
   }
 }
 // Keep the subjects and their surroundings in frame. At the trestle,
 // only landscape has room for the floating crane alongside the head.
 for(let n=0;n<=12;n++){
   const u=n/12,t=6+.999*u,d=(Math.min(50,(t-2.08)/.096)*335.28/51-1.25)
   const x=342-d*Math.cos(.193)+3.519*Math.sin(.193)
   const z=-84+d*Math.sin(.193)+3.519*Math.cos(.193)
   frame(t,[[x,8.5425,z],[x,10.51,z]])
   frame(21.74+u*1.099,[[0,-10*u,0],[19,7,0]])
   const a=-554.2788,b=cable(a)
   frame(32.84+u*.1599,[[-span,233,halfWidth],[-span,233,-halfWidth],[a,b-2.5,halfWidth+1.13],[a,b-.73,halfWidth+1.13],[a,b-1.35,halfWidth+1.624]])
   const q=41.264+u*.04299,r=pressAt(q,1),angle=Math.atan(grade(r))
   const local=(dx,dy,dz)=>[r+dx*Math.cos(angle)-dy*Math.sin(angle),cable(r)+dx*Math.sin(angle)+dy*Math.cos(angle),halfWidth+dz]
   frame(q,[local(1.38,-.65,-1.18),local(.98,1,0),local(.98,-1,0),local(-.34,-2.36,1.91),local(-.34,-1.205,1.42)])
   // Keep the sightline from the eye to the helmet below the loose
   // strand envelope in the carriage frame, including in portrait.
   const eye=camera.position
   const eyeY=(eye.y-cable(r))*Math.cos(angle)-(eye.x-r)*Math.sin(angle)
   assert.ok(eyeY<-.55)
   frame(41.546+u*.265,[-1,1].flatMap(k=>[[-152.4+.255*k,cable(-152.4)+.63+.15*k,halfWidth],[-152.4+.255*k,cable(-152.4)-.95,halfWidth+.61]]))
 }
 frame(21.74,[[-32,0,0],[-19,7,0],[0,0,0],[19,7,0],[21,7,-15]])
 if(aspect>1)frame(month(20/duration),[[-41,1,-35],[-51,27,-35],[32,8,-24],[43,28,-27]])
 // Boom tips, blocks and hanging steel before the cut into the lift.
 frame(month(104/duration),[[0,166,-23.63],[0,165,24.27],[0,124,-23.63],[0,105,24.27]])
 frame(month(100/duration),[[0,134,-20.27],[0,135,19.3],[0,98,-20.27],[0,123.19,19.3],[0,114.04,19.3]])
 frame(month(100/duration),[[9.18,79.54,-16.926],[9.18,83.1,-16.926],[0,81.55,-19]])
 if(aspect>1){
   // Resolve the outside ladder and the worker on the lower landing.
   const at=y=>new Three.Vector3(8.21,y,-14.916).project(camera).y
   assert.ok((at(81.38)-at(79.68))/2>.026)
   // The sightline to the bottom of the suspended unit clears the
   // 111.65 m course at its near edge, 6.5 m from the tower axis.
   const eye=camera.position
   assert.ok(114.04+(eye.y-114.04)*6.5/eye.x>111.65)
 }
 frame(month(60/duration),[[343,61,16],[343,61,-16],[433,20,4],[463,4,24]])
 frame(month(184/duration),[[0,227,0],[-span,227,0]])
 frame(month(240/duration),[[-625,73,-16]])
 // Look through the opening from the phone and both laptop frames.
 // At the socket, the ray must pass under its own walk and clear the
 // entire opposite cable assembly (above one, below the other).
 for(let n=0;n<=12;n++){
   const t=46.34+.11799*n/12,x=-span/2,y=road(x)-1.54
   frame(t,[[x-15,104,0],[x+15,104,0],[x,y,halfWidth],[x,y,-halfWidth]])
   for(const base of bases){
     const [bx,by]=base.motion(t)
     const sign=Math.sign(x-bx)
     frame(t,[[bx+14.87*sign,by+22.5,0],...[-2.6,2.6].flatMap(z=>
       [[bx-5*sign,by+2,z],[bx+2*sign,by+2,z]])])
   }
   // Reserve space below the entire stern, not just the girder.
   if(aspect<1)for(const end of [-19.95,19.95])for(const side of [-6.8,6.8]){
     const p=new Three.Vector3(x+side,0,end).project(camera)
     assert.ok((1-p.y)/2<.64)
   }
   for(const s of [-1,1]){
     const z=s*halfWidth,eye=camera.position
     const ray=at=>y+(eye.y-y)*(at-z)/(eye.z-z)
     assert.ok(ray(z+s*1.19)<cable(x)-2.8215-.45)
     assert.ok(s>0?ray(-z)<cable(x)-4:ray(-z)>cable(x)+1)
   }
 }
 for(let n=0;n<72;n++){
   const t=36.44+.42*n/72,x=shuttle(t),y=cable(x)+1.477,a=Math.atan(grade(x))
   const at=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a),halfWidth-.62]
   frame(t,[at(-1.65,1.34),at(1.65,1.34),at(0,-.8),at(-.8,0),at(.8,0)])
   // The near adjuster's head and shoulders should remain in the
   // action area even as the wheel leaves the platform.
   frame(t,[[-121.49,cable(-121.49)-.26,halfWidth+.987]])
   const pick=46.34+.228*n/72
   const center=liftingHeight(Math.max(pick,46.458),46.34,46.458,46.568,-span/2)
   frame(pick,[-13.85,13.85].flatMap(z=>[[-span/2,center-1.15,z],[-span/2,center+1.15,z]]))
 }
}

// Constant downward acceleration after impact, in the slowed shot's clock.
const piece=s=>scatter(after(fracture,s),7)
const [a,b,c]=[0,.1,.2].map(piece)
assert.ok(Math.abs(c[1]-2*b[1]+a[1]+9.81*(.1*.55)**2)<.000001)
assert.deepEqual(piece(.1),b)
assert.ok(riveter(fracture)>riveter(fracture+.2))

// On the January 1934 print align the pier and both unfinished legs.
// The limits allow for the uncertain height of the working platforms.
const print=photos.find(p=>p.id===6),match=cameras[print.id]
const aspect=print.ratio*print.crop[2]/print.crop[3]
const cam=new Three.PerspectiveCamera(match.fov,aspect,.65,31500)
cam.position.fromArray(match.eye)
cam.lookAt(...match.aim)
cam.rotateZ(match.tilt)
cam.setViewOffset(aspect,1,aspect*match.offX,match.offY,aspect,1)
cam.updateMatrixWorld()
const h=steelHeight(print.t,true)
for(const [y,z,u,v] of [[0,0,.603,.566],[h,-halfWidth,.618,.35],[h,halfWidth,.583,.362]]){
 const p=new Three.Vector3(-span,y,z).project(cam)
 assert.ok(Math.abs((1+p.x)*.5-u)<.018&&Math.abs((1-p.y)*.5-v)<.028)
}

// NH 51386. The full print puts the opposing tips around x=.23.
const gap=photos.find(p=>p.id===4),view=cameras[4]
const [left,upper,width,height]=gap.crop
const seam=left+gap.split*.01*width
const lens=new Three.PerspectiveCamera(view.fov,gap.ratio,.65,31500)
lens.position.fromArray(view.eye)
lens.lookAt(...view.aim)
lens.rotateZ(view.tilt)
lens.setViewOffset(gap.ratio,1,0,view.offY,gap.ratio,1)
lens.updateMatrixWorld()
const center=new Three.Vector3(-span/2,81,0).project(lens)
assert.ok(Math.abs(seam-.23)<.01&&Math.abs((1+center.x)/2-seam)<.005)
const level=((1-center.y)/2-upper)/height
assert.ok(level>.59&&level<.75) // handle clears the floor
assert.ok(width<.5&&left>=0&&left+width<=1)

// A previously cached course must disappear on rewind. The moving suffix
// must never overwrite a stationary instance or escape a survey exclusion.
{
 const group=new Three.InstancedMesh(new Three.BoxGeometry(),new Three.MeshBasicMaterial(),4)
 group.setColorAt(0,new Three.Color())
 const part=(x,start,end,extra={})=>({
   m:new Three.Matrix4().makeTranslation(x,0,0).elements,rgb:[1,0,0],start,end,...extra
 })
 const load={v:[1],vessel:true}
 const parts=[part(1,0,4),part(2,2,6),part(9,0,6,{radius:1}),part(21,0,6,{motion:load})]
 const animate=animateBatch(group,parts,(a,i,v)=>a[i+12]+=v[0])
 const visible=(t,x=0,archive=false)=>{
   animate(t,{x,z:0},archive)
   return Array.from({length:group.count},(_,i)=>group.instanceMatrix.array[i*16+12])
 }
 assert.deepEqual(visible(0),[1,22])
 assert.deepEqual(visible(2),[1,2,22])
 assert.deepEqual(visible(4,9),[2,9,22])
 assert.deepEqual(visible(6),[])
 assert.equal(group.visible,false)
 load.v[0]=5
 assert.deepEqual(visible(4.5),[2,26])
 assert.deepEqual(visible(3,9,true),[1,2,9])
 assert.deepEqual(visible(1.99),[1,26])
}

// Compare the directed camera to the terrain used by the renderer,
// including the portrait compositions that move away from the bridge.
export function verifyCameras(bytes,nx,nz,parts){
 const bases=parts.filter(p=>p.start===41.55&&p.end===47.01&&p.shape==='pipe'&&Math.abs(p.m[0])>3)
 assert.equal(bases.length,2)
 for(const aspect of [390/844,1.6,16/9])verifyFraming(aspect,bases)
 const array=(start,n)=>new Int16Array(bytes.buffer,bytes.byteOffset+start,n)
 const xs=array(4,nx),zs=array(4+2*nx,nz),elevation=array(4+2*(nx+nz),nx*nz)
 function interval(a,x){
   let i=0,j=a.length-1
   assert.ok(x>=a[i]&&x<=a[j])
   while(j-i>1){
     const k=(i+j)>>1
     if(x<a[k])j=k
     else i=k
   }
   return [i,(x-a[i])/(a[j]-a[i])]
 }
 function ground(x,z){
   const [i,a]=interval(xs,x),[j,b]=interval(zs,z)
   const row=k=>elevation[k]*(1-a)+elevation[k+1]*a
   const k=j*nx+i
   return (row(k)*(1-b)+row(k+nx)*b)/32
 }
 for(const aspect of [390/844,1,16/9,844/390]){
   const frames=Math.ceil(duration*24)
   for(let frame=0;frame<=frames;frame++){
     const t=month(frame/frames)
     if(liftTime(t)!==null)continue // The insert has its own local-space rig tests.
     const [x,,distance,angle,y,,,z]=compose(t,0,aspect)
     const terrain=ground(x+distance*Math.cos(angle),z+distance*Math.sin(angle))
     assert.ok(y>Math.max(terrain,0)+2,'Low camera at '+t+' for aspect '+aspect)
   }
 }
 console.log('Passed shot cues, reversible insert, rivet, archive registration and camera clearance.')
}
