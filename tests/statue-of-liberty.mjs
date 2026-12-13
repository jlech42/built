import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {benchShot,harborShot,liftShot} from '../projects/statue-of-liberty/cinematography/work.js'
import {reception} from '../projects/statue-of-liberty/models/reception.js'
import {blows,clock,jointStart,jointEnd,jointStudy,stage,chapters,usingDerrick} from '../projects/statue-of-liberty/construction/sequence.js'
import {frameCount,shot} from '../website/reel-shots.mjs'
import * as site from '../projects/statue-of-liberty/models/site.js'
import * as T from '../engine/renderer/three.js'
import {transport} from '../projects/statue-of-liberty/models/crossing.js'
import {hoist} from '../projects/statue-of-liberty/models/hoist.js'
import {saddle,bend,jointShot} from '../projects/statue-of-liberty/models/saddle.js'
import {atelier,hammerAngle,workDone,relief} from '../projects/statue-of-liberty/models/atelier.js'
import {fleet} from '../projects/statue-of-liberty/models/grounds.js'
import {bays,liftState,splitBay} from '../projects/statue-of-liberty/models/panels.js'
import {surface} from '../projects/statue-of-liberty/models/surface.js'
import {archive} from '../projects/statue-of-liberty/interface/archive.js'
import {projectCatalogue} from '../website/archive.mjs'

const catalogue=await projectCatalogue('statue-of-liberty')
assert.deepEqual(catalogue.records.filter(r=>r.plate).map(r=>r.plate).sort(),['14921','14922','14924'])
for(const [id,plate,creator,precision] of [
  ['robe','14921','Pierre Petit','range'],
  ['yard','14922','Albert Fernique','range'],
  ['head','14924','Unidentified photographer','year']
]){
  const record=catalogue.byId.get(id)
  assert.equal(record.plate,plate)
  assert.equal(record.creator,creator)
  assert.equal(record.precision,precision)
  assert.equal(record.image,archive.items.find(item=>item.id===plate).src)
  assert.ok(record.compare && record.alt && record.rights)
}
for(const record of catalogue.records){
  assert.equal(record.scene,undefined)
  if(!record.plate)assert.ok(!record.image && !record.video,record.id)
}
for(const id of ['workshop','pedestal'])assert.ok(catalogue.stories.some(s=>s.id===id))

