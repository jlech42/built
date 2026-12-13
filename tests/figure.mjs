// Exercise the opt-in module against the actual built binary, offline.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Batch} from '../projects/empire-state/models/kit.js'
import {momentAt} from '../projects/empire-state/cinematography/moments.js'

const requests=[]
const saved=globalThis.fetch
let trial
try{
  globalThis.fetch=path=>{
    requests.push(path)
    const bytes=readFileSync('dist/'+path)
    assert.ok(bytes.length<450_000,'Compressed figure must stay below 450 KB')
    return new Response(bytes)
  }
  const normal=await import('../projects/empire-state/models/portraits.js?normal')
  assert.equal(normal.portraitShapes().icarus,undefined)
  assert.deepEqual(requests,[])
  globalThis.location={search:'?scene=icarus&figure=1'}
  trial=await import('../projects/empire-state/models/portraits.js?trial')
  assert.deepEqual(requests,['empire-state/figure/icarus.bin'])
}finally{
  globalThis.fetch=saved
  delete globalThis.location
}
const shape=trial.portraitShapes().icarus
const {position,normal,textile}=shape.attributes
assert.equal(position.count,textile.count)
assert.ok(shape.index.array.every(i=>i<position.count))
assert.ok(normal.array.every(Number.isFinite))
const batch=new Batch()
function sample(seconds){
  batch.reset()
  trial.portraits(batch,'icarus',momentAt(seconds).u)
  assert.equal(batch.streams.icarus.count,1)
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
const {pose}=await import('../projects/empire-state/models/figure.js')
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
console.log('Passed opt-in Icarus load, geometry, cable, foot iron and reverse seeks')
