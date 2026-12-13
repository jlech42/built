import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {blows,clock,stage,chapters,usingDerrick} from '../projects/statue-of-liberty/construction/sequence.js'
import {frameCount,shot} from '../website/reel-shots.mjs'
import * as site from '../projects/statue-of-liberty/models/site.js'
import * as T from '../engine/renderer/three.js'
import {transport} from '../projects/statue-of-liberty/models/crossing.js'
import {hoist} from '../projects/statue-of-liberty/models/hoist.js'
import {hammerAngle} from '../projects/statue-of-liberty/models/atelier.js'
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
const review=[26,57,61,64,106,134,135.2,136,131+16/3,137.8]
const forward=review.map(snapshot)
for(let i=review.length-1;i>=0;i--)assert.deepEqual(snapshot(review[i]),forward[i])
assert.equal(liftState(stage(135/156)).index,9)
assert.equal(liftState(stage(137.8/156)).index,-1)
console.log('Passed Liberty chronology, contact, ten copper fits in each city, mesh scale and reverse staging')
