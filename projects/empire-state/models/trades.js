import {worker} from './highsteel.js'
import {surface as M} from './kit.js'
import {level,during} from '../research/survey.js'

// Share the climbing study's articulated figure. Translate its isolated
// stage coordinates back onto a real work deck, with +X along the track.
const sides=[-1,1],steel=0x594d42
function pose(b,x,y,z,dir,cloth,hands,{stride,wrap,lean=.17,h=.84,tilt=-.23,turn=0,pants=0x3d4450}={}){
  const at=(dx,dy,dz)=>[x+dir*dx,y+dy-1200,z+dir*dz]
  worker(b,{hip:at(0,h,0),shoulders:at(lean,h+.5,0),front:[dir,0,0],
    feet:sides.map(s=>({p:at(...(stride?stride(s):[s*.16,0,s*.16]))})),
    hands:hands.map(p=>({p:[p[0],p[1]-1200,p[2]],wrap})),
    cloth,pants,tilt,turn,cap:pants})
}

export function station(b,x,y,z){
  const stop=3.015,arrive=during(x,stop-.63,stop)
  // Plank walk between the rails. Each planted foot stays put for half
  // a stride. The cart slows to rest with the hands still on the bar.
  b.box(-6,y+.085,z,22,.042,.64,0x967659,M.timber)
  for(const d of sides){
    b.box(x-.865,y+.79,z+d*.34,.065,.61,.066,steel,M.steel)
    b.box(stop+d*1.43,y+1.56,z-1.12,.19,3.12,.19,steel,M.steel)
    b.beam(stop+d*1.43,y+2.05,z-1.12,stop+d*.53,y+3.05,z-1.12,.12,.13,steel)
  }
  b.cable([x-.865,y+1.085,z-.37],[x-.865,y+1.085,z+.37],.061,0x88633b)
  // Overhead trolley at the landing, clear of the incoming stone.
  b.box(stop,y+3.09,z-1.12,3.12,.21,.22,steel,M.steel)
  b.box(stop,y+3.27,z-.23,.18,.29,2.66,steel,M.steel)
  for(const d of sides)b.beam(stop+d*1.43,y+1.9,z-1.12,stop,y+3.19,z+.94,.16,.17,steel)
  b.box(stop,y+3.04,z,.44,.31,.38,0x4a4039,M.steel)
  for(const d of sides)b.cable([stop+d*.1,y+2.93,z],[stop+d*.1,y+2.16,z],.03)
  b.cable([stop-.16,y+2.16,z],[stop+.16,y+2.16,z],.21,steel)
  const cycle=(x+12)/1.24
  pose(b,x-1.57,y+.106,z,1,0xb28d66,sides.map(s=>[x-.854,y+1.1155,z+s*.204]),{
    wrap:true,lean:.265-.048*arrive,h:.804+.022*Math.cos(4*Math.PI*cycle),
    stride:s=>{
      const v=(cycle+(s+1)/4)%1
      const u=during(v,.5,1)
      return [1.24*(.25-v+u),.133*Math.sin(Math.PI*u),s*.154]
    }})
  pose(b,stop+1.42,y+.106,z,-1,0x769090,sides.map(s=>[stop+.91-.17*arrive,
    y+1.365+.14*(1-arrive)*(s===1?1:.25),z-s*.21]),{lean:.13+.085*arrive,tilt:-.36,pants:0x544133})
}

