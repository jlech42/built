import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from '../dist/engine/renderer/three.js'
import {landscape} from '../dist/projects/golden-gate/models/bay.js'
import {sharedScene,prewarm} from '../dist/projects/golden-gate/lift/render.js'
import {liftStart,liftEnd,month,duration} from '../projects/golden-gate/construction/timeline.js'

// Withhold idle time while seeking straight into the insert in either
// direction. A late callback must never replace the scene under the viewer.
for(const path of [[0],[52],[0,month(90/duration)],[52,liftEnd]]){
 const jobs=[]
 let builds=0
 function* build(){yield;builds++}
 const prepare=prewarm(build(),job=>jobs.push(job))
 path.forEach(prepare)
 assert.equal(builds,0)
 assert.equal(jobs.length,path.length-1)
 if(jobs.length)jobs.shift()()
 assert.equal(builds,0)
 prepare(liftStart)
 assert.equal(builds,1)
 jobs.forEach(run=>run())
 prepare(liftEnd)
 prepare(liftStart+.01)
 assert.equal(builds,1)
}

// Exercise both terrain builders with the shipped bytes. Only image
// decoding and GPU calls are stubbed. No new I/O during a lift seek.
const {fetch}=globalThis,load=T.TextureLoader.prototype.load
try{
 const files=[],maps=[]
 globalThis.window={}
 globalThis.devicePixelRatio=1
 globalThis.fetch=async (path,{integrity})=>{
   files.push(path)
   const body=readFileSync('dist/'+path)
   assert.equal(integrity,'sha256-'+createHash('sha256').update(body).digest('base64'))
   return new Response(body)
 }
 T.TextureLoader.prototype.load=function(path,done){
   const data=readFileSync('dist/'+path)
   const [,id]=path.match(/^bay\/(\w+)\.webp$/)
   const extended=data.toString('ascii',12,16)==='VP8X'
   const dims=extended?[data.readUIntLE(24,3)+1,data.readUIntLE(27,3)+1]:
     [data.readUInt16LE(26),data.readUInt16LE(28)]
   const side=({concrete:768,steel:512,timber:512})[id]||1024
   assert.deepEqual(dims,id==='clouds'?[4096,2048]:[side,side])
   maps.push(id)
   done()
   return new T.Texture()
 }
 const canvas={getContext:()=>({}),width:800,height:500,addEventListener(){}}
 let land
 const renderer={domElement:canvas,capabilities:{maxSamples:4},extensions:{has:()=>false},shadowMap:{},
   setRenderTarget(){},
   render(scene){
     land??=scene.children.find(o=>o.geometry?.attributes.cavity)?.geometry
   }}
 const env=landscape(new T.Scene(),renderer,new T.DirectionalLight(),()=>{})
 await env.ready
 for(const id of maps){
   const texture=env.uniforms[id].value
   assert.equal(texture.wrapS,T.RepeatWrapping)
   assert.equal(texture.wrapT,T.RepeatWrapping)
   assert.equal(texture.colorSpace,T.NoColorSpace)
 }
 let scene
 const jobs=[]
 function* build(){
   scene=yield* sharedScene(canvas,renderer,env.uniforms,env.takeRidges())
 }
 const prepare=prewarm(build(),job=>jobs.push(job))
 prepare(month(82/duration))
 while(jobs.length)jobs.shift()()
 assert.equal(env.takeRidges(),null)
 scene.resize(800,500)
 function draw(t){
   scene.draw(t,0)
   return [...scene.cam.position,...scene.cam.quaternion,scene.cam.fov]
 }
 const start=draw(0)
 assert.notDeepEqual(draw(30),start)
 assert.deepEqual(draw(0),start)
 const normals=land.attributes.normal.array.slice()
 land.computeVertexNormals()
 assert.ok(normals.every((v,i)=>v===land.attributes.normal.array[i]))
 assert.deepEqual(files.sort(),['bay/ridges.bin.gz','bay/shore.bin.gz','bay/swell.bin.gz'])
 assert.equal(maps.length,10)
 assert.equal(new Set(maps).size,10)
}finally{
 globalThis.fetch=fetch
 T.TextureLoader.prototype.load=load
 delete globalThis.window
 delete globalThis.devicePixelRatio
}
console.log('Passed Golden Gate shared terrain, WebP maps, idle prewarm and immediate lift seeks.')
