import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {benchShot,harborShot,liftShot,placeParts,yardShot,parisShot,crossingShot,pylonShot,shoulderShot,finisherShot,interiorShot} from '../projects/statue-of-liberty/cinematography/work.js'
import {reception} from '../projects/statue-of-liberty/models/reception.js'
import {jointStart,jointEnd,jointStudy,insideWork,deckWork,ropeDetail,ropeWork,inHold,studyCaption} from '../projects/statue-of-liberty/construction/studies.js'
import {finishers,insideFinish} from '../projects/statue-of-liberty/models/finishing.js'
import {lightingSize} from '../projects/statue-of-liberty/models/finish.js'
import {fastening} from '../projects/statue-of-liberty/models/masonry.js'
import {blows,clock,stage,chapters,usingDerrick} from '../projects/statue-of-liberty/construction/sequence.js'
import {frameCount,shot} from '../website/reel-shots.mjs'
import * as site from '../projects/statue-of-liberty/models/site.js'
import * as T from '../engine/renderer/three.js'
import {transport} from '../projects/statue-of-liberty/models/crossing.js'
import {hoist,plankLift} from '../projects/statue-of-liberty/models/hoist.js'
import {saddle,bend,jointShot} from '../projects/statue-of-liberty/models/saddle.js'
import {atelier,hammerAngle,workDone,relief} from '../projects/statue-of-liberty/models/atelier.js'
import {wardrobe} from '../library/workers/people.js'
import {fleet} from '../projects/statue-of-liberty/models/grounds.js'
import {bays,liftState,splitBay} from '../projects/statue-of-liberty/models/panels.js'
import {surface} from '../projects/statue-of-liberty/models/surface.js'
import {views} from '../projects/statue-of-liberty/cinematography/archive.js'
import {setDivider} from '../engine/archive/divider.js'
import {archive} from '../projects/statue-of-liberty/interface/archive.js'
import {projectCatalogue} from '../website/archive.mjs'

