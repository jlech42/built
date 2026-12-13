import {fifth} from './avenue.js'
import {surface as M, Batch, tone} from '../models/kit.js'
import {lot,plate,level,rng,clamp,during} from '../research/survey.js'
import {day,foundationAt,opening} from './timeline.js'
import {basementLift,bearing} from './rigging.js'
import {axes,lineZ,colors as C,column} from './frame.js'
const both=[-1,1]
const wood=0x957352
const [width,depth]=lot
export function excavation(){
  const b=new Batch(), random=rng(317)
  b.box(0,-11.6,0,width,1.8,depth,0x715d49,M.earth)
  for(const k of both){
    b.box(0,-5.4,k*(depth/2),width,10.8,1.25,0x695345,M.earth)
    b.box(k*width/2,-5.4,0,1.25,10.8,depth,0x75604d,M.earth)
    for(let x=-62;x<63;x+=3.6){
      b.box(x,-5,k*(depth/2-.76),.29,10,.32,wood,M.timber)
      b.beam(x,-10,k*25.15,x,-2.2,k*29.56,.26,.28,wood,M.timber)
    }
    for(let x=-29;x<30;x+=3.1)b.box(k*63.97,-5,x,.31,10,.3,wood,M.timber)
    for(let y=-9;y<=0;y+=2){
      b.box(0,y,k*(depth/2-.8),width,.43,.31,wood,M.timber)
      b.box(k*(width/2-.82),y,0,.31,.43,depth,wood,M.timber)
    }
  }
  for(let i=0;i<950;i++){
    const x=random()*124-62,z=random()*56-28,r=.13+random()**2
    b.box(x,-10.78,z,2*r,r*.74,r*1.5,tone(0x90816e,.64+random()*.56),M.earth,0,0,random()*5)
  }
  return b
}
export function footings(){
  const s=[]
  for(const x of axes(1)){
    for(const z of lineZ(plate(1),x))s.push(foundationAt(x,z))
  }
  return s
}
const piers=footings()
function sidewalk(b,t){
  for(const k of both){
    const z=32.45*k
    b.box(0,4.85,z,width+4,.4,4.5,wood,M.timber)
    b.box(0,3,z,width,3.35,.12,0x504a3d,M.timber)
    b.box(0,5.54,z+k*2.19,width+4,1.22,.15,0x795340,M.timber)
    for(let x=-64;x<67;x+=3.9){
      b.beam(x,3.42,z+k*2,x+1.32,4.77,z+k*2,.17,.17,wood,M.timber)
      b.beam(x,3.42,z+k*2,x-1.32,4.77,z+k*2,.17,.17,wood,M.timber)
      for(const a of both)b.box(x,2.51,z+a*2,.23,5,.23,wood,M.timber)
      b.box(x,4.57,z,.28,.26,4.5,C.web,M.steel)
    }
    for(const x of [-41,4,48]){
      b.box(x,2.51,z+.18*k,3.1,1.77,.24,0xc5ac77)
      b.box(x,2.51,z+.32*k,2.8,1.47,.05,0x3c433c)
    }
  }
  b.box(67,4.63,0,4.7,.45,64,wood,M.timber)
  for(let z=-30;z<32;z+=3.65)for(const x of [64.9,69])b.box(x,2.35,z,.24,4.7,.24,wood,M.timber)
  for(let z=-30;z<30;z+=3.65){
    b.beam(69,3.1,z,69,4.41,z+1.34,.16,.18,wood,M.timber)
    b.beam(69,3.1,z,69,4.41,z-1.34,.16,.18,wood,M.timber)
  }
  if(t>=day(1031))return
  b.box(67,6.5,-3,4.53,3.37,48,0x817264,M.masonry,2.3,3.5)
  b.box(67,8.22,-3,4.95,.25,48.4,0x3f3d37,M.roof)
  // Tar-paper seams, wood sash surrounds and stove flues on the temporary
  // offices are illustrative. They leave with the office after October.
  for(let z=-26;z<=20;z+=2.3){
    b.box(67,8.362,z,4.91,.053,.085,0x211f1c,M.roof)
    b.box(69.31,6.48,z,.11,3.23,.12,wood,M.timber)
  }
  for(let z=-24;z<18;z+=12){
    b.rod(66.1,9.06,z,.163,1.52,C.web,M.steel)
    b.part('cone').block(66.1,9.91,z,.69,.33,.69,C.web,M.steel)
  }
}
function grillage(b,x,y,z,size,detail){
  for(const k of [-1,0,1]){
    if(detail){
      for(const side of both){
        b.box(x,y+.15+side*.128,z+k*.51,size,.044,.33,C.edge,M.steel)
        b.box(x+k*.51,y+.45+side*.128,z,.33,.044,size,C.edge,M.steel)
      }
      b.box(x,y+.15,z+k*.51,size,.26,.064,C.web,M.steel)
      b.box(x+k*.51,y+.45,z,.064,.26,size,C.web,M.steel)
    }else{
      b.box(x,y+.15,z+k*.51,size,.3,.33,C.edge,M.steel)
      b.box(x+k*.51,y+.45,z,.33,.3,size,C.web,M.steel)
    }
  }
  b.box(x,y+.665,z,1.34,.13,1.34,C.steel,M.steel)
  if(detail)for(const i of both)for(const j of both){
    b.rod(x+i*.48,y+.72,z+j*.48,.049,.16,0x564a3f,M.steel)
    b.rod(x+i*.48,y+.75,z+j*.48,.084,.055,0x867a69,M.steel)
  }
}
// S 61 and 67 bracket the first basement framing and protective floor.
// Build out from the east. A platform needs steel and all four posts.
// Keep shafts for the low derricks and leave the pit visible below.
function basement(b,t,frame){
  const grid=axes(1),rows=lineZ(plate(1),0),y=level(0),rand=rng(414)
  const fixed=t>=day(416),edges=new Set()
  for(let i=1;i<grid.length;i++)for(let j=1;j<rows.length;j++){
    const l=grid[i-1],r=grid[i],a=rows[j-1],d=rows[j]
    const x=(l+r)/2,z=(a+d)/2,w=r-l,h=d-a
    // Reserve the neighboring bays for access to the active derrick.
    const open=x>11&&x<40&&z< -8&&z> -25&&a!==-20
    const start=Math.max(foundationAt(l,d).col,day(410)+(64-x)*.049+1.28*rand(),
      open?day(415)+.4:0)
    const cover=rand(),stack=rand()
    if(t<start)continue
    if(!fixed){
      // An adjacent bay may still be open on either side.
      for(const u of [l,r]){
        const key=(u===l?i-1:i)*16+j
        if(edges.has(key))continue
        edges.add(key)
        b.box(u,y-.32,z,.23,.55,h,C.web,M.steel)
        b.box(u,y-.04,z,.42,.08,h,C.edge,M.steel)
      }
      for(const v of [a,d]){
        const key=512+i*16+(v===a?j-1:j)
        if(edges.has(key))continue
        edges.add(key)
        b.box(x,y-.32,v,w,.55,.21,C.web,M.steel)
        b.box(x,y-.04,v,w,.08,.42,C.edge,M.steel)
      }
      if(t>start+.35)for(const k of both)b.box(x+k*w/6,y-.19,z,.19,.36,h,C.angle,M.steel)
    }
    if(frame||t<start+.4)continue
    if([0,18,49].some(u=>Math.abs(Math.abs(x)-u)<w/2+1&&
      Math.abs(Math.abs(z)-(u?10:0))<h/2+1))continue
    const crossing=j===4||j===8||i===12
    const laid=clamp((t-day(412)-(64-x)*.035-cover*2.34)/1.3)
    const landing=l===27.9&&a===-20
    const boards=landing?12:Math.max(crossing?3:0,Math.floor(laid*(cover>.55?2:cover>.34&&!crossing?6:12)))
    for(let k=0;k<boards;k++){
      const v=z+(k-5.5)*h/13
      b.box(x,y+.08,v,w-.025,.16,h/13-.017,tone(wood,.78+.47*((k*.37+cover)%1)),M.timber)
    }
    if(boards<10)continue
    if(landing){
      for(const k of both){
        b.box(x+2.2*k,y+.29,-17.55,.33,.26,1.6,wood,M.timber)
        if(!fixed)b.part('suit').block(x+1.8*k,y+.16,-18.58,1,1,1,
          k<0?0xbaa98e:0x755344,M.standing,0,0,-Math.PI/2)
      }
      if(fixed)b.box(x,y+.67,-17.55,6.4,.5,.31,C.web,M.steel)
    }else if(stack<.31){
      for(let k=0;k<5;k++)b.box(x+.16*Math.sin(k),y+.26+.2*k,z,w*.74,.19,.89,
        stack<.17?C.web:0xb08a61,stack<.17?M.steel:M.timber,0,0,cover*.12)
    }else if(stack>.78){
      for(const k of both)b.part('suit').block(x+k*.82,y+.16,z+.43*k,1,1,1,
        k<0?0xc1ae8d:0x494348,M.standing,0,0,k<0?0:Math.PI)
    }
  }
}
export function groundwork(b,s,frame=false){
  const {t}=s
  if(t<day(303))sidewalk(b,t)
  // Once the floors hide the pit, only the cutaway needs these members.
  if(t>day(502)&&!frame)return
  const random=rng(1930)
  // Broken spoil ridges on one lip of the pier holes (M1 01:35).
  const dirt=rng(317)
  if(t<day(416))for(const {x,z,pour} of piers){
    const side=dirt()>.5?1:-1
    if(Math.abs(z)>25||dirt()>.48)continue
    for(let j=-2;j<=2;j++){
      const h=.63+1.38*dirt(),offset=1.74+.39*dirt()
      if(t>pour+12)continue
      b.part('round').block(x+j*.57,-10.72,z+side*offset,1.4,h,1.07,0x806349,M.earth)
    }
  }
  if(t>=day(410)&&t<day(428))basement(b,t,frame)
  const motion=basementLift(t)
  for(const {x,z,pour,bed,col} of piers){
    const size=1.66+random()*.73
    if(t>=pour){
      const h=.18+1.39*during(t,pour,pour+1.7)
      b.box(x,-10.7+h*.5,z,size,h,size,0xa59580,M.concrete)
    }else{
      b.box(x,-10.52,z,size,.27,size,0x483e31,M.earth)
      if(t+4>pour)for(const side of both){
        b.box(x,-10,z+side*size/2,size,.75,.12,wood,M.timber)
        b.box(x+side*size/2,-10,z,.12,.75,size,wood,M.timber)
      }
    }
    const featured=x===bearing.x&&z===bearing.z
    if(t>=bed||featured&&motion.suspended){
      const y=-9.13+(featured?motion.base:0)
      grillage(b,x,y,z,size,featured)
      if(featured&&motion.suspended)for(const i of both)for(const j of both){
        b.cable([x+i*.51,y+.57,z+j*.74],motion.hook,.044,0x41352d)
      }
    }
    if(t>=col||featured&&motion.lifting){
      const dy=featured?motion.post:0
      column(b,x,z,-8.4+dy,-.1+dy,Math.abs(x)<30?.67:.48,featured)
      b.box(x,-8.17+dy,z,.88,.45,.88,C.edge,M.steel)
      if(featured)for(const k of both){
        if(motion.lifting)b.cable([x,-.1+dy,z+.23*k],motion.hook,.048)
        for(let j=0;j<18;j++)for(const i of both)
          b.part('round').block(x+.19*i,-7.86+dy+j*.174,z+.338*k,.057,.057,.039,0x81786c,M.metal)
      }
    }
  }
  if(t>day(502))return
  if(t>=day(331)&&t<day(408)){
    // Timber runways alongside the seat, visible in the April work log.
    for(const dir of [0,1]){
      const x=bearing.x-(dir?0:1.68),z=bearing.z+(dir?1.68:0)
      for(const k of both){
        b.box(x+dir*k*.87,-9.92,z+(1-dir)*k*.87,.186,1.56,.186,wood,M.timber)
        b.box(x+dir*k*.87,-9.26,z+(1-dir)*k*.87,dir?.16:1.04,.18,dir?1.04:.16,wood,M.timber)
      }
      for(let j=-1;j<=1;j++)
        b.box(x+(1-dir)*j*.318,-9.1,z+dir*j*.318,dir?2.11:.31,.14,dir?.31:2.11,0xa87d59,M.timber)
    }
  }
  // A temporary timber ramp, replaced by decking.
  if(t<day(404)){
    b.beam(-62,-10.21,21,-24,.1,34,4.75,.32,wood,M.timber)
    for(let k=1;k<=8;k++)b.box(-62+k*4,-10.5+k*.54,21+k*1.37,.46,k*1.08,.45,wood)
  }
  for(let i=0;i<58;i++){
    const irow=Math.floor(random()*9),z=(irow-4)*5.67
    const x=Math.round(random()*17-8)*5.68
    if(Math.abs(x)>34||Math.min(Math.abs(z-11),Math.abs(z+11))<2.5||
      Math.hypot(x-bearing.x,z-bearing.z)<5)continue
    for(let j=0;j<4;j++)b.box(x,-10.1+j*.245,z,4.55,.21,.74,i%2?C.web:wood,i%2?M.steel:M.timber)
  }
}

