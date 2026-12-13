import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {clock,stage,chapters,usingDerrick} from '../projects/statue-of-liberty/construction/sequence.js'
import {frameCount,shot} from '../website/reel-shots.mjs'
import * as site from '../projects/statue-of-liberty/models/site.js'
import {surface} from '../projects/statue-of-liberty/models/surface.js'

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
for(const make of [site.scaffold,site.pylon,site.fort,site.pedestal,site.ship,site.yard,site.crates,site.workshop,site.harbor,site.pier,site.anchors,site.exhibition,site.capstan,site.traveler]){
 const m=make()
 assert.ok(m.instanceMatrix.array.every(Number.isFinite),make.name)
 assert.ok(Number.isFinite(m.boundingSphere.radius))
}
const bytes=readFileSync(base+'copper.bin')
const {mesh}=surface(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
mesh.geometry.computeBoundingBox()
assert.ok(Math.abs(mesh.geometry.boundingBox.max.y+site.plinth-92.99)<.04)
assert.ok(mesh.geometry.attributes.panelData.array.every(Number.isFinite))
console.log('Passed Liberty chronology, site geometry, mesh scale and reversible staging')