const catalogue=await projectCatalogue('statue-of-liberty')
assert.deepEqual(catalogue.records.filter(r=>r.plate).map(r=>r.plate).sort(),['12641','14915','14921','14922','14924','3a53267'])
for(const [id,plate,creator,precision] of [
  ['robe','14921','Pierre Petit','range'],
  ['yard','14922','Albert Fernique','range'],
  ['head','14924','Unidentified photographer','year'],
  ['hammer','14915','Pierre Petit','range'],
  ['arm','3a53267','Centennial Photographic Co.','year'],
  ['pedestal-print','12641','Photographer unidentified','day']
]){
  const record=catalogue.byId.get(id)
  assert.equal(record.plate,plate)
  assert.equal(record.creator,creator)
  assert.equal(record.precision,precision)
  assert.equal(record.image,archive.items.find(item=>item.id===plate).src)
  assert.ok(record.alt && record.rights)
  assert.equal(record.compare,id!=='hammer')
  const page=readFileSync('dist/statue-of-liberty-'+id+'.html','utf8')
  assert.ok(page.includes('#archive='+plate+'">'+(record.compare?'Compare with the reconstruction':'View in the player archive')))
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
// Only the exhibit and the pedestal have both live and fixed versions.
const manifest=readFileSync('projects/statue-of-liberty/research/views.sha256','utf8').trim().split('\n')
const newPlates=archive.items.filter(item=>typeof item.match==='object')
assert.deepEqual(newPlates.map(item=>item.id),['3a53267','12641'])
assert.deepEqual(views.map(view=>String(view.id)),archive.items.filter(a=>a.match).map(a=>a.id))
assert.equal(views.length,5)
assert.equal(manifest.length,2)
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const player=readFileSync('dist/statue-of-liberty.html','utf8')
for(const item of archive.items){
 const record=catalogue.records.find(r=>r.plate===item.id)
 assert.equal(item.crop,undefined)
 assert.equal(!!item.fixed,record.compare)
 assert.ok(item.links.some(([href])=>href===item.src))
 assert.ok(!player.includes(item.src)&&(!item.fixed||!player.includes(item.fixed)))
 if(!record.sha256)continue
 assert.equal(record.rights,'No known restrictions on publication.')
 assert.equal(digest('dist/'+item.src),record.sha256)
 assert.ok(record.source.startsWith('https://tile.loc.gov/storage-services/service/pnp/'))
 const {width,height}=item.match??{width:1024,height:723}
 assert.equal(item.ratio,width/height)
 const jpeg=readFileSync('dist/'+item.src)
 let frame=2
 while(jpeg.readUInt16BE(frame)!==0xffc0)frame+=2+jpeg.readUInt16BE(frame+2)
 assert.equal(jpeg.readUInt16BE(frame+5),height)
 assert.equal(jpeg.readUInt16BE(frame+7),width)
}
for(const item of newPlates){
 const {width,height,shot,lens,offset}=item.match
 const file='dist/'+item.fixed
 assert.ok(manifest.includes(digest(file)+'  view'+item.id+'.webp'))
 const webp=readFileSync(file)
 assert.equal(webp.toString('ascii',8,12),'WEBP')
 const size=webp.toString('ascii',12,16)==='VP8X'?
   [webp.readUIntLE(24,3)+1,webp.readUIntLE(27,3)+1]:[webp.readUInt16LE(26),webp.readUInt16LE(28)]
 assert.deepEqual(size,[width,height])
 // Both the live camera and the fallback use this same full-frame divider.
 const controls={imageFrame:{style:{setProperty(k,v){this[k]=v}}},divider:{setAttribute(k,v){this[k]=v}},photoLabel:{},modelLabel:{}}
 for(const split of [item.split,0,50,100]){
   setDivider(id=>controls[id],split)
   assert.equal(controls.imageFrame.style['--cut'],split+'%')
   assert.equal(controls.photoLabel.hidden,split===0)
   assert.equal(controls.modelLabel.hidden,split===100)
 }
 // Normalized landmarks on the full files. The replica's longer arm
 // runs out of frame. Check both rim edges, grip, wrist and handle tip.
 const [chapter,anchors]={
   '3a53267':[1,[[[-1.02,16.14,.58],.415,.39],[[.33,16.05,3.42],.62,.39],
     [[.07,13.32,2.8],.57,.52],[[0,11.6,1],.46,.60],[[.05,10.75,2.14],.525,.68]]],
   '12641':[11,[[[6,46.94,6],.503,.222],[[7.5,19.81,7.5],.50,.532],[[10.45,9,10.45],.51,.69],[[10.45,9,-10.45],.748,.67]]]
 }[item.id]
 assert.equal(stage(item.p).i,chapter)
 assert.equal(archive.first({index:chapter}),item.id)
 const [x,y,z,span,yaw,rise]=shot,d=span/(2*Math.tan(lens*Math.PI/360))
 const camera=new T.PerspectiveCamera(lens,item.ratio,.16,1800)
 camera.position.set(x+d*Math.sin(yaw),y+rise,z+d*Math.cos(yaw))
 camera.lookAt(x,y,z)
 camera.setViewOffset(width,height,width*offset,0,width,height)
 camera.updateMatrixWorld()
 const fort=chapter===11&&site.fort()
 for(const [point,u,v] of anchors){
   if(fort){
     const toward=new T.Vector3(...point).sub(camera.position)
     const ray=new T.Raycaster(camera.position,toward.clone().normalize(),0,toward.length())
     assert.equal(ray.intersectObject(fort).length,0,'Fort obscures pedestal landmark')
   }
   const q=new T.Vector3(...point).project(camera)
   assert.ok(Math.abs(.5+q.x/2-u)<.052&&Math.abs(.5-q.y/2-v)<.052,'Comparison landmark '+item.id+' '+point)
 }
}
const benchPrint=archive.items.find(a=>a.id==='14915')
assert.equal(benchPrint.match,undefined)
assert.ok(!benchPrint.fixed&&!benchPrint.note&&!existsSync(base+'view14915.webp'))
assert.equal(benchPrint.date,'Process reference')
assert.match(benchPrint.caption,/1881–83.*invented bench and gesture.*does not document work in 1875/)
assert.equal(archive.first({index:0}),benchPrint.id)
assert.ok(Math.abs(benchPrint.p*clock.duration-4.89)<1e-7)
const [torchPlate,stonePlate]=newPlates
assert.ok(torchPlate.split>=65&&torchPlate.split<=70)
assert.match(torchPlate.caption,/lengthens the arm and shortens the handle/)
assert.match(catalogue.byId.get('arm').context,/uspto.gov/)
assert.equal(stonePlate.date,'May 16, 1886')
assert.ok(stonePlate.split>=64)
assert.match(stonePlate.caption,/spring construction stage.*openings and fort wall differ/)
assert.match(catalogue.byId.get('pedestal-print').context,/govinfo.gov/)
assert.match(catalogue.byId.get('smoke').rights,/No item-specific publication advisory/)
assert.ok(!catalogue.byId.get('smoke').plate)
assert.equal(stage(stonePlate.p).frame,0)
console.log('Passed Liberty process reference, five comparisons, fixed files and projected landmarks.')
// The thumbnail run should filter one small panorama, even after returning
// from a full-size comparison. Reallocate shadows only when resolution changes.
{
 const sky=new T.Texture({width:4096,height:2048},T.EquirectangularReflectionMapping)
 sky.colorSpace=T.SRGBColorSpace
 const room=new T.Scene(),shadow=new T.DirectionalLight().shadow,reflection={}
 const resize=lightingSize(room,sky,shadow,reflection)
 let copies=0,disposed=0
 const saved=globalThis.document
 try{
   globalThis.document={createElement:()=>({getContext:()=>({drawImage(image,x,y,w,h){
     assert.equal(image,sky.image)
     assert.deepEqual([x,y,w,h],[0,0,1024,512])
     copies++
   }})})}
   for(const _ of chapters)resize(460,240)
   const small=room.environment
   assert.equal(small.mapping,sky.mapping)
   assert.equal(small.colorSpace,sky.colorSpace)
   assert.deepEqual(shadow.mapSize.toArray(),[512,512])
   shadow.map={dispose(){disposed++}}
   for(const {width,height=1024} of views){
     resize(width,height)
     assert.equal(room.environment,sky)
     assert.equal(reflection.value,sky)
     assert.deepEqual(shadow.mapSize.toArray(),[1536,1536])
   }
   assert.equal(disposed,1)
   assert.equal(shadow.map,null)
   resize(460,240)
   assert.equal(room.background,small)
   assert.equal(reflection.value,small)
   assert.equal(copies,1)
 }finally{
   if(saved===undefined)delete globalThis.document
   else globalThis.document=saved
 }
}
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
for(const make of [site.scaffold,site.pylon,site.fort,site.pedestal,site.yard,site.crates,site.workshop,site.harbor,site.cutStone,site.highRig,site.pier,site.anchors,site.exhibition,site.capstan,site.traveler]){
 const m=make()
 assert.ok(m.instanceMatrix.array.every(Number.isFinite),make.name)
 assert.ok(Number.isFinite(m.boundingSphere.radius))
}
const clothes=wardrobe(),hands=site.trades(clothes.fedora)
const visitors=site.visitors(clothes,true)
assert.equal(visitors.children.reduce((sum,m)=>sum+m.count,0),23)
assert.ok(hands.attributes.color.array.every(Number.isFinite))
assert.notEqual(site.outrigger(0,3,1)[0],-site.outrigger(2,3,1)[0])
assert.ok(site.outrigger(1,5,1)[2]>site.outrigger(1,1,1)[2]+1)
assert.ok(site.outrigger(1,8,1)[2]<site.outrigger(1,5,1)[2]-1)
assert.deepEqual([40,40.3,41,42.69,43].map(t=>deckWork(t/156)),[false,true,true,true,false])
assert.ok(stage(40/156).scaffold>.99&&stage(40/156).skin>.98)
assert.equal(stage(43/156).i,5)
assert.equal(stage(48/156).i,6)
assert.deepEqual([58,58.61,60,61].map(t=>inHold(t/156)),[false,true,true,false])
assert.ok(ropeWork(128/156)&&!ropeDetail(128/156)&&ropeDetail(130/156))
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
for(const [start,end] of [[23,43],[103,139]]){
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
const ship=transport(scene,null,hands),rig=hoist(scene,values,fittings)
const tap=insideFinish(scene),haul=plankLift(scene),dress=finishers(scene),bolt=fastening(scene)
// Compare each articulated part with the actual instanced ironwork.
// Transform into each member's unit cube so angled members have tight bounds.
const tower=site.pylon(),unit=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
// The knee and horizontal tie behind the left fold once broke the surface.
{
 const [x,y,z,extent,yaw,dy]=liftShot(0,stage(106/156).u,0,false)
 const lens=new T.PerspectiveCamera(33,1.6,.16,1800),dist=extent/(2*Math.tan(33*Math.PI/360))
 lens.position.set(x+Math.sin(yaw)*dist,y+dy,z+Math.cos(yaw)*dist)
 lens.lookAt(x,y,z);lens.updateMatrixWorld()
 for(const [u,v] of [[246,291],[241,272],[248,298]]){
   const ray=new T.Raycaster()
   ray.setFromCamera({x:2*(u/760-.665),y:2*(.485-v/475)},lens)
   assert.ok(ray.intersectObjects([mesh,tower,armature])[0]?.object===mesh,'Copper covers knee and tie')
 }
}
// Intersect each member's endpoints with the scanned robe along a
// horizontal ray from the shaft. Cache intersections by height and azimuth
// because the fixed course geometry is identical across all 25 dates.
{
 const pos=mesh.geometry.attributes.position,rows=new Map(),samples=[]
 const ray=new T.Ray(),hit=new T.Vector3(),m=new T.Matrix4()
 for(let i=0;i<pos.count;i+=3){
   const tri=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(pos,i+k))
   const ys=tri.map(p=>p.y)
   for(let y=Math.floor(Math.min(...ys)*5);y<=Math.floor(Math.max(...ys)*5)&&y<=150;y++){
     if(!rows.has(y))rows.set(y,[])
     rows.get(y).push({tri,i})
   }
 }
 for(const group of [tower,armature])for(let j=0;j<group.count;j++){
   group.getMatrixAt(j,m)
   for(const tip of [-.5,.5])for(const [x,z] of group===tower?[[0,0],[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5]]:[[0,0]]){
     const p=new T.Vector3(x,tip,z).applyMatrix4(m)
     if(p.y<0||p.y>30)continue // The highest closed course at 124 s lies below 29 m.
     ray.origin.set(0,p.y,-.04*p.y)
     ray.direction.subVectors(p,ray.origin)
     const radius=ray.direction.length()
     if(radius===0)continue
     ray.direction.normalize()
     let r=Infinity,face
     for(const {tri,i} of rows.get(Math.floor(p.y*5))||[]){
       if(ray.intersectTriangle(...tri,false,hit)){
         const d=hit.distanceTo(ray.origin)
         if(d<r){r=d;face=i}
       }
     }
     if(face!==undefined)samples.push({j,group,p,face,gap:r-radius})
   }
 }
 assert.ok(samples.length>6000)
 let checked=0
 for(let t=100;t<=124;t++){
   const s=stage(t/clock.duration)
   rig(s,0,false)
   const selected=values.bay.value
   for(const {j,group,p,face,gap} of samples){
     if(p.y>values.ceiling.value)continue
     const bay=data.getW(face)
     if(bay>=0&&selected>=0){
       if(bay>selected||bay===selected&&values.shift.value.length()>0)continue
     }else if(data.getX(face)>values.skin.value)continue
     if(s.i===15&&data.getY(face)>1.5)continue
     checked++
     assert.ok(gap>=0,(group===tower?'Pylon ':'Contour ')+j+' crosses closed copper at '+t+' s')
   }
 }
 assert.ok(checked>50000)
}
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
 tap(insideWork(progress),seconds)
 haul(deckWork(progress),seconds)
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
const plank=scene.getObjectByName('Slung yard plank')
let lastHeight=-Infinity
for(let k=0;k<147;k++){
 const t=40.25+k/60
 haul(deckWork(t/156),t)
 assert.ok(plank.parent.visible&&plank.position.y>=lastHeight)
 lastHeight=plank.position.y
}
assert.ok(lastHeight>.1)
const review=[26,40,40.25,41,42.65,43,57,58,60.14,61,64,76,91,92,94,103,106,107.2,107.9,108,112,116,118,118.25,121,124,125.66,126,126.25,127.59,127.6,129,129.65,130,131,134,135.2,136,131+16/3,137.8]
const forward=review.map(snapshot)
for(let i=review.length-1;i>=0;i--)assert.deepEqual(snapshot(review[i]),forward[i])
// Compare every vertex of the hammer head with the nearby triangles
// of the replica. The entire stroke is a translation away from contact.
const hammer=scene.getObjectByName('Finishing hammer')
const near=mesh.geometry.attributes.position.array,points=[]
for(let j=0;j<near.length;j+=9){
 if(Math.abs(near[j]+1)<.5&&Math.abs(near[j+1]-16)<.5&&near[j+2]>3)
   points.push(...near.subarray(j,j+9))
}
const patch=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),mesh.material)
snapshot(126)
let contactGap=Infinity
for(const part of hammer.children){
 const pos=part.geometry.attributes.position,v=new T.Vector3()
 for(let j=0;j<pos.count;j++){
   v.fromBufferAttribute(pos,j).applyMatrix4(part.matrixWorld)
   const ray=new T.Raycaster(new T.Vector3(v.x,v.y-site.plinth,9),new T.Vector3(0,0,-1))
   contactGap=Math.min(contactGap,ray.intersectObject(patch)[0].point.z-v.z)
 }
}
assert.ok(contactGap>=0&&contactGap<.0002)
for(let k=0;k<117;k++){
 const t=125.65+k/60
 tap(insideWork(t/156),t)
 assert.ok(hammer.parent.visible&&hammer.position.z<=0)
 const eye=new T.Vector3(-3,16.45,1.75)
 const direction=new T.Vector3(-1,16,3.98+hammer.position.z).sub(eye)
 const ray=new T.Raycaster(eye,direction.clone().normalize(),.16,direction.length())
 assert.equal(ray.intersectObjects([tower,armature]).length,0,'Iron clear of finishing blow')
}
assert.equal(liftState(stage(135/156)).index,9)
assert.equal(liftState(stage(137.8/156)).index,-1)
// Compare the actual tool vertices to the changing profile, including
// the last blow when the handle comes closest to the surrounding lip.
const workshop=new T.Scene(),strike=atelier(workshop,null,hands)
const mallet=workshop.getObjectByName('Mallet'),steady=workshop.getObjectByName('Steadying iron')
const sheet=workshop.children[0].children.find(m=>m.morphTargetInfluences?.length)
// Test cloth triangles against the enclosing boxes in each tool's own
// frame, including the angled handle. Fingers intentionally grip the tools.
const smith=workshop.getObjectByName('Copper worker'),shirt=[],apron=[]
smith.traverse(part=>{
 if(!part.isMesh)return
 const dye=part.material.color.getHex()
 if([0xe3d2ad,0xd4c2a8,0xd0b998].includes(dye))shirt.push(part)
 if(dye===0x523324||dye===0xcd9252)apron.push(part)
})
assert.ok(shirt.length>=8&&apron.length>=15)
const clothFace=new T.Triangle()
function separate(fabric,solid,t){
 const geo=fabric.geometry,other=solid.geometry
 if(!geo.boundingBox)geo.computeBoundingBox()
 if(!other.boundingBox)other.computeBoundingBox()
 local.copy(solid.matrixWorld).invert().multiply(fabric.matrixWorld)
 if(!bounds.copy(geo.boundingBox).applyMatrix4(local).intersectsBox(other.boundingBox))return
 const {index,attributes}=geo
 for(let j=0;j<index.count;j+=3){
   clothFace.setFromAttributeAndIndices(attributes.position,index.getX(j),index.getX(j+1),index.getX(j+2))
   clothFace.a.applyMatrix4(local);clothFace.b.applyMatrix4(local);clothFace.c.applyMatrix4(local)
   assert.ok(!other.boundingBox.intersectsTriangle(clothFace),
     'Workshop contact at '+t+' between '+fabric.material.color.getHexString()+' and '+(solid.name||solid.material.color.getHexString()))
 }
}
// Measure the air gap between the underside of each strap and the sleeve
// at its crown. Use the torso frame so both rays follow the smith's lean.
const torso=smith.getObjectByName('Apron').parent
function strapFit(side){
 const up=new T.Vector3(0,1,0).transformDirection(torso.matrixWorld)
 const point=new T.Vector3(side*.149,.48,.01).applyMatrix4(torso.matrixWorld)
 const strap=new T.Raycaster(point,up).intersectObjects(apron,false)[0]
 const sleeve=new T.Raycaster(point.clone().addScaledVector(up,.15),up.clone().negate()).intersectObjects(shirt,false)[0]
 assert.ok(strap&&sleeve)
 const gap=strap.distance+sleeve.distance-.15
 assert.ok(gap>=0&&gap<.009,'Strap follows sleeve '+gap)
}
function contact(t){
 strike(true,t)
 workshop.updateMatrixWorld(true)
 strapFit(-1);strapFit(1)
 for(const part of mallet.children)separate(steady,part,t)
 for(const cloth of shirt)for(const leather of apron)separate(cloth,leather,t)
 for(const cloth of [...shirt,...apron])for(const part of [...mallet.children,steady])separate(cloth,part,t)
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
// Run both shader hooks against the renderer's standard source.
for(const part of [mesh,sheet]){
 const shader={...T.ShaderLib.standard,uniforms:{}}
 part.material.onBeforeCompile(shader)
 const map=shader.uniforms.blowMap.value
 assert.ok(map.generateMipmaps&&map.image.width===256)
 assert.ok(map.image.data.some(x=>x<90)&&map.image.data.some(x=>x>160))
 assert.match(shader.fragmentShader,/texture2D\(blowMap/)
 assert.ok(part.material.color.r>part.material.color.g&&part.material.roughness>=.55)
}
// Both palms bear on the blank at the rear bench. Keep the assistant
// and his hands left of the smith in the tighter portrait crop.
{
 const helper=workshop.getObjectByName('Bench assistant')
 const {joint,position}=helper.geometry.attributes
 const room=helper.parent.children.find(o=>o.isInstancedMesh&&o.count>100)
 const view=project(benchShot(5/7,true),390/844,.5)
 const contact=new Set()
 let right=0
 for(let j=0;j<position.count;j++){
   const p=new T.Vector3().fromBufferAttribute(position,j)
   const point=helper.localToWorld(p.clone())
   right=Math.max(right,view(point.toArray())[0])
   if(joint.getX(j)!==2||p.x<.38)continue
   const ray=new T.Raycaster(point.clone().add(new T.Vector3(0,.1,0)),new T.Vector3(0,-1,0))
   const hit=ray.intersectObject(room)[0]
   assert.ok(hit.distance>=.09999)
   if(hit.distance<.10001)contact.add(joint.getY(j))
 }
 assert.equal(contact.size,2)
 assert.ok(right<.1)
}
const impacts=blows.map(contact)
for(let i=blows.length-1;i>=0;i--){
 assert.deepEqual(contact(blows[i]),impacts[i])
 assert.equal(impacts[i][0],(i+1)/blows.length)
 assert.ok(Math.abs(impacts[i][1])<.0002)
}
assert.match(studyCaption(130/156,15,true,false),/Inside, others hammered out dents/)
assert.equal(studyCaption(130/156,15,true,true),undefined)
assert.equal(studyCaption(130/156,15,false,false),undefined)
assert.equal(studyCaption(58/156,7,false,false),undefined)
assert.ok(Math.abs(site.levels[1]-site.levels[0]-55*.3048)<1e-8)
// Each exposed girder must bear on the same continuous masonry course
// all the way back to the remaining cut wall.
{
 const section=site.cutStone(),iron=site.anchors()
 for(const y of site.levels)for(const side of [0,1]){
   const at=(u,h,v)=>new T.Vector3(...(side?[u,h,v]:[v,h,u]))
   const down=new T.Vector3(0,-1,0)
   for(const z of [-2.05,2.05]){
     const underside=new T.Raycaster(at(4,y-.5,z),down.clone().negate()).intersectObject(iron)[0]
     const bearing=new T.Raycaster(at(4,y,z),down).intersectObject(section)[0]
     assert.ok(underside.point.distanceTo(bearing.point)<.00001)
   }
   const course=new T.Raycaster(at(4,y-.52,3),at(0,0,-1)).intersectObject(section)[0]
   const matrix=new T.Matrix4()
   section.getMatrixAt(course.instanceId,matrix)
   const support=unit.clone().applyMatrix4(matrix)
   assert.ok(support.containsPoint(at(4,y-.52,-3.4499))&&support.containsPoint(at(4,y-.52,2.05)))
 }
}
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
 assert.deepEqual(held(jointStart-.22),held(jointEnd+.22))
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
   detail.position.y=160;detail.updateMatrixWorld(true)
   for(const pt of [[-.395,-.15,bend(-.15)],[-.095,-.15,bend(-.15)],[.37,.105,.32],[-.39,.39,.1],[-.10,.39,.12]]){
     const v=new T.Vector3(...pt).applyMatrix4(detail.matrixWorld).project(lens)
     const u=(portrait?.5:.615)+v.x*.5,h=(portrait?.385:.485)-v.y*.5
     assert.ok(u>.035&&u<.965&&h>.045&&h<(portrait?.56:.73),'Full-screen hardware '+[aspect,k,u,h])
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
 const [x,y,z,extent,yaw,dy,fov=33]=shot
 const lens=new T.PerspectiveCamera(fov,aspect,.16,1800)
 const dist=extent*(aspect<.9?1.44:1)/(2*Math.tan(fov*Math.PI/360))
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
 const interior=project(interiorShot(0,portrait),aspect,.665)
 for(const pt of [[-1,16,4.08],[-.6,16.65,3.33]]){
   const [u,v]=interior(pt)
   assert.ok(u>.04&&u<.97&&v>.06&&v<.58,'Interior finishing task '+[aspect,u,v])
 }
 const yard=project(parisShot(stage(40/156),portrait,false),aspect,.665)
 for(const point of [[-6,46,4.5],[8,36,7],[-11,39,5],[-13,8,12],[13,8,12]]){
   const [x,y]=yard(point)
   assert.ok(x>.01&&x<.985&&y>.05&&y<.84,'Yard tower and roofs '+[aspect,x,y])
 }
 const vessel=scene.children[0],deck=vessel.children.find(m=>m.isInstancedMesh&&m.count>100)
 const crew=vessel.children.find(m=>m.geometry===hands)
 snapshot(58)
 const atSea=project(crossingShot(stage(58/156).u,portrait,false),aspect,.545)
 for(const point of [[-32,7,0],[25,3,0],[19.01,21.86,0],[0,27,0]]){
   const [x,y]=atSea(new T.Vector3(...point).applyMatrix4(vessel.matrixWorld).toArray())
   assert.ok(x>.005&&x<.995&&y>.045&&y<.83,'Flag and hull '+[aspect,x,y])
 }
 // Sight lines to the three near crew must clear the hanging boats.
 for(let k=0;k<24;k++){
   const time=58.6+k*.1
   snapshot(time)
   const [x,y,z,e,a,h]=crossingShot(stage(time/156).u,portrait,true)
   const r=e*(portrait?1.44:1)/(2*Math.tan(33*Math.PI/360))
   const eye=new T.Vector3(x+r*Math.sin(a),y+h,z+r*Math.cos(a))
   for(const j of [3,4,5]){
     const m=new T.Matrix4()
     crew.getMatrixAt(j,m)
     const head=new T.Vector3(0,1.64,0).applyMatrix4(m).applyMatrix4(crew.matrixWorld)
     const ray=new T.Raycaster(eye,head.clone().sub(eye).normalize(),0,eye.distanceTo(head)-.1)
     assert.equal(ray.intersectObject(deck).length,0,'Clear head aboard ship')
   }
 }
 for(const t of [106,112,115,121]){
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
     if(portrait&&t===112)assert.ok(Math.min(fixed[0],moving[0])>.065,'Left margin '+[fixed,moving])
     samples++
   }
   assert.ok(samples>0&&release===0)
   const [u,v]=projectPoint([x+w/2+1.31,y+h,index===1?8.3:6])
   assert.ok(u>.05&&u<.94&&v>.1&&v<.57,'Worker in view at '+t)
   summerFrame(t)
   if(t===121)assert.ok(values.ceiling.value>46&&values.skin.value>.5)
 }
 if(portrait){
   const cage=project(liftShot(4,stage(121/156).u,0,true),aspect,.5)
   assert.ok(cage([.32,32.86,-1.59])[1]>.125)
   const autumn=project(shoulderShot(stage(128/156).u,0,true),aspect,.5)
   for(const point of [[.32,32.86,-1.59],[-6,41,4.5],[-1.18,15.8,4.84]]){
     const [x,y]=autumn(point)
     assert.ok(x>.06&&x<.94&&y>.09&&y<.63,'Head, hand and finishers '+[x,y])
   }
 }
 // Sight lines to both hands must clear the actual stage bridle.
 rig(stage(112/156),0,false)
 scene.updateMatrixWorld(true)
 const board=platform.children.find(o=>o.isInstancedMesh&&o.visible)
 const guide=platform.getObjectByName('Guide')
 const gripView=project(liftShot(1,stage(112/156).u,0,portrait),aspect,.665)
 const screenPoint=p=>{
   const [x,y]=gripView(p.toArray())
   return new T.Vector2(x*aspect,y)
 }
 for(const name of ['Left hand','Right hand']){
   const hand=screenPoint(guide.getObjectByName(name).getWorldPosition(new T.Vector3()))
   for(let j=0;j<board.count;j++){
     const m=new T.Matrix4()
     board.getMatrixAt(j,m)
     const end=u=>screenPoint(new T.Vector3(0,u,0).applyMatrix4(m).applyMatrix4(board.matrixWorld))
     const a=end(-.5),line=end(.5).sub(a)
     if(line.lengthSq()===0)continue
     const t=T.MathUtils.clamp(hand.clone().sub(a).dot(line)/line.lengthSq(),0,1)
     assert.ok(hand.distanceTo(a.addScaledVector(line,t))>(portrait?.006:.012),'Bridle clear of '+name)
   }
 }
 const close=project(finisherShot(stage(130/156).u,0,portrait),aspect,.665)
 for(const point of [[-1.18,15.95,4.84],[.92,18,4.73]]){
   const [x,y]=close(point)
   assert.ok(x>.08&&x<.94&&y>.11&&y<.66,'Rope work visible')
   assert.ok(y-close([point[0],point[1]+1,point[2]])[1]>.09,'Close enough to see hands')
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
 assert.ok(inner>outer+.01&&screen([2.335,9.4,8.3])[0]>outer+.02,'Sheet and worker against harbor')
 const line=fittings[1][0].map((n,k)=>(n+fittings[1][1][k])/2+pick.offset[k])
 assert.ok(screen(line)[0]+.005<screen([1.52,8.27,7.79])[0],'Hoist clear of guide board')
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
console.log('Passed Liberty closed copper clearance at 100–124 s, guide grips and bench assistant')
console.log('Passed Liberty yard task, ship silhouette and crew clearance, copper maps, bracing and autumn landmarks')
console.log('Passed Liberty fitter clearance, tower and truss framing, full-screen study and portrait crops')
console.log('Passed Liberty yard silhouettes, cargo section, fastening, rope seats and harbor separation')
console.log('Passed Liberty projected openings, tool framing, exterior continuity and harbor return')
console.log('Passed Liberty shirt, apron and tool clearance')
console.log('Passed Liberty tool contact, five held courses, stage clearance and interior cut timing')
console.log('Passed Liberty chronology, contact, ten copper fits in each city, mesh scale and reverse staging')