const at=t=>stage(clock.pos(t))
const base='dist/statue-of-liberty/'
for(const [index,[t]] of chapters.entries()){
 assert.equal(at(t).i,index)
 assert.ok(statSync(base+'still'+(index+1)+'.webp').size>1000)
}
for(const id of [14921,14922,14924])assert.ok(statSync(base+id+'.jpg').size>10000)
const states=Array.from({length:1001},(_,i)=>stage(i/1000))
for(let i=1000;i>=0;i--){
 const state=stage(i/1000)
 assert.deepEqual(state,states[i])
 assert.ok(Math.abs(clock.pos(state.t)-i/1000)<1e-9)
 if(state.ny)assert.equal(state.scaffold,0)
 if(state.ny&&state.skin>0)assert.equal(state.frame,1)
}
assert.equal(at(1884.51).skin,1)
assert.ok(at(1885.14).skin<1)
assert.equal(at(1885.39).skin,0)
assert.ok(at(1885.458).base<1)
assert.equal(at(1886.304).base,1)
assert.equal(at(1886.304).frame,0)
assert.equal(at(1886.5).frame,1)
assert.equal(at(1886.5).skin,0)
assert.equal(at(1886.81).veil,1)
assert.equal(stage(1).veil,0)
assert.ok(clock.duration*(1-clock.pos(1885.458))>=90)
for(const id of [14921,14922,14924])assert.ok(statSync(base+'view'+id+'.webp').size>10000)
assert.equal(at(1886.82).skin,1)
// The homepage camera must not cross a lift reset or the unveiling.
const frames=frameCount('copper')
for(let i=0;i<frames;i++){
 const {t,match}=shot('copper',i/(frames-1))
 const s=stage(t/clock.duration)
 assert.ok(s.i===16&&s.skin>=.97&&!usingDerrick(s)&&!s.veil,'Liberty reel changes stage at frame '+i)
 assert.ok(match.shot.every(Number.isFinite))
}
for(const make of [site.scaffold,site.pylon,site.fort,site.pedestal,site.yard,site.crates,site.workshop,site.harbor,site.pier,site.anchors,site.exhibition,site.capstan,site.traveler]){
 const m=make()
 assert.ok(m.instanceMatrix.array.every(Number.isFinite),make.name)
 assert.ok(Number.isFinite(m.boundingSphere.radius))
}
const bytes=readFileSync(base+'copper.bin')
const {mesh,fittings,armature,values}=surface(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
mesh.geometry.computeBoundingBox()
assert.ok(Math.abs(mesh.geometry.boundingBox.max.y+site.plinth-92.99)<.04)
assert.ok(mesh.geometry.attributes.panelData.array.every(Number.isFinite))
for(const m of [armature,fleet(29,false),fleet(129,true)])assert.ok(m.instanceMatrix.array.every(Number.isFinite))
for(const t of blows){
 assert.equal(hammerAngle(t),0)
 assert.ok(hammerAngle(t-.09)>0&&hammerAngle(t+.09)>0)
}
// The clips partition a triangle without removing or duplicating material.
const triangle=[[0,0,3],[4,0,3],[0,4,3]]
const {inner,outside}=splitBay(triangle,[1.5,1,1,1,2])
const area=poly=>Math.abs(poly.reduce((sum,[x,y],i)=>{
 const next=poly[(i+1)%poly.length]
 return sum+x*next[1]-y*next[0]
},0))/2
assert.equal(area(inner),1)
assert.equal([inner,...outside].reduce((a,p)=>a+area(p),0),area(triangle))
assert.equal(fittings.length,bays.length)
const data=mesh.geometry.attributes.panelData
const groups=Array.from(bays,()=>0)
for(let j=0;j<data.count;j++){
 const id=data.getW(j)
 if(id>=0)groups[id]++
}
for(const [i,[left,right]] of fittings.entries()){
 assert.ok(groups[i]>6&&left[0]<right[0])
 for(const p of [left,right]){
   assert.ok(p.every(Number.isFinite))
   assert.ok(Math.abs(p[1]-bays[i][1]-bays[i][3])<.001,'Dog seated on top edge')
 }
}
for(const [start,end] of [[23,41],[103,139]]){
 const times=Array.from({length:Math.round((end-start)*60)},(_,k)=>(start+k/60)/clock.duration)
 const poses=times.map(t=>liftState(stage(t)))
 const seen=new Set()
 for(let k=times.length-1;k>=0;k--){
   const state=liftState(stage(times[k]))
   assert.deepEqual(state,poses[k])
   assert.ok(state.offset.every(Number.isFinite))
   if(state.index<0)continue
   if(state.release>0){
     seen.add(state.index)
     assert.ok(state.offset.every(x=>x===0),'Rig released an unseated bay')
   }
 }
 assert.equal(seen.size,bays.length,'Every featured section seats and releases in both cities')
}
// Pose the actual ship and hanging stage in both directions, including the
// instant the last pick gives way to the pullback.
const scene=new T.Scene(),camera=new T.PerspectiveCamera()
const ship=transport(scene,null,new T.BoxGeometry()),rig=hoist(scene,values,fittings)
function snapshot(seconds){
 const state=stage(seconds/clock.duration)
 ship(state,seconds,camera)
 rig(state,state.ny?site.plinth:0,false)
 scene.updateMatrixWorld(true)
 const pose=[]
 scene.traverseVisible(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite))
   pose.push(...o.matrixWorld.elements)
   if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
 })
 return pose
}
const review=[26,57,61,64,103,106,107.2,107.9,108,112,116,118,118.25,121,134,135.2,136,131+16/3,137.8]
const forward=review.map(snapshot)
for(let i=review.length-1;i>=0;i--)assert.deepEqual(snapshot(review[i]),forward[i])
assert.equal(liftState(stage(135/156)).index,9)
assert.equal(liftState(stage(137.8/156)).index,-1)
// Compare the actual tool vertices to the changing profile, including
// the last blow when the handle comes closest to the surrounding lip.
const workshop=new T.Scene(),strike=atelier(workshop,null)
const mallet=workshop.getObjectByName('Mallet'),steady=workshop.getObjectByName('Steadying iron')
const sheet=workshop.children[0].children.find(m=>m.morphTargetInfluences?.length)
function contact(t){
 strike(true,t)
 workshop.updateMatrixWorld(true)
 const progress=sheet.morphTargetInfluences[0]
 assert.equal(progress,workDone(t))
 function clearance(part){
   const p=part.geometry.attributes.position,v=new T.Vector3()
   let min=Infinity
   for(let j=0;j<p.count;j++){
     v.fromBufferAttribute(p,j).applyMatrix4(part.matrixWorld)
     if(Math.abs(v.z)<=.39)min=Math.min(min,v.y-relief(v.x,v.z,progress))
   }
   return min
 }
 const gap=Math.min(...mallet.children.map(clearance))
 assert.ok(gap>=-.0002&&Math.abs(clearance(steady))<.001)
 return [progress,gap]
}
for(let n=0;n<420;n++)contact(n/60)
const impacts=blows.map(contact)
for(let i=blows.length-1;i>=0;i--){
 assert.deepEqual(contact(blows[i]),impacts[i])
 assert.equal(impacts[i][0],(i+1)/blows.length)
 assert.ok(Math.abs(impacts[i][1])<.0002)
}
const detail=saddle(null)
detail.traverse(m=>{
 if(m.isInstancedMesh)assert.ok(m.instanceMatrix.array.every(Number.isFinite))
})
assert.deepEqual([115,116.54,116.56,118,118.21,121].map(t=>jointStudy(t/clock.duration)),[false,false,true,true,false,false])
assert.ok(!jointStudy(118/clock.duration,false)&&!jointStudy(118/clock.duration,true,true))
assert.ok(!chapters[14][4].includes('schematic')&&!chapters[15][4].includes('looks out'))
// The last visible exterior pose and first pose after the cut agree
// exactly. The rig, sheet and camera all hold during the study.
for(const portrait of [false,true]){
 const held=t=>{
   const state=stage(t/clock.duration),lift=liftState(state)
   return [liftShot(lift.index,state.u,site.plinth,portrait),lift,snapshot(t)]
 }
 assert.deepEqual(held(jointStart-1/60),held(jointEnd+1/60))
}


