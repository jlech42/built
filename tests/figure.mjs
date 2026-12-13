// Exercise the lazy loader against the actual built binaries, offline.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {Vector3,Box3,Triangle,Ray,Matrix4,PerspectiveCamera} from '../engine/renderer/three.js'
import {Batch} from '../projects/empire-state/models/kit.js'
import {momentAt} from '../projects/empire-state/cinematography/moments.js'
import {studyCamera} from '../projects/empire-state/cinematography/studies.js'

const requests=[]
const saved=globalThis.fetch
const trial=await import('../projects/empire-state/models/portraits.js?trial')
const meshes=trial.portraitShapes()
const {icarus:shape,rest:seat}=meshes
const sizes=[]
const warn=console.warn
try{
  globalThis.fetch=path=>{
    requests.push(path)
    const bytes=readFileSync('dist/'+path)
    sizes.push(bytes.length)
    return new Response(bytes)
  }
  for(const t of [0,1,85,103,117])trial.portraits.prepare(t)
  assert.equal(shape.index,null)
  assert.deepEqual(requests,[])
  const pending=trial.portraits.prepare(118)
  assert.equal(trial.portraits.prepare(120),pending)
  const fallback=new Batch()
  trial.portraits(fallback,'icarus',.65)
  assert.equal(fallback.streams.skull.count,1)
  let painted=0
  trial.portraits.prepare(125,'icarus',()=>painted++)
  await pending
  assert.equal(painted,1)
  assert.deepEqual(requests,['empire-state/figure/icarus.bin'])
  assert.ok(sizes[0]<450_000)
  assert.equal(seat.index,null)
  // A direct, paused landing must repaint once. A seek away cancels
  // only the redraw, so the loaded mesh is ready on the return journey.
  const direct=await import('../projects/empire-state/models/portraits.js?direct')
  await direct.portraits.prepare(135,'rest',()=>painted++)
  assert.equal(painted,2)
  assert.deepEqual(requests,['empire-state/figure/icarus.bin','empire-state/figure/rest.bin'])
  const total=sizes[0]+sizes[1]
  assert.ok(total<600_000,'Compressed pair must stay below 600 KB')
  console.log('Icarus + rest',sizes[0],'+',sizes[1],'=',total,'bytes')
  const loading=trial.portraits.prepare(134,'rest',()=>painted++)
  trial.portraits.prepare(90)
  await loading
  assert.equal(painted,2)
  assert.equal(requests.length,3)
  assert.equal(seat,trial.portraitShapes().rest)

  const warnings=[]
  console.warn=(...args)=>warnings.push(args)
  const failures=[
    ()=>Promise.reject(Error('offline')),
    ()=>new Response(null,{status:404}),
    ()=>new Response('invalid gzip'),
    ()=>new Response(gzipSync(Buffer.alloc(12)))
  ]
  for(const [i,fail] of failures.entries()){
    globalThis.fetch=fail
    const broken=await import('../projects/empire-state/models/portraits.js?failure='+i)
    const key=i%2?'rest':'icarus'
    await broken.portraits.prepare(key==='rest'?135:125,key,()=>painted++)
    const b=new Batch()
    broken.portraits(b,key,.65)
    assert.equal(b.streams.skull.count,1)
    assert.equal(b.streams[key],undefined)
    assert.equal(painted,2)
  }
  assert.equal(warnings.length,failures.length)
}finally{
  globalThis.fetch=saved
  console.warn=warn
}
assert.equal(shape,trial.portraitShapes().icarus)
const {position,normal,textile}=shape.attributes
assert.equal(position.count,textile.count)
assert.ok(shape.index.array.every(i=>i<position.count))
assert.ok(normal.array.every(Number.isFinite))
const batch=new Batch()
function sample(seconds){
  batch.reset()
  const {key,u}=momentAt(seconds)
  trial.portraits(batch,key,u)
  const {position,normal}=meshes[key].attributes
  assert.equal(batch.streams[key].count,1)
  assert.ok(!batch.streams.skull&&!batch.streams.shoe)
  return createHash('sha256').update(position.array).update(normal.array).digest('hex')
}
const times=[121,121.5,122,123,124,125,126.2,127,128,128.95]
const rest=position.array.slice()
const hashes=times.map(sample)
assert.notEqual(hashes[0],hashes[6])
assert.equal(hashes[5],hashes[6])
assert.deepEqual(times.reverse().map(sample),hashes.reverse())

