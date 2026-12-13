import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {benchShot,harborShot,liftShot,placeParts,yardShot,pylonShot,shoulderShot} from '../projects/statue-of-liberty/cinematography/work.js'
import {reception} from '../projects/statue-of-liberty/models/reception.js'
import {jointStart,jointEnd,jointStudy,ropeWork,inHold,studyCaption} from '../projects/statue-of-liberty/construction/studies.js'
import {finishers} from '../projects/statue-of-liberty/models/finishing.js'
import {fastening} from '../projects/statue-of-liberty/models/masonry.js'
import {blows,clock,stage,chapters,usingDerrick} from '../projects/statue-of-liberty/construction/sequence.js'
import {frameCount,shot} from '../website/reel-shots.mjs'
import * as site from '../projects/statue-of-liberty/models/site.js'
import * as T from '../engine/renderer/three.js'
import {transport} from '../projects/statue-of-liberty/models/crossing.js'
import {hoist} from '../projects/statue-of-liberty/models/hoist.js'
import {saddle,bend,placeSection} from '../projects/statue-of-liberty/models/saddle.js'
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
const dress=finishers(scene),bolt=fastening(scene)
// Compare each articulated part with the actual instanced ironwork.
// Transform into each member's unit cube so angled members have tight bounds.
const tower=site.pylon(),unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
const fitter=scene.getObjectByName('Leg fitter'),members=[]
const reach=new T.Box3(new T.Vector3(1,0,1),new T.Vector3(3,4,4))
for(let j=0;j<tower.count;j++){
 const matrix=new T.Matrix4()
 tower.getMatrixAt(j,matrix)
 if(unit.clone().applyMatrix4(matrix).intersectsBox(reach))members.push({j,inverse:matrix.invert()})
}
assert.ok(members.length>0)
const local=new T.Matrix4(),bounds=new T.Box3()
for(let k=0;k<=222;k++){
 bolt({i:11,u:.63+k/600})
 fitter.parent.updateMatrixWorld(true)
 // A clear physical gap must also read from the close camera.
 if(k<120&&k%6===0)for(const portrait of [true,false]){
   const [x,y,z,extent,yaw,dy]=pylonShot(.63+k/600,0,portrait)
   const range=extent*(portrait?1.44:1)/(2*Math.tan(33*Math.PI/360))
   const eye=new T.Vector3(x+Math.sin(yaw)*range,y+dy,z+Math.cos(yaw)*range)
   for(const height of [1.35,1.46,1.57]){
     const point=fitter.position.clone().add(new T.Vector3(0,height,-.13))
     const ray=new T.Raycaster(eye,point.clone().sub(eye).normalize(),0,point.distanceTo(eye))
     assert.equal(ray.intersectObject(tower).length,0,'Neck and head unobstructed at '+k)
   }
 }
 fitter.traverse(part=>{
   if(!part.geometry)return
   if(!part.geometry.boundingBox)part.geometry.computeBoundingBox()
   for(const {j,inverse} of members){
     local.copy(part.matrixWorld)
     local.elements[13]-=site.plinth
     bounds.copy(part.geometry.boundingBox).applyMatrix4(local.premultiply(inverse))
     assert.ok(!unit.intersectsBox(bounds),'Fitter intersects member '+j+' at frame '+k+' '+part.geometry.type+' '+part.matrixWorld.elements.slice(12,15))
   }
 })
}
assert.equal(studyCaption(58/156,7,true,false,true),undefined)
assert.equal(studyCaption(94/156,11,true,false),undefined)
function snapshot(seconds){
 const state=stage(seconds/clock.duration)
 const progress=seconds/clock.duration
 ship(state,seconds,camera,inHold(progress))
 bolt(state)
 dress(ropeWork(progress),seconds)
 assert.equal(scene.getObjectByName('Rope seats').visible,!!studyCaption(progress,state.i,true,false)?.includes('ropes'))
 const hull=scene.children[0].children.find(o=>o.geometry?.userData.closed)
 if(state.i===7){
   assert.equal(hull.geometry.drawRange.count,hull.geometry.userData[inHold(progress)?'open':'closed'])
   assert.equal(inHold(progress),!!studyCaption(progress,7,true,false)?.includes('wooden cases'))
 }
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
const review=[26,40,57,58,60.14,61,64,76,91,92,94,103,106,107.2,107.9,108,112,116,118,118.25,121,124,127.59,127.6,129,130,131,134,135.2,136,131+16/3,137.8]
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
assert.equal(studyCaption(130/156,15,true,true),undefined)
assert.equal(studyCaption(130/156,15,false,false),undefined)
assert.equal(studyCaption(58/156,7,false,false),undefined)
assert.ok(Math.abs(site.levels[1]-site.levels[0]-55*.3048)<1e-8)
const detail=saddle(null)
assert.ok(detail.children.every(o=>!o.material.transparent&&o.material.depthWrite))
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
   const [x,y,z,extent,yaw,dy]=liftShot(3,.5,site.plinth,portrait)
   const range=extent*(portrait?1.44:1)/(2*Math.tan(33*Math.PI/360))
   lens.position.set(x+Math.sin(yaw)*range,y+dy,z+Math.cos(yaw)*range)
   lens.lookAt(x,y,z);lens.updateMatrixWorld()
   placeSection(detail,lens,k/60,portrait);detail.updateMatrixWorld(true)
   for(const pt of [[-.395,-.15,bend(-.15)],[-.095,-.15,bend(-.15)],[.37,.105,.32],[-.39,.39,.1],[-.10,.39,.12]]){
     const v=new T.Vector3(...pt).applyMatrix4(detail.matrixWorld).project(lens)
     const u=(portrait?.5:.665)+v.x*.5,h=(portrait?.385:.485)-v.y*.5
     const rect=detail.userData.frame
     assert.ok(u>rect.x+.01&&u<rect.z-.01&&h>rect.y&&h<rect.w,'Hardware inside panel '+[aspect,k,u,h])
     const worker=new T.Vector3(2.06,site.plinth+17.25,6).project(lens)
     assert.ok((portrait?.5:.665)+worker.x*.5>rect.z+.05,'Exterior worker clear of inset')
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
// Project the actual detached surfaces, including the two long left
// crown rays that cross the forearm in the assembled scan.
const loose=[new T.Object3D(),new T.Object3D()]
placeParts(loose)
for(const part of loose)part.updateMatrix()
for(const aspect of [390/844,1280/800]){
 const view=project(yardShot(.53,aspect<.9),aspect,.545)
 const v=new T.Vector3()
 let armRight=0,headLeft=1
 for(let j=0;j<data.count;j++){
   const piece=data.getY(j)
   if(!piece)continue
   v.fromBufferAttribute(mesh.geometry.attributes.position,j).applyMatrix4(loose[piece-1].matrix)
   const [u,h]=view(v)
   assert.ok(u>0&&u<1&&h>0&&h<1,'Complete yard parts')
   if(piece===1)armRight=Math.max(armRight,u)
   else headLeft=Math.min(headLeft,u)
 }
 assert.ok(headLeft-armRight>.01,'Daylight between the two yard pieces')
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
   const [u,v]=projectPoint([x+w/2+1.31,y+h,index===1?6.7:6])
   assert.ok(u>.05&&u<.94&&v>.1&&v<.57,'Worker in view at '+t)
   summerFrame(t)
   if(t===121)assert.ok(values.ceiling.value>46&&values.skin.value>.5)
 }
 const frameTower=project(pylonShot(.9,0,portrait),aspect,.665)
 const frameArm=project(shoulderShot(2/9,0,portrait),aspect,.665)
 for(const [view,points] of [[frameTower,[[0,0,0],[-5,28,0],[1,28,0]]],
                            [frameArm,[[-4.9,26,-1],[-5,31,0],[-5.55,36,3],[-6,41,4.5]]]]){
   for(const pt of points){
     const [u,v]=view(pt)
     assert.ok(u>.05&&u<.95&&v>.09&&v<(portrait?.635:.87),'Bracing and endpoint '+[aspect,u,v])
   }
 }
 if(portrait)for(let k=0;k<=70;k++){
   const view=project(benchShot(k/70,true),aspect,.5)
   assert.ok(view([0,1.75,-.46])[1]>.11&&view([0,.793,.527])[1]<.63,'Phone cap and form '+view([0,.793,.527]))
   strike(true,k/10)
   for(const pt of [[-.32,1.11,-.45],mallet.position.toArray(),[.18,1,-.01]]){
     const [u,v]=view(pt)
     assert.ok(u>.1&&u<.9&&v>.1&&v<.58,'Both hands and impact in portrait')
   }
 }
 // In the second hoist the moving sheet and guide hand clear the
 // silhouette of all the fixed folds, including the far side of the hem.
 const state=stage(109/clock.duration),pick=liftState(state)
 const screen=project(liftShot(pick.index,state.u,0,portrait),aspect,.665)
 const pos=mesh.geometry.attributes.position
 let outer=0,inner=1
 for(let j=0;j<data.count;j++){
   const point=[pos.getX(j),pos.getY(j),pos.getZ(j)]
   if(data.getW(j)===pick.index){
     inner=Math.min(inner,screen(point.map((v,k)=>v+pick.offset[k]))[0])
   }else if(point[1]<10)outer=Math.max(outer,screen(point)[0])
 }
 assert.ok(inner>outer+.01&&screen([2.335,9.4,6.7])[0]>outer+.02,'Sheet and worker against harbor')
 if(!portrait){
   const bench=project(benchShot(5/7,false),aspect,.665)
   assert.ok(bench([0,1.75,-.46])[1]>.06&&bench([0,.793,.527])[1]<.9,'Cap and form profile')
 }
 const view=project(harborShot(.4,portrait),aspect,.68)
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
console.log('Passed Liberty fitter clearance, tower and truss framing, opaque inset and portrait crops')
console.log('Passed Liberty yard silhouettes, cargo section, fastening, rope seats and harbor separation')
console.log('Passed Liberty projected openings, tool framing, exterior continuity and harbor return')
console.log('Passed Liberty tool contact, five held courses, stage clearance and interior cut timing')
console.log('Passed Liberty chronology, contact, ten copper fits in each city, mesh scale and reverse staging')