// An inferred work stage. Keep the forge away from the joint and the
// two ends of the riveting operation on opposite faces of one column.
export function gang(b,time,end){
  const y=level(29)+.23,z=-21.84
  const point=(x,h,d=0)=>[x,y+h,z+d]
  const bar=(a,c,r)=>b.cable(a,c,r,steel)
  const post=(x,d,h,r)=>b.rod(x,y+h/2,z+d,r,h,steel,M.steel)
  for(let i=0;i<11;i++)b.box(...point(20,-.072,.43-i*.256),11,.144,.249,0x9f7857,M.timber)
  for(let i=15;i<=25;i+=2){
    b.box(...point(i,-.25,-.64),.19,.21,3.4,steel,M.steel)
    b.beam(...point(i,-2,.14),...point(i,-.31,-1.99),.15,.15,steel)
  }
  const sway=Math.sin(time*3)
  pose(b,16.58,y,z-1.38,-1,0xc7b598,[point(16.23,1.82+.12*sway,-1.2),
    point(15.96,1.32,-1.59)],{tilt:.8,turn:.4,lean:.06})
  const hand=point(14.99,1.32+.08*sway,-1.58),grip=point(15.16,.98,-1.39)
  pose(b,15.57,y,z-1.47,-1,0x87543d,[grip,hand],{tilt:.67,lean:-.055,h:.75})
  b.cable(end,hand,.035)
  b.cable(hand,grip,.035)
  b.cable(grip,point(15.44,.04,-1.06),.035)
  // Heater and tongs over the firepot.
  for(const s of sides)for(const d of sides)post(18.73+.22*s,-1.11+.21*d,.76,.037)
  b.rod(...point(18.73,.81,-1.11),.4,.17,steel,M.steel)
  b.rod(...point(18.73,.903,-1.11),.319,.034,0xbd5422,M.luminous,.65)
  const tongs=point(18.4,1.06+.055*sway,-1.13)
  bar(tongs,point(18.84,.932,-1.08),.041)
  pose(b,17.83,y,z-1.15,1,0xa88860,[tongs,point(18.23,.88,-.88)],{tilt:-.6,h:.72,lean:.26})
  // Catching can and handle.
  const can=point(19.59,1.13+.12*sway,-1.47)
  b.rod(...can,.177,.34,0x766657,M.steel)
  b.rod(can[0],can[1]+.17,can[2],.155,.01,0x231f1a)
  bar(can,point(20.09,1.12,-1.42),.047)
  pose(b,20.34,y,z-1.29,-1,0x738698,[point(19.91,1.145+.043*sway,-1.44),point(19.87,.91,-1.5)],{turn:.42})
  b.box(...point(22.2,.91,-.232),.46,.66,.043,steel,M.steel)
  for(const k of sides){
    for(let j=0;j<4;j++)b.part('round').block(...point(22.2+.152*k,.66+j*.15,-.256),.055,.055,.038,0xab9374)
    const tool=point(22.2+k*.56,.93)
    bar(point(22.2+k*.22,.93),tool,k>0?.125:.082)
    bar(tool,point(tool[0],.68),.071)
    pose(b,22.2+k*1.03,y,z,-k,k>0?0x98654c:0xc0b38e,
      [point(tool[0],.7),point(22.2+k*.415,.989)],{h:k>0?.613:.67,lean:.25,tilt:-.41})
    if(k>0){
      const trail=point(23.09,.026,-.39)
      b.cable(point(tool[0],.68),trail,.038)
      b.cable(trail,point(25.36,.026,-.44),.038)
    }
  }
}

// Temporary work platform outside the circular frame. A pair of fitters
// work at the junction between a radial seat and the outer ring.
export function fitters(b,y,time,rise){
  for(let i=0;i<6;i++)b.box(0,y-.063,-3.82-i*.275,5.8,.126,.266,0x9d7752,M.timber)
  for(const x of [-2.47,0,2.47]){
    b.box(x,y-.24,-3.96,.22,.26,3.52,steel,M.steel)
    b.beam(x,y-2.4,x?-2.51:-3.55,x,y-.37,-5.18,.13,.13,steel)
  }
  const z=-4.31
  b.box(0,y+.52,z,.21,1.04,.23,steel,M.steel)
  b.beam(0,y+.95,z,0,y+rise,-3.55,.17,.17,steel)
  b.box(0,y+.94,z,.34,.38,.28,0x927961,M.steel)
  for(const s of sides){
    b.beam(0,y+.94,z,s*1.115,y+Math.min(1.94,rise),-4.16,.114,.125,steel)
    for(const dy of [.83,1.05])b.cable([s*.095,y+dy,z-.14],[s*.095,y+dy,z-.19],.064,0xceb796)
  }
  for(const s of sides){
    const x=s*.248
    for(let i=0;i<3;i++)b.cable([x*.68,y+.83+.107*i,z],[x,y+.83+.107*i,z],.055,0xa1937e)
    const hand=[x,y+.943,z]
    const grip=[s*.54,y+.92+s*.16+.075*Math.sin(time*4),z-.15]
    b.cable(hand,grip,.052,0xc4ad88)
    b.cable([x,y+.943,z-.073],[x,y+.943,z+.064],.095,steel)
    pose(b,s*.95,y,z-.34,-s,s>0?0xb99469:0x708790,[grip,hand],
      {h:s>0?.59:.77,lean:.22,tilt:s>0?-.2:-.45,pants:s>0?0x403529:0x314050})
  }
}
