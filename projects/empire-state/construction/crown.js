import {deck,summit,plate,during} from '../research/survey.js'
import {surface as M} from '../models/kit.js'
import {fitters} from '../models/trades.js'
import {day,clock} from './timeline.js'
const turn=Math.PI*2
const silver=0xb6b7b6, aluminum=0xd4d0c5, charcoal=0x3c3735,glass=0x55666a

function ring(b,y,r,h,color,kind=M.metal){
  b.part('drum').block(0,y,0,r*2,h,r*2,color,kind)
}
function raisedFlag(b,time){
  const x=plate(85).w-1, z=-plate(85).h+1, f=during(time,day(919)+.18,day(919)+.646)
  b.rod(x,deck+4.3,z,.078,8.6,charcoal)
  b.part('flag').block(x+1.97,deck+1.2+f*6.25,z,3.94,2.12,.02,0x9e3328,M.banner)
}
// The stepped base, paired landings and truncated cone follow the Feb 1931
// mast elevation. Model 1,250 feet including the mooring head, with no aerial.
export function crown(b,s,cutaway){
  if(s.t>=day(919)&&s.t<day(1101))raisedFlag(b,s.t)
  if(s.steel<86)return
  if(s.stone>85&&!cutaway){
    const p=plate(85)
    for(const k of [-1,1]){
      for(const [w,d,y,h,c] of [[.44,.4,.34,.72,aluminum],[.075,.075,1.16,.088,silver]]){
        b.box(0,deck+y,k*(p.h-.25),p.w*2,h,d,c,M.metal)
        b.box(k*(p.w-.25),deck+y,0,w,h,p.h*2,c,M.metal)
      }
      for(let j=-12;j<=12;j++){
        b.box(j*1.7,deck+.91,k*(p.h-.25),.06,.46,.06,aluminum,M.metal)
        b.box(k*(p.w-.25),deck+.91,j*1.08,.06,.46,.06,aluminum,M.metal)
      }
    }
  }
  if(s.mast<=0)return
  const rise=summit-deck
  const top=rise*s.mast
  const skin=cutaway?0:s.panels*rise
  const heights=[0,3.7,6.4,8.9,11.5,14.1,20,26,32,38.2,44,49.2,51.7,54.6,57.2,60.2]
  for(let i=1;i<heights.length;i++){
    const base=heights[i-1],h=Math.min(top,heights[i])-base
    if(h<=.001||skin>base+h+.4)continue
    const r=base<13?6.21:base>54?2.47:3.55
    for(let k=0;k<8;k++){
      const a=k*turn/8, dx=Math.cos(a)*r,dz=Math.sin(a)*r
      const x=Math.cos(a+turn/8)*r,z=Math.sin(a+turn/8)*r
      b.box(dx,deck+base+h/2,dz,.27,h,.24,charcoal,M.steel)
      b.beam(dx,deck+base+h,dz,x,deck+base+h,z,.25,.28,charcoal)
      b.beam(dx,deck+base,dz,x,deck+base+h,z,.12,.12,charcoal)
    }
  }
  // A378, A380. Model the lateral supports and open circular head
  // before the glass and aluminum skin closes over them.
  if(top>=49.2&&skin<49.2){
    for(let j=0;j<24;j++){
      const node=(i,y,r)=>[r*Math.sin(i*turn/24),deck+y,r*Math.cos(i*turn/24)]
      const h=Math.min(54.6,top)
      for(const y of [49.2,h])b.beam(...node(j,y,4.31),...node(j+1,y,4.31),.19,.24,silver)
      if(j%3===0)b.beam(...node(j,49.2,3.55),...node(j,49.2,4.31),.22,.25,charcoal)
      if(h>49.2)b.beam(...node(j,49.2,4.31),...node(j,h,4.31),.118,.14,charcoal)
    }
    if(!cutaway&&top>53&&s.t<day(1120))fitters(b,deck+51.94,clock.onScreen(s.t),Math.min(top,54.6)-51.94)
  }
  const levels=[[0,3.7,20,16],[3.7,6.4,19.2,15.3],[6.4,8.9,17.5,14.6],[8.9,11.5,16,14],[11.5,14.1,14,13]]
  for(const [lo,hi,w,d] of levels){
    if(skin<=lo)continue
    const h=Math.min(hi,skin)-lo
    b.box(0,deck+lo+h/2,0,w,h,d,lo===0?glass:silver,lo===0?M.glass:M.metal)
    for(const u of [0,.29,.58,.84]){
      if(h<u*(hi-lo))continue
      b.box(0,deck+lo+u*(hi-lo),0,w+.35,.15,d+.35,aluminum,M.metal)
    }
    if(lo===0)for(let j=-8;j<=8;j++)for(let k of [-1,1])b.box(j*1.14,deck+h/2,8*k,.15,h,.18,silver,M.metal)
  }
  if(skin<=14.1)return
  const h=Math.min(49.4,skin)-14.1
  ring(b,deck+14.1+h/2,4.68,h,glass,M.glass)
  for(let i=0;i<36;i++){
    const yaw=i*turn/36
    b.box(4.69*Math.sin(yaw),deck+14.1+h/2,4.69*Math.cos(yaw),i%9===0?.53:.128,h,.31,aluminum,M.metal,0,0,yaw)
  }
  for(let k=0;k<4;k++){
    const yaw=Math.PI*.25+k*turn*.25
    // Three interleaved fins at each corner. Streamlined shoulders at the tips.
    for(let j=0;j<3;j++){
      const r=5.48+j*.87,max=26-j*5.45
      const height=Math.min(max,h)
      const x=Math.sin(yaw),z=Math.cos(yaw)
      const stem=Math.min(height,max-6.1)
      b.box(r*x,deck+14.1+stem/2,r*z,1.68,stem,1.34,silver,M.metal,0,0,yaw)
      for(let f=-1;f<=1;f++)b.box(r*x+f*.58*z,deck+14.1+stem/2,r*z-f*.58*x,.135,stem,1.48,aluminum,M.metal,0,0,yaw)
      if(height>stem){
        const slope=height-stem
        b.beam(x*r,deck+14.1+stem,z*r,x*(r-.94*slope/6.1),deck+14.1+height,z*(r-.94*slope/6.1),1.67,1.35,aluminum,M.metal)
      }
    }
  }
  for(let i=14.3;i<14.1+h;i+=1.67)ring(b,deck+i,4.78,.078,aluminum)
  if(skin<49.4)return
  for(const [a,d,r] of [[49.4,50.6,5.14],[50.6,52.6,4.83],[52.6,54.6,5.22],[54.6,56.08,3.78],[56.08,57.5,4.13]]){
    const amt=Math.min(skin,d)-a
    if(amt<=0)continue
    const window=a===50.6||a===54.6
    ring(b,deck+a+amt/2,r,amt,window?glass:silver,window?M.glass:M.metal)
    for(let v=.04;v<amt;v+=window?4:.44)ring(b,deck+a+v,r+.14,.14,aluminum)
    if(window)for(let i=0;i<24;i++){
      const yaw=i*turn/24
      b.box(r*Math.sin(yaw),deck+a+amt/2,r*Math.cos(yaw),.13,amt,.15,silver,M.metal,0,0,yaw)
    }
  }
  if(skin<57.5)return
  for(let i=0;i<24;i++){
    const y=57.5+.119*i
    if(skin>y)ring(b,deck+y,3.94-i*.098,.133,aluminum)
  }
  if(skin>60.24)ring(b,deck+60.52,.63,.87,aluminum)
  for(let i=0;i<8&&skin>59;i++){
    const yaw=i*turn/8
    b.rod(3.31*Math.sin(yaw),deck+58.46,3.31*Math.cos(yaw),.38,.57,charcoal)
  }
}