// Project both wings and the far end of the tie through the Story move.
for(const aspect of [390/844,1280/800,4/3]){
 const portrait=aspect<.9
 const lens=new T.PerspectiveCamera(33,aspect,.16,1800)
 for(let k=0;k<=60;k++){
   const [x,y,z,extent,yaw,dy]=jointShot(k/60,portrait)
   const range=extent*(portrait?1.44:1)/(2*Math.tan(33*Math.PI/360))
   lens.position.set(x+Math.sin(yaw)*range,y+dy,z+Math.cos(yaw)*range)
   lens.lookAt(x,y,z);lens.updateMatrixWorld()
   for(const pt of [[-.395,-.15,bend(-.15)],[-.095,-.15,bend(-.15)],[.37,.105,.32]]){
     const v=new T.Vector3(...pt).add(new T.Vector3(0,160,0)).project(lens)
     const u=(portrait?.5:.615)+v.x*.5,h=(portrait?.385:.485)-v.y*.5
     assert.ok(u>.035&&u<.965&&h>.1&&h<(portrait?.56:.73),'Both ends of tie in frame')
   }
 }
}

// The fixed robe advances only on cuts. Bound the outermost point of
// the moving copper and the tackle against the inner edge of the deck.
const platform=scene.getObjectByName('Suspended stage')
const courses=new Map()
function summerFrame(t){
 const s=stage(t/clock.duration)
 rig(s,site.plinth,false)
 const {index,release,offset}=liftState(s)
 const [x,y,w,h]=bays[index]
 const state=[values.skin.value,...values.course.value,...platform.position]
 if(courses.has(index))assert.deepEqual(state,courses.get(index))
 else courses.set(index,state)
 assert.equal(values.course.value.y,y+h)
 assert.ok(platform.position.x-.82-(x+w/2+offset[0])>.25)
 assert.ok(fittings[index].every(([u])=>u+offset[0]+.08<platform.position.x-.82))
 if(values.fastened.value>0)assert.ok(offset.every(v=>v===0))
 if(release>0)assert.equal(values.fastened.value,1)
 return [index,values.fastened.value,...values.shift.value]
}
const lifts=Array.from({length:19*60},(_,i)=>summerFrame(103+i/60))
assert.equal(courses.size,5)
for(let i=lifts.length-1;i>=0;i--)assert.deepEqual(summerFrame(103+i/60),lifts[i])
// Measure screen separation between corresponding points along the
// actual scanned cut. A dark aperture needs more than a few pixels.
function project(shot,aspect,fx){
 const [x,y,z,extent,yaw,dy]=shot
 const lens=new T.PerspectiveCamera(33,aspect,.16,1800)
 const dist=extent*(aspect<.9?1.44:1)/(2*Math.tan(33*Math.PI/360))
 lens.position.set(x+Math.sin(yaw)*dist,y+dy,z+Math.cos(yaw)*dist)
 lens.lookAt(x,y,z);lens.updateMatrixWorld()
 return point=>{
   const v=new T.Vector3(...point).project(lens)
   return [(aspect<.9?.5:fx)+v.x*.5,(aspect<.9?.385:.485)-v.y*.5]
 }
}
for(const aspect of [390/844,1280/800,16/9]){
 const portrait=aspect<.9
 for(const t of [106,112,121]){
   const s=stage(t/clock.duration),{index,offset,release}=liftState(s)
   const projectPoint=project(liftShot(index,s.u,0,portrait),aspect,.665)
   const [x,y,w,h]=bays[index],edge=index===4?1:-1
   const p=mesh.geometry.attributes.position
   let samples=0
   for(let j=0;j<data.count;j++){
     if(data.getW(j)!==index||Math.abs(p.getX(j)-x-edge*w/2)>.001)continue
     const point=[p.getX(j),p.getY(j),p.getZ(j)]
     const fixed=projectPoint(point),moving=projectPoint(point.map((v,k)=>v+offset[k]))
     assert.ok(edge*(fixed[0]-moving[0])>.013,'Projected opening at '+t)
     samples++
   }
   assert.ok(samples>0&&release===0)
   const [u,v]=projectPoint([x+w/2+1.31,y+h,6])
   assert.ok(u>.05&&u<.94&&v>.1&&v<.57,'Worker in view at '+t)
   summerFrame(t)
   if(t===121)assert.ok(values.ceiling.value>46&&values.skin.value>.5)
 }
 if(portrait)for(let k=0;k<=70;k++){
   const view=project(benchShot(k/70,true),aspect,.5)
   strike(true,k/10)
   for(const pt of [[-.32,1.11,-.45],mallet.position.toArray(),[.18,1,-.01]]){
     const [u,v]=view(pt)
     assert.ok(u>.1&&u<.9&&v>.1&&v<.58,'Both hands and impact in portrait')
   }
 }
 const view=project(harborShot(.4,portrait),aspect,.575)
 const [u,v]=view([-6,93,5])
 assert.ok(v>.065&&v<.2&&u>.25&&u<.75,'Torch inside harbor frame')
}
const harborScene=new T.Scene(),parade=reception(harborScene)
function flotilla(t){
 parade(true,t)
 harborScene.updateMatrixWorld(true)
 return harborScene.children[0].children.map(m=>m.matrixWorld.toArray())
}
const arrival=flotilla(150)
assert.notDeepEqual(arrival,flotilla(154))
assert.deepEqual(arrival,flotilla(150))
console.log('Passed Liberty projected openings, tool framing, exterior continuity and harbor return')
console.log('Passed Liberty tool contact, five held courses, stage clearance and interior cut timing')
console.log('Passed Liberty chronology, contact, ten copper fits in each city, mesh scale and reverse staging')