// Check movement in real space at both extremes of the study's sine wave.
// The upper reach and lower grip must stay put even away from the hold.
function pose(sway){
  batch.reset()
  trial.portraits(batch,'icarus',.65+Math.asin(sway)/7)
}
for(const sway of [-1,1]){
  pose(sway)
  let torso=0,highElbow=0,lowElbow=0
  for(let i=0;i<rest.length;i+=3){
    const x=rest[i],y=rest[i+1],z=rest[i+2]
    const moved=Math.hypot(position.array[i]-x,position.array[i+1]-y,position.array[i+2]-z)
    if(y<.31||Math.hypot(x+.686,y-1.136,z)<.108||Math.hypot(x+.402,y-.471,z)<.108)
      assert.equal(moved,0)
    if(Math.hypot(x+.635,y-.919,z+.148)<.082&&moved>.006)highElbow++
    if(Math.hypot(x+.157,y-.458,z-.098)<.08&&moved>.002)lowElbow++
    if(y>.43&&y<.47&&z<-.12&&moved>.001)torso++
  }
  assert.ok(torso>10&&highElbow>10&&lowElbow>10)
}
pose(0)
assert.deepEqual(position.array,rest)

// Coordinates in the camera basis, in metres. The main line bends at B.
// Check both grips and soles independently at the hold and after a seek.
for(const seconds of [126.2,121,128.95]){
  sample(seconds)
  const gaps=[Infinity,Infinity,Infinity,Infinity]
  for(let i=0;i<position.array.length;i+=3){
    const x=position.getX(i/3),y=position.getY(i/3),z=position.getZ(i/3)
    for(const [k,u,v,dx,dy,r] of [[0,-130,227,60,-141,.017],[1,-70,86,81,-185,.019]]){
      const t=Math.max(0,Math.min(1,((x*165-u)*dx+(y*165-v)*dy)/(dx*dx+dy*dy)))
      const gap=Math.hypot(x-(u+t*dx)/165,y-(v+t*dy)/165,z)-r
      gaps[k]=Math.min(gaps[k],gap)
    }
    const xx=x-11/165,yy=y+99/165,d=Math.hypot(81,185)
    if(Math.abs(185*xx+81*yy)<.0755*d&&Math.abs(z)<.1925){
      const k=z<0?2:3
      gaps[k]=Math.min(gaps[k],(185*yy-81*xx)/d-.018)
    }
  }
  for(const gap of gaps)assert.ok(gap>=-.00005&&gap<.001,String(gaps))
}

// A chord between two clear vertices can still cut the wire. Check every
// triangle edge at the two grips, which stay fixed throughout the sway.
for(const [x,y,dx,dy,radius] of [[-130,227,60,-141,.017],[-70,86,81,-185,.019]]){
  const start=new Vector3(x/165,y/165,0),end=new Vector3((x+dx)/165,(y+dy)/165,0)
  const cable=new Ray(start,end.clone().sub(start).normalize())
  const a=new Vector3(),b=new Vector3(),closest=new Vector3()
  const index=shape.index.array
  let gap=Infinity
  for(let i=0;i<index.length;i++){
    a.fromBufferAttribute(position,index[i])
    b.fromBufferAttribute(position,index[i%3===2?i-2:i+1])
    if(Math.min(a.z,b.z)>.022||Math.max(a.z,b.z)<-.022)continue
    const dist=cable.distanceSqToSegment(a,b,closest)
    if(closest.y>=end.y)gap=Math.min(gap,Math.sqrt(dist)-radius)
  }
  assert.ok(gap>=0&&gap<.001,'Grip edge clearance '+gap)
}

const seatedTimes=[133,133.5,134,135,135.5,136.25,137,137.75,137.99]
const seatedHashes=seatedTimes.map(sample)
assert.equal(seatedHashes[4],seatedHashes[5])
assert.notEqual(seatedHashes[0],seatedHashes[4])
assert.deepEqual(seatedTimes.reverse().map(sample),seatedHashes.reverse())
const seated=seat.attributes.position
assert.equal(seated.count,seat.attributes.textile.count)
assert.ok(seat.index.array.every(i=>i<seated.count))
assert.ok(seat.attributes.normal.array.every(Number.isFinite))
const base=seated.array.slice()
for(const seconds of [135,136.25,137.99,133.5]){
  sample(seconds)
  for(let i=0;i<base.length;i+=3){
    if(base[i+1]>.25)continue
    for(let j=i;j<i+3;j++)assert.equal(seated.array[j],base[j])
  }
}

