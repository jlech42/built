import {during,mix} from '../research/survey.js'
import {day} from './timeline.js'
import {surface as M} from '../models/kit.js'
import {colors as C} from './frame.js'

const stone=0xd8cbb4, dark=0x352f2b, trim=0x977556
const seat=19.19, pier=4.08, face=65.55
const letter={
  E:[[.88,1,0,1,0,0,.91,0],[0,.5,.69,.5]],
  M:[[0,0,0,1,.51,.39,1,1,1,0]],
  P:[[0,0,0,1,.6,1,.84,.86,.84,.68,.62,.51,0,.51]],
  I:[[.46,0,.46,1],[.19,0,.73,0],[.19,1,.73,1]],
  R:[[0,0,0,1,.6,1,.84,.86,.84,.68,.62,.51,0,.51],[.38,.51,.96,0]],
  S:[[.86,.84,.66,1,.28,1,.058,.817,.08,.654,.78,.403,.88,.2,.646,0,.194,0,0,.19]],
  T:[[.5,0,.5,1],[0,1,1,1]],
  A:[[0,0,.49,1,1,0],[.21,.38,.797,.38]]
}
function inscription(b){
  const name='EMPIRE STATE'
  for(let j=0;j<name.length;j++){
    if(name[j]===' ')continue
    for(const path of letter[name[j]])for(let i=2;i<path.length;i+=2){
      const v=k=>[face+.056,22.913+path[k+1]*.579,2.62-j*.444-path[k]*.332]
      b.beam(...v(i-2),...v(i),.065,.069,0xcea052,M.gild)
    }
  }
}
export function carvedStone(t){
  const f=t-day(1027)
  const up=during(f,.01,.58),swing=during(f,.52,.79),seated=during(f,.78,.92)
  const x=mix(68.97,face+.019,swing)
  const y=mix(12.44,seat+.49,up)-.49*seated
  const z=pier+.2*(1-swing)*Math.sin(f*13)
  return {x,y,z,reach:swing*(1-during(f,.91,1.14)),hook:[x+.46,y+4.64+1.43*during(f,.95,1.4),z]}
}
function setting(b,t){
  if(t<day(1027)||t>day(1106))return
  const y=18.13
  for(let i=0;i<8;i++)
    b.box(66.57+i*.229,y-.11,pier,.219,.21,9.19,0x98734e,M.timber)
  for(const z of [pier-4,pier-2.3,pier+2.3,pier+4]){
    b.beam(65.44,y-3.11,z,68.38,y-.32,z,.207,.22,dark)
    b.box(67.02,y-.31,z,2.75,.22,.228,0x785c49,M.timber)
    b.box(68.28,y+.4,z,.093,1.14,.091,dark,M.steel)
  }
  for(const k of [-1,1])b.box(68.28,y+.92,pier+k*3.25,.072,.11,1.81,0x765642,M.timber)
  if(t>day(1029))return
  const {x,y:h,z,hook}=carvedStone(t)
  // A small projecting beam and hand tackle stand in for the stone hoist.
  b.box(65.53,28.1,pier,9.23,.27,.29,C.web,M.steel)
  b.beam(62,23,pier,69.44,27.91,pier,.26,.26,C.web)
  b.box(hook[0],27.87,z,.31,.27,.34,dark,M.steel)
  b.cable(hook,[hook[0],27.76,z],.037)
  b.rod(...hook,.142,.235,dark,M.steel)
  if(t<day(1028)+.068)for(const k of [-1,1]){
    const a=[x+.76,h+1.213,z+k*.686]
    b.cable(hook,a,.044,0x6a4f35)
    b.cable(a,[x+.76,h+.08,z+k*.686],.047,0x7a6049)
    b.box(x+.76,h+.17,z,.07,.131,1.51,0x816545,M.timber)
  }
}
function fluted(b,z,bottom,high,x,r){
  const y=(high+bottom)/2
  b.part('drum').block(x,y,z,2*r,high-bottom,2*r,stone,M.carve)
  for(let j=-4;j<=4;j++){
    const a=j*.324
    b.rod(x+Math.cos(a)*r*.94,y,z+Math.sin(a)*r*.94,r*.153,high-bottom,stone,M.carve)
  }
}
// A transom lattice, molded piers, tall triple window, paired attic lights
// and the two eagles framed over the doors. L pp. 14–15, P pp. 551–553.
export function fifth(b,t){
  const wall=(x,y,z,w,h,d,c,mat,u,v)=>b.box(x,y,z,w,h,d,c,mat,u,v,Math.PI/2)
  const bay=(x,y,z,w,h,num)=>{
    wall(x,y,z,w+.18,h+.19,.17,0x6e4637,M.metal)
    wall(x+.078,y,z,w,h,.092,0x212936,M.window,num,(z*53.44)%1)
    wall(x+.165,y,z,w+.012,.053,.092,0x70362d,M.metal)
    wall(x+.15,y-h/2,z,w+.38,.096,.28,0x978774,M.carve)
  }
  for(const k of [-1,1]){
    const z=pier*k
    b.box(65.09,11.1,z,.52,22.2,2.18,stone,M.carve)
    b.box(65.33,2.31,z,1.09,4.62,2.37,dark,M.metal)
    fluted(b,z,4.36,seat,face-.04,.78)
    for(let i=0;i<3;i++){
      // Street-level showcases, fluted capitals and ribbons of office glass.
      const center=k*(9.4+i*8.39)
      b.box(65.04,11.337,center,.48,22.67,8.39,stone,M.carve)
      b.box(65.37,2.5,center,.29,5.04,8.36,0x3d3937,M.metal)
      for(let j=-2;j<=2;j++){
        const a=center+1.48*j
        wall(65.56,2.56,a,1.38,3.71,.121,0x383837,M.glass)
        b.box(65.66,2.52,a-.7,.12,4.1,.076,0xbba077,M.metal)
      }
      b.box(65.54,4.68,center,.53,.29,8.17,trim,M.metal)
      for(const m of [-1,1]){
        const a=center+m*1.656
        for(let j=0;j<3;j++)bay(65.43,8.16+j*4.18,a,2.81,2.94,2)
        bay(65.36,20.53,a,2.47,2.13,2)
        fluted(b,center+m*3.71,5.04,18.41,65.28,.44)
        for(let j=0;j<5;j++){
          const head=center+m*3.71
          b.beam(65.77,17.85+j*.196,head,65.5,18.26+j*.169,head+.43,.18,.16,stone,M.carve)
          b.beam(65.77,17.85+j*.196,head,65.5,18.26+j*.169,head-.43,.18,.16,stone,M.carve)
        }
      }
    }
  }
  b.box(65.25,20.84,0,.55,6.38,12.26,stone,M.carve)
  b.box(65.28,24.046,0,.61,.142,12.48,0xc4b9a8,M.carve)
  b.box(65.23,11.39,0,.31,12.84,6.69,C.web,M.steel)
  for(let j=-1;j<=1;j++){
    const z=j*2.127
    wall(65.46,11.52,z,1.96,12.42,.13,0x222d32,M.glass)
    for(let k=-1;k<=1;k++)
      b.box(65.57,11.48,z+k*.626,.17,12.47,.068,0x6e6053,M.metal)
    for(const m of [-1,1])b.box(65.68,11.48,z+m*1.017,.47,12.6,.154,0x5a5042,M.metal)
    for(let i=0;i<8;i++){
      const y=5.61+i*1.53
      b.box(65.62,y,z,.13,.054,1.91,0x99846a,M.metal)
      if(i%3===1)for(let k=-2;k<=2;k++){
        const c=z+k*.36
        for(const side of [-1,1])b.beam(65.671,y,c,65.671,y+.69,c+side*.162,.051,.051,0xb9aa94,M.metal)
      }
    }
    wall(65.48,2.38,z,2.09,4.76,.2,0x3a3735,M.metal)
    wall(65.62,1.69,z,1.92,3.08,.12,0x292826,M.glass,1,-2)
    for(const k of [-1,1])b.box(65.75,1.68,z+k*.964,.18,3.11,.115,0xd8b277,M.gild)
    for(const h of [.33,3.22])b.box(65.76,h,z,.19,.15,2,0xc4aa80,M.gild)
    b.box(65.783,1.66,z,.18,3.16,.099,0xd7b587,M.gild)
    if(j){
      b.part('drum').block(65.59,3.27,z,1.99,.31,1.99,0x716350,M.metal)
      for(const k of [-1,1])b.rod(65.96,1.63,z+.891*k,.043,3.14,trim,M.metal)
    }
    for(const k of [-1,1])b.rod(65.93,1.34,z+k*.19,.04,.93,0xc59b5a,M.metal)
  }
  for(const y of [4.28,4.55,4.86,5.1])b.box(65.71,y,0,.79,.17,6.65,0x71624a,M.metal)
  for(const k of [-1,1])bay(65.583,20.62,k*1.36,1.43,2.19,1)
  for(let i=-5;i<=5;i++)for(let s of [-1,1]){
    const z=i*.562
    b.beam(65.59,17.74,z+s*.26,65.61,18.05,z-s*.26,.068,.087,0xc2b39c,M.carve)
  }
  if(t>=day(1027)){
    const {x,y,z}=carvedStone(t)
    b.part('eagle').block(x,y,z,1,1,1,0xd6c9b6,M.carve,0,0,Math.PI/2)
    b.part('eagle').block(face+.019,seat,-pier,1,1,1,0xd6c9b6,M.carve,0,0,Math.PI/2)
    setting(b,t)
  }
  if(t>=day(1101))inscription(b)
}
