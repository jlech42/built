import assert from 'node:assert/strict'
import './golden-gate-lift.mjs'
import './golden-gate-loading.mjs'
import {verifyStructure} from './golden-gate-structure.mjs'
import {verifyCameras} from './golden-gate-direction.mjs'
import {verifyCrowds} from './golden-gate-crowds.mjs'
import * as fs from 'node:fs'
import {build} from '../projects/golden-gate/models/model.js'
import {photos,chapters,events,sources,references} from '../projects/golden-gate/research/history.js'
import {compose} from '../projects/golden-gate/cinematography/cinematography.js'
import {span,side,road,ft,cable,top} from '../projects/golden-gate/research/survey.js'
import {arm} from '../projects/golden-gate/construction/span.js'
import {steelHeight} from '../projects/golden-gate/construction/towers.js'
import {cameras} from '../projects/golden-gate/cinematography/cameras.js'
import {month,pos,duration,beats} from '../projects/golden-gate/construction/timeline.js'
const dir='dist/'
const {parts,movers,boats,steam}=build()
verifyCrowds(parts)
verifyStructure(parts)
assert.ok(parts.every(p=>Number.isFinite(p.c)&&p.m.length===16&&p.m.every(Number.isFinite)&&p.end>p.start))
assert.equal(chapters.length,8)
assert.equal(references.length,chapters.length)
assert.equal(events.length,34)
assert.equal(photos.length,8)
assert.equal(photos.filter(p=>cameras[p.id]).length,7)
const all=[...chapters,...events].sort((a,b)=>a[0]-b[0])
assert.deepEqual(beats.slice(0,-1).map(a=>a[0]),all.map(c=>c[0]))
for(const [i,[t,s]] of beats.slice(0,-1).entries()){
 assert.ok(s>=4.5)
 assert.equal(month(pos(t)),t)
 const rate=(all[i][i===0||chapters.includes(all[i])?2:1].split(' ').length*60/s)
 if(rate>230)console.log('reading rate',t,Math.round(rate))
}
for(const p of photos){
 assert.equal(month(pos(p.t)),p.t)
 assert.ok(fs.statSync(dir+'archive'+p.id+'.jpg').size>10000)
 if(cameras[p.id])assert.ok(cameras[p.id].eye.concat(cameras[p.id].aim,cameras[p.id].fov).every(Number.isFinite))
}
for(const f of movers){
 assert.ok(Number.isFinite(f.first+f.last)&&f.first<f.last)
 const end=Math.min(f.last,52.91),start=Math.max(.13,f.first)
 if(end<=start)continue
 const dates=Array.from({length:11},(_,i)=>start+(end-start)*(i/11))
 const results=dates.map(t=>f(t))
 for(let i=10;i>=0;i--){
   let x=results[i]
   assert.ok(x.length>=3&&x.every(v=>v==null||Number.isFinite(v)),String(x)+' '+f)
   assert.deepEqual(x,f(dates[i]))
 }
}
let previous=0
for(let i=0;i<=25000;i++){
 const p=i/25000,t=month(p)
 assert.ok(Math.abs(p-pos(t))<.0000001)
 assert.ok(t>previous);previous=t
 if(i%12===0){
   for(let mode=0;mode<=6;mode++){
     for(let aspect of [390/844,844/390,16/9,4/3]){
       const v=compose(t,mode,aspect)
       assert.ok(v.every(Number.isFinite)&&v[4]>0&&v[2]>0)
     }
   }
 }
}
assert.ok(Math.abs(span/ft-4200)<.001&&Math.abs(top/ft-746)<.001)
assert.ok(Math.abs(road(-span/2)/ft-268.70)<.001)
assert.ok(Math.abs(cable(0)-top)<.001)
assert.ok(Math.abs((top-cable(-span/2))/ft-470)<.001)
assert.ok(steelHeight(18,true)===top&&steelHeight(23,false)===0&&steelHeight(30,false)===top)
assert.ok(arm(46.3667)<span/2&&Math.abs(arm(46.57)-span/2)<.001)
assert.ok(Math.abs(arm(46.57,false)-side)<.001)
let last=0
for(let i=0;i<=1000;i++){
 const d=arm(41.55+i*5.02/1000)
 assert.ok(d>=last);last=d
}
const active=t=>parts.filter(p=>p.start<=t&&p.end>t)
assert.ok(active(52.854).filter(p=>p.kind==='visitor').length>5000)
assert.equal(active(52.854).filter(p=>p.kind==='enamel').length,0)
assert.ok(active(52.888).filter(p=>p.kind==='enamel').length>300)
assert.ok(boats.length===6&&steam.length<=8)
for(let k=0;k<=150;k++){
 const t=month(k/150)
 const locs=boats.map(b=>b.motion(t))
 for(let a=0;a<locs.length;a++)for(let b=0;b<a;b++)assert.ok(Math.hypot(locs[a][0]-locs[b][0],locs[a][2]-locs[b][2])>50)
}
for (const [file,n] of [['shore',1200*960],['swell',512*512*4]])assert.equal(fs.statSync(dir+'bay/'+file+'.bin').size,n)
const ridges=fs.readFileSync(dir+'bay/ridges.bin'),nx=ridges.readUInt16LE(0),nz=ridges.readUInt16LE(2)
verifyCameras(ridges,nx,nz,parts)
assert.equal(ridges.length,4+2*(nx+nz)+4*nx*nz)
console.log('Passed: '+parts.length+' parts, '+movers.length+' reversible motions, '+all.length+' captions, '+photos.length+' photos, '+duration.toFixed(2)+' seconds, '+nx+'x'+nz+' terrain.')