// Recover the two rings of white paper and check the opposing pads
// throughout the gesture, independently of the exporter's grip frame.
const dye=seat.attributes.textile
const paper=[],ash=new Set()
for(let i=0;i<seated.count;i++){
  const color=[dye.getX(i),dye.getY(i),dye.getZ(i)].reduce((c,x)=>256*c+Math.round(255*Math.sqrt(x)),0)
  if(color===0xfffbee)paper.push(i)
  if(color===0xbb6741)ash.add(i)
}
assert.equal(paper.length,24)
const vertex=i=>new Vector3().fromBufferAttribute(seated,i)
const center=ring=>ring.reduce((sum,i)=>sum.add(vertex(i)),new Vector3()).divideScalar(ring.length)
for(const t of [133,134,135,135.5,137.9,135]){
  sample(t)
  const start=center(paper.slice(0,12)),end=center(paper.slice(12))
  const length=start.distanceTo(end),radius=start.distanceTo(vertex(paper[0]))
  assert.ok(Math.abs(length-.084)<.0001&&Math.abs(radius-.0057)<.0001)
  const axis=end.clone().sub(start).normalize()
  const normal=new Vector3(-axis.y,axis.x,0)
  const gaps=[Infinity,Infinity]
  for(let i=0;i<seated.count;i++){
    if(seated.getZ(i)<.34||seated.getX(i)<.35||paper.includes(i)||ash.has(i))continue
    const v=vertex(i).sub(start),along=v.dot(axis)
    if(along<0||along>length)continue
    const side=Number(v.dot(normal)>0)
    gaps[side]=Math.min(gaps[side],v.addScaledVector(axis,-along).length()-radius)
  }
  for(const gap of gaps)assert.ok(gap>=0&&gap<.001,'Finger to paper '+gap)
}

// Project the fingertip silhouettes through the phone gate at the review
// frame. Keep daylight between hands and paper beyond the raised fingers.
const w=390,h=844
const {eye,target,vertical,fx,fy,zoom}=studyCamera(momentAt(135),w/h)
const camera=new PerspectiveCamera(vertical,w/h,.65,31500)
camera.zoom=zoom
camera.position.fromArray(eye)
camera.lookAt(...target)
camera.setViewOffset(w,h,(.5-fx)*w,(.5-fy)*h,w,h)
camera.updateMatrixWorld()
const a=batch.streams.rest.data
const transform=new Matrix4().set(a[0],a[4],a[8],a[3],a[1],a[5],a[9],a[7],a[2],a[6],a[10],a[11],0,0,0,1)
let nearBottom=-Infinity,farTop=Infinity,fingerTip=-Infinity,paperTip=-Infinity
for(let i=0;i<seated.count;i++){
  const p=vertex(i)
  if(p.x<.32||p.y<.175||p.y>.5||ash.has(i))continue
  const screen=p.clone().applyMatrix4(transform).project(camera)
  const x=(1+screen.x)*w/2,y=(1-screen.y)*h/2
  if(p.z<.2)farTop=Math.min(farTop,y)
  if(p.z>.3&&p.y>.26){
    nearBottom=Math.max(nearBottom,y)
    if(paper.includes(i))paperTip=Math.max(paperTip,x)
    else fingerTip=Math.max(fingerTip,x)
  }
}
assert.ok(farTop-nearBottom>3&&farTop-nearBottom<10,'Separate hands at 135 s')
assert.ok(paperTip-fingerTip>3&&paperTip-fingerTip<7,'Cigarette silhouette at 135 s')

// Project the fixed lower body into the girder basis. Check the interiors
// of both flanges and the web with a 0.01 mm allowance for float rounding.
const across=new Vector3(1,0,-.43).normalize(),front=new Vector3().crossVectors(across,new Vector3(0,1,0))
const gaps=[Infinity,Infinity,Infinity]
const points=Array.from({length:seated.count},(_,i)=>{
  const p=new Vector3().fromBufferAttribute(seated,i)
  const local=new Vector3(p.dot(across),p.y,p.dot(front))
  if(Math.abs(local.z)<.195){
    if(p.x<.1&&p.y>-.02)gaps[0]=Math.min(gaps[0],p.y)
    if(p.y<-.32){
      const k=p.z<.075?1:2
      gaps[k]=Math.min(gaps[k],p.y+.389)
    }
  }
  return local
})
for(const gap of gaps)assert.ok(gap>=-.00001&&gap<.001,String(gaps))
const triangle=new Triangle()
for(const [top,bottom,width] of [[0,-.042,.39],[-.389,-.431,.39],[-.0205,-.3995,.028]]){
  const steel=new Box3(new Vector3(-.5,bottom,-width/2),new Vector3(4.5,top,width/2)).expandByScalar(-.00001)
  const idx=seat.index.array
  for(let i=0;i<idx.length;i+=3){
    triangle.set(points[idx[i]],points[idx[i+1]],points[idx[i+2]])
    assert.ok(!steel.intersectsTriangle(triangle),'Girder intersection at triangle '+i/3)
  }
}
console.log('Passed lazy figure loads, fallback, cable grips, soles, seat, cigarette, phone pose and reverse seeks')
