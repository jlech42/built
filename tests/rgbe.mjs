import assert from 'node:assert/strict'
import {parseRGBE} from '../engine/renderer/rgbe.js'

function hdr(w,h,pixels){
  const header='#?RADIANCE\n# synthetic\nFORMAT=32-bit_rle_rgbe\n\n-Y '+h+' +X '+w+'\n'
  return Uint8Array.from([...Buffer.from(header),...pixels])
}
assert.deepEqual(parseRGBE(hdr(2,1,[128,64,32,129,255,255,255,0])),{
  width:2,height:1,data:new Float32Array([1,.5,.25,0,0,0])
})
const row=[2,2,0,8, 131,8,5,1,2,3,4,5, 136,16, 136,32, 136,136]
const pixels=hdr(8,2,[...row,...row.slice(0,-1),137])
const expected=[8,8,8,1,2,3,4,5].flatMap(r=>[r,16,32])
assert.deepEqual([...parseRGBE(pixels.buffer).data],[...expected,...expected.map(x=>x*2)])
assert.throws(()=>parseRGBE(pixels.slice(0,-1)),/packet/)
assert.throws(()=>parseRGBE(hdr(8,1,[2,2,0,8,137,1])),/packet/)
assert.throws(()=>parseRGBE(hdr(8,1,[2,2,0,8,0])),/packet/)
assert.throws(()=>parseRGBE(hdr(1,1,[])),/pixels/)
