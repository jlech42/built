import assert from 'node:assert/strict'
import {lookFrom,dolly} from '../engine/cameras/dolly.js'
import {insert} from '../engine/renderer/insert.js'

// Changing a shot's composition must not change the requested eye position.
for(const eye of [[22,4,9],[-14,72,15],[-2,-4,-6],[9,22,-7]]){
 const pose=lookFrom(eye,[2,5,7],30,.72,.43)
 const [x,,d,angle,h,,,z]=pose
 assert.ok(Math.hypot(x+d*Math.cos(angle)-eye[0],h-eye[1],z+d*Math.sin(angle)-eye[2])<1e-8)
 assert.deepEqual(dolly(pose,pose,.72),pose)
}

let sizes=[],calls=[]
const renderer={
 autoClear:false,
 getClearAlpha(){return .5},getClearColor(value){return value.setHex(0x121212)},getRenderTarget(){return 42},
 setRenderTarget(target){this.target=target},
 setClearColor(color,alpha){this.clear=[color?.getHex?.()??color,alpha]}
}
const local={
 cam:{fov:40},
 resize(w,h){sizes.push([w,h])},
 draw(t,mode){
   assert.equal(renderer.autoClear,true)
   renderer.setRenderTarget(7)
   if(t<0)throw Error('Interrupted draw')
   calls.push([t,mode])
 }
}
const paint=insert(renderer,local)
for(const t of [4,8,4]){
 assert.equal(paint(t,640,360),local.cam)
 assert.equal(renderer.autoClear,false)
 assert.equal(renderer.target,42)
}
assert.deepEqual(calls,[[4,0],[8,0],[4,0]])
assert.throws(()=>paint(-1,390,844),/Interrupted draw/)
assert.equal(renderer.autoClear,false)
assert.equal(renderer.target,42)
assert.deepEqual(sizes,[[640,360],[390,844]])
assert.deepEqual(renderer.clear,[0x121212,.5])