// Subassemblies of the five-story street wall, including the three central
// entrance bays on Fifth Avenue and the two entrances on each cross street.
export function entrance(b,t){
  const h=level(6)
  for(const k of both){
    b.box(0,h-.185,k*depth/2,width,.58,1.15,C.stone,M.limestone)
    b.box(0,5.51,k*depth/2,width,.66,.85,0x3b3733,M.metal)
    for(const x of [-25.4,25.4]){
      b.box(x,h*.5,k*30.74,9.94,h,.84,C.stone,M.limestone)
      b.box(x,10,k*31.19,7.56,19.36,.25,0x293030,M.glass)
      for(const i of both)b.box(x+1.44*i,10,k*31.35,.21,19,.3,C.trim,M.metal)
      b.box(x,4.86,k*32.34,10.4,.72,3.65,0x887a66,M.metal)
      b.box(x,4.91,k*32.34,10.46,.12,3.76,0xe1caa1,M.luminous,.28)
    }
    b.box(k*width/2,h-.22,0,.92,.58,depth,C.stone,M.limestone)
    for(let i=0;i<22;i++){
      const x=(i-10.5)*5.91
      b.box(x,12,k*30.83,.35,12.64,.34,C.stone,M.limestone)
    }
  }
  fifth(b,t)
}

