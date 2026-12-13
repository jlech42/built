import {surface as M} from './kit.js'
import {ft,rng} from '../research/survey.js'

// Approximate profiles and locations in the Midtown grid. The tops distinguish
// directions of view from the work, especially on the high steel.
const ivory=0xd7c8af, iron=0x48403a, copper=0x557369
const sides=[-1,1]
function terraces(b,x,z,steps,c){
  let y=0
  for(const [top,w,d,shift=0] of steps){
    x+=shift
    b.box(x,(top+y)/2,z,w,top-y,d,c,M.office,2.88,(top-y)/Math.max(1,Math.round((top-y)/3.8)))
    b.box(x,top-.24,z,w+.68,.51,d+.68,ivory)
    b.box(x,top-.92,z,w+.41,.43,d+.41,iron)
    y=top
  }
}
function ribs(b,x,z,w,d,lo,hi,c){
  for(const dir of sides){
    for(let i=0;i<=8;i++){
      const h=hi-lo+(i%2===0?1:0)
      b.box(x+(i/8-.5)*w,lo+h/2,z+dir*d/2,.83,h,.88,c)
      b.box(x+dir*w/2,lo+h/2,z+(i/8-.5)*d,.91,h,.76,c)
    }
  }
}
function lexington(b){
  // Chanin, southwest of Lexington and 42nd.
  terraces(b,448,-647,[[61,61,59],[92,53,47,-3],[115,44,41,-4],[188,37,34,-3],[197,34,31],[203,23,20]],0xb99772)
  ribs(b,438,-647,37,34,115,192,0xd0ae8d)
  ribs(b,438,-647,34,31,189,198,ivory)

  // Chrysler. Seven lobes per elevation. The subdivided planes share the
  // flag's vertex grid. Metal mode -2 arches them around a solid core.
  const x=558,z=-720
  terraces(b,x,z,[[63,61,59],[104,54,46],[131,42,41],[204,34,34],[221,31,31]],0xd5cdbc)
  ribs(b,x,z,34,34,133,204,ivory)
  for(const i of sides)for(const j of sides)
    b.beam(x+13*i,196,z+13*j,x+20*i,198,z+20*j,1.64,1.74,0xc2c6c9,M.metal)
  for(let i=0;i<7;i++){
    const r=15.6-i*1.88,y=215+8.5*i,h=17.5-i*.77
    b.box(x,y+5,z,2*r-1,10,2*r-1,0x838b8f,M.metal)
    for(let side=0;side<4;side++){
      const a=side*Math.PI/2
      b.part('flag').block(x+Math.sin(a)*r,y+h/2,z+Math.cos(a)*r,r*2,h,.81,0xd5d8d8,M.metal,-2,11-i,a)
    }
  }
  const tip=1046*ft
  b.part('cone').block(x,(tip+273)/2,z,5.2,tip-273,5.2,0xd7dbd8,M.metal)
}
function madison(b){
  // New York Life's gilded pyramid at 26th Street.
  terraces(b,291,555,[[53,109,60],[77,73,52],[135,48,41],[145,39,37]],0xb8a58c)
  ribs(b,291,555,48,41,66,139,ivory)
  b.box(291,166,555,39,42,37,0xd9a74d,M.metal,-1,.08)
  // Metropolitan Life campanile. The clock discs and tall lantern predate
  // the later simplification of the tower's marble facing.
  const x=248,z=755
  terraces(b,291,792,[[47,110,61]],0xb69d7d)
  terraces(b,x,z,[[46,25,26],[142,23,25],[156,25,27],[172,22,24]],ivory)
  for(const s of sides){
    for(const k of sides)b.box(x+s*10.6,94,z+k*11.5,2.65,99,2.7,ivory)
    for(let i=-2;i<=2;i++){
      b.box(x+3.38*i,164,z+s*12,1.91,12,.27,iron)
      b.box(x+s*11,164,z+3.46*i,.27,12,1.91,iron)
    }
    for(const [dx,dz] of [[s,0],[0,s]]){
      const offset=dx?11.48:12.48
      const face=d=>[x+dx*(offset+d),123,z+dz*(offset+d)]
      b.cable(face(0),face(.56),9.28,iron)
      b.cable(face(.55),face(.74),26*ft,0xe2cea2,M.luminous,.03)
      const [a,h,c]=face(.8)
      b.beam(a,h,c,a+dz*2.86,h+1.5,c+dx*2.86,.47,.47,iron)
      b.beam(a,h,c,a,h-2.14,c,.46,.46,iron)
    }
  }
  b.box(x,185.5,z,22,27,24,copper,M.metal,-1,.26)
  b.rod(x,202,z,3.14,6,ivory)
  b.part('cone').block(x,208,z,6.86,6,6.86,copper,M.metal)
  b.rod(x,211.84,z,.42,3,ivory,M.metal)
}
function park(b,x,z,w,d){
  const random=rng(412)
  b.box(x,.4,z,w,1,d,0x656042,M.trees)
  for(const i of sides)b.beam(x+i*w*.45,1,z-d*.45,x-i*w*.45,1,z+d*.45,4.5,.32,0x9d8868,M.gravel)
  for(let i=0;i<83;i++){
    const t=6+random()*8
    b.rod(x+(random()-.5)*(w-12),t*.56,z+(random()-.5)*(d-12),t*.62,t,0x535436,M.trees)
  }
}

export function landmarks(b){
  lexington(b)
  madison(b)
  park(b,150,713,110,219)
  park(b,-118,-684,163,136)
  b.box(14,12,-684,92,24,136,0xd4c8a8,M.office,4,8)
  // The Hotel New Yorker, looking west. Keep the courts open between the
  // center pavilion and the corner returns.
  const x=-847,z=0
  terraces(b,x,z,[[32,83,58],[68,81,35],[106,68,28],[127,47,25],[145,25,20]],0xb79779)
  for(const k of sides){
    terraces(b,x+30*k,z,[[64,19,56],[86,17,46],[101,15,39]],0xb79779)
    ribs(b,x+30*k,z,19,56,32,66,0xc5ab8a)
  }
  terraces(b,x,z,[[67,24,59],[96,21,49],[121,18,37],[136,16,29]],0xbda385)
}