// Pedestrian and car positions are functions of narrative seconds, separate
// from the structural sequence. Traffic direction follows the grid axes.
export function traffic(b,s,time){
  const random=rng(3141),audience=rng(501)
  const colors=[0x2e302c,0x463f36,0x272932,0x334945,0x612f26,0x9f6c24]
  const styles=['fedora','skirt','suit','coat','longcoat']
  // Platoons pass the two junctions in alternating phases. The distance
  // from 33rd to 34th gives one full cycle. The cars remain on their own
  // lanes through the junction, even when the viewer reverses the clock.
  const spacing=39.62+45.7,travel=time*7.21
  const loop=(v,span)=>(v+span*.5)%span-span*.5
  const cars=rng(194)
  // Passing traffic along Fifth, separate from the opening-day queue.
  if(s.t>=day(305)&&s.t<opening-4){
    for(const [lane,dir] of [[67.51,1],[68.29,-1]]){
      for(const [i,start] of [-9,-7.3,-4.7,3.47,5.3].entries()){
        const z=start+(dir<0?1.1:0)+dir*(time-185)*1.07
        if(dir<0&&i===0)continue
        const scale=.91+.033*(i%4)
        b.part(styles[(i+dir+1)%5]).block(lane,.13,z,scale,scale,scale,
          colors[(i+dir+1)%6],0,0,0,-dir*Math.PI/2)
      }
    }
  }
  for(const k of both){
    for(let i=0;i<6;i++){
      for(let row=0;row<3;row++){
        const a=i*spacing+travel+9*(row-1)
        const x=80+k*loop(a+spacing/2+3*cars(),6*spacing)
        const z=-45.7+k*loop(a+2*cars(),6*spacing)
        const color=colors[Math.floor(cars()*colors.length)]
        const model=Math.abs(z)<62&&s.t>=day(305)?['sedan','coupe','saloon'][i%3]:'touring'
        b.part(model).block(80-k*(2.14+(row===1?3.42:0)),0,z,1,1,1,color,0,0,0,-k*Math.PI/2)
        if(row!==1)b.part('touring').block(x,0,39.62+k*1.74,1,1,1,color,0,0,0,k<0?Math.PI:0)
        b.part('touring').block(x,0,-45.7+k*(row===1?5.37:2.02),1,1,1,colors[(row+i)%6],0,0,0,k<0?Math.PI:0)
      }
    }
    for(let i=-9;i<=9;i++){
      if(cars()<.27)continue
      b.part('touring').block(i*6.3+cars(),0,-45.7+k*9.8,1,1,1,colors[(i+12)%6],0,0,0,k<0?Math.PI:0)
    }
    // Two local trains on the Sixth Avenue elevated west of the block.
    const track=-215+k*2.21
    for(let i=-2;i<=2;i++){
      const z=k*loop(10.8*time+910+351*(k+1),1850)+i*15.6
      b.box(track,9.64,z,2.18,.93,14.21,0x292529,M.steel)
      b.box(track,11.42,z,2.84,2.77,15.07,0x46524a,M.office,1.22,2.36)
      b.box(track,12.92,z,2.94,.26,15.17,0x4a4037,M.roof)
      b.box(track,13.17,z,1.74,.32,14.19,0x564f46,M.roof)
    }
    for(let i=0;i<60;i++){
      const dx=random()*164, dz=random()*120
      const scale=.87+.17*random(), color=colors[i%colors.length]
      const x=k*((dx+time*1.26)%164-82)
      const side=i%2===0?1:-1
      const z=side*(i%3?(side>0?50.4:62.75):31.23)+random()*1.7
      if(Math.abs(x)<67)b.part(styles[i%5]).block(x,.14,z,scale,scale,scale,color,0,0,0,k<0?Math.PI:0)
      if(i%2)b.part('suit').block(92+random()*1.9,.14,k*((dz+time*1.25)%120-60),scale,scale,scale,color,0,0,0,-k*Math.PI/2)
    }
    if(s.t>=opening-4){
      const size=clamp((s.t-opening+4)/4)
      for(let i=0;i<43*size;i++){
        const scale=.88+.14*audience()
        const z=k*(1.65+(i*5%43)*.344+.22*audience())
        const x=66.71+.68*(i%3)+.29*audience()
        b.part(styles[i%5]).block(x,.16,z,scale,scale,scale,colors[i%6],M.standing,0,0,Math.PI+(audience()-.5)*1.47)
      }
    }
  }
}
