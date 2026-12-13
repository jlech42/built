import {gang} from '../models/trades.js'
import {plate,level,rng,clamp,mix,during,halfDepth} from '../research/survey.js'
import {colors as C,axes,column,pick,stub,flange} from './frame.js'
import {surface as M} from '../models/kit.js'
import {day,clock,foundationAt} from './timeline.js'

const iron=0x524641,edge=0x785a45, rope=0x312d29,wood=0xc19261
const both=[-1,1]
export const bearing=foundationAt(27.9,-8.6)
// A single pit seen in close-up. The grillage lands first, then the same
// derrick returns with the basement column. The two operations span days.
export function basementLift(t){
  const {x,z,bed,col}=bearing
  const first=t<bed+1.68
  const b=during(t,bed-1.9,bed)
  const c=during(t,col-2.1,col)
  const base=4.74*(1-b),post=5.47*(1-c)
  const y=first?-8.4+base+2.36+13.08*during(t,bed+.12,bed+1.68):
    -.1+post+1.67+3*during(t,col+.12,col+1.16)
  const hook=[x,y,z]
  const suspended=t>=bed-1.90&&t<bed+.12
  const lifting=t>=bed+1.68&&t<col+.12
  return {base,post,hook,suspended,lifting,active:t>=bed-1.9&&t<day(407)}
}
export function lift(t){
  const a=t-day(726)
  const approach=during(a,-.17,.55),land=during(a,.51,.84)
  const rise=during(a,-1.33,.04)
  const y=pick.y+mix(-28,.77,rise)-.77*land
  const x=pick.x+(1-approach)*(3.05+.17*Math.sin(12*a))
  const z=pick.z-(1-approach)*(2.13+.15*Math.cos(14*a))
  const release=during(a,.84,1.06)
  return {x,y,z,land,approach,release,hook:[x,y+pick.height+1.35+release*3.5,z]}
}

// A lattice assembled along a segment. A rigid boom can swing in azimuth
// and elevation while keeping the running line vertical over a moving load.
function lattice(b,foot,head,w,steps,fine,pickup=false){
  const [x,y,z]=foot, [u,v,q]=head
  const r=Math.hypot(u-x,q-z)||.001,L=Math.hypot(u-x,v-y,q-z)
  const a=r===.001?1:(q-z)/r,c=r===.001?0:(x-u)/r
  const at=(f,i,j)=>{
    const m=w*(.5-.23*f)
    return [mix(x,u,f)+m*(i*a-j*c*(v-y)/L),mix(y,v,f)-m*j*r/L,
      mix(z,q,f)+m*(i*c+j*a*(v-y)/L)]
  }
  for(const i of both)for(const j of both){
    b.beam(...at(0,i,j),...at(1,i,j),pickup?.194:.093,pickup?.18:.085,pickup?0xe3b87c:edge)
    for(let k=0;k<steps;k++){
      const f=k/steps,h=(k+1)/steps
      const arg=k%2?i:-i
      if(i===1)b.beam(...at(f,arg,j),...at(h,-arg,j),.054,.051,pickup?0x986948:iron)
      if(j===1)b.beam(...at(f,i,arg),...at(h,i,-arg),.054,.051,pickup?0x986948:iron)
      if(fine)b.beam(...at(f,i,j),...at(f,-j,i),.034,.041,edge)
    }
  }
}
export function boomTip(origin,hook,length){
  const [x,y,z]=origin
  const dx=hook[0]-x,dz=hook[2]-z
  return [hook[0],y+Math.sqrt(Math.max(.01,length*length-dx*dx-dz*dz)),hook[2]]
}
function derrick(b,x,y,z,hook,length,detail=false,anchors=[],pickup=false){
  const base=[x,y+1.1,z],mast=[x,y+length*.79,z],tip=boomTip(base,hook,length)
  if(y<0){
    for(let i=0;i<6;i++)for(const a of [-1,0,1]){
      const d=i%2
      b.box(x+1.19*a*d,-10.53+i*.34,z+1.19*a*(1-d),d?.36:3.16,.34,d?3.16:.36,wood,M.timber)
    }
  }
  b.box(x,y+.18,z,2.9,.36,2.71,C.web,M.steel)
  b.rod(x,y+.6,z,.82,.55,0x252323,M.steel)
  lattice(b,[x,y+.69,z],mast,pickup?1.07:.86,12,detail,pickup)
  lattice(b,base,tip,pickup?1.02:.82,15,detail,pickup)
  for(const point of anchors)b.cable(mast,point,.043,rope)
  for(const s of both){
    b.cable([x+s*.23,mast[1],z],[tip[0]+s*.12,tip[1],tip[2]],.037,rope)
    b.cable([tip[0]+s*.084,tip[1],tip[2]],[hook[0]+s*.08,hook[1],hook[2]],.032,rope)
  }
  b.rod(...tip,.236,.36,iron)
  b.rod(...mast,.21,.45,iron)
  b.rod(...hook,.216,.45,0x372e27,M.steel)
  b.rod(hook[0],hook[1]-.33,hook[2],.079,.28,0x877467,M.metal)
}

function members(b,s){
  const n=Math.floor(s.steel)
  if(n<1||n>=86)return
  const p=plate(n),grid=axes(n),amount=s.steel-n
  const ordered=grid.flatMap(x=>{
    const h=halfDepth(p,x)-.41
    return [-h,-8.6,8.6,h].map(z=>[x,z])
  })
  const target=Math.min(86,n+(n%2?2:1))
  for(let i=0;i<ordered.length;i++){
    const [x,z]=ordered[i]
    if(s.t>=day(724)&&s.t<day(730)&&x>27&&z< -19)continue
    // Successive bays open east to west, before the girders arrive.
    const c=(1-i/ordered.length)*.56
    if(n%2 && c>amount+.18 && n!==43)continue
    const high=level(target)
    column(b,x,z,level(n),high,.38,true)
  }
  // A front of secondary beams moves across the plate over a floor cycle.
  for(let i=1;i<grid.length;i++){
    if(.29+.71*(1-i/grid.length)>amount)continue
    const a=grid[i-1],d=grid[i],h=Math.min(halfDepth(p,a),halfDepth(p,d))-.41
    if(n===43&&d>27&&s.t<day(727)+.14)continue
    for(const z of [-h,-8.6,8.6,h])b.box((a+d)/2,level(n+1)-.31,z,d-a,.44,.23,C.steel,M.steel)
    b.box(d,level(n+1)-.29,0,.23,.46,2*h,C.edge,M.steel)
  }
}

// S 215. The 33rd Street landing is separate from the August relay.
export function streetPick(time){
  const y=level(26),up=during(time,82,84),inward=during(time,83.9,84.65)
  return [20,y-8+11.6*up-1.0725*during(time,84.65,85),29.8-3.45*inward]
}
export function plant(b,s,cutaway){
  const {t,steel}=s, time=clock.onScreen(t)
  const active=t>=day(724)&&t<day(728)
  const n=active?43:Math.floor(steel)
  const p=plate(Math.max(n,1))
  if(t<day(919))members(b,s)
  if(t>=day(724))specialColumn(b,t)
  if(s.concrete>=6&&t<day(1114)&&!cutaway)supply(b,s,time)
  const transfer=t>=day(804)&&t<day(828)
  if(transfer)landing(b,t)
  if(t<day(1010)){
    const low=n<2
    const five=t>=day(625)&&t<day(708)
    const floor=five?Math.max(28,n-2):t>=day(826)&&t<day(827)?64:t>=day(916)&&t<day(918)?82:Math.max(1,n-2)
    const baseHeight=low?-8.65:level(floor)
    const places=low?[[18,-10],[-18,10],[18,10],[-18,-10],[0,0],[49,-11],[-49,11],[49,11],[-49,-11]]:
       n<18?[[16,-9],[-16,9],[16,9],[-16,-9],[39,-9],[-39,9]]:[[12,-8],[-12,8],[12,8],[-12,-8]]
    if(five)places.push([-24,0])
    const cnt=low?clamp(1+Math.floor(t*.69),1,9): t>day(919)?Math.max(1,4-Math.floor((t-day(919))/5)):places.length
    for(let j=0;j<cnt;j++){
      // The album records the loss of one west-end derrick on April 8.
      if(j===8&&t>=day(408)+.64)continue
      const [x,z]=j===0&&t>=day(919)?[4,-3]:places[j], ox=Math.sign(x)||1,oz=Math.sign(z)||-1
      const hero=j===0&&active, relay=transfer&&j===2
      const pit=low&&j===0?basementLift(t):null
      const pivot=relay?level(50):baseHeight
      const f=((time*.071+j*.349)%1)
      const swing=during(f,.12,.57)-during(f,.65,1)
      const angle=.47+1.27*swing+j*.23
      const len=relay?35:hero?32:low?21:n<20?23:27
      const reach=len*(.63+.071*Math.cos(j*2.3+time*.16))
      // Lower one load onto the timber sleepers in the planked bay.
      const receive=j===0&&t>=day(412)&&t<day(416)
      const street=j===2&&time>=82&&t<day(725)
      if(street){
        const h=level(26)
        for(const a of [17,23])b.beam(a,h-3.7,22,a,h,27.8,.22,.23,C.web)
        b.box(20,h+.05,25,7,.30,5.6,wood,M.timber)
      }
      const hook=street?streetPick(time):pit?.active?pit.hook:relay?load(t).hook:hero?lift(t).hook:
        [x+ox*reach*Math.cos(angle),pivot+len*(.44+.23*Math.sin(Math.PI*f)),z+oz*reach*Math.sin(angle)]
      if(receive){
        const u=during(t,day(412),day(414))
        hook[0]=mix(hook[0],31.8,u)
        hook[2]=mix(hook[2],-17.55,u)
        hook[1]=mix(hook[1],level(0)+2.74,during(t,day(414),day(416)))
      }
      const working=j===0&&time>=74&&time<80.8
      if(working){
        const swingIn=during(time,74,75)
        hook[0]=mix(hook[0],15.9+1.2*Math.sin(time),swingIn)
        hook[2]=mix(hook[2],-25.6,swingIn)
        hook[1]=mix(hook[1],pivot+11+1.3*Math.sin(time*1.6),swingIn)
      }
      const anchors=[[x-ox*10,pivot,z-oz*5],[x+ox*7,pivot,z-oz*7],[x-ox*3,pivot,z+oz*5]]
      derrick(b,x,pivot,z,hook,len,hero,anchors,j===0&&t>=day(407)&&t<day(416))
      if(!hero&&!relay&&!pit?.active&&j%2===0&&t<day(918)){
        const [hx,hy,hz]=hook
        const bearing=street?0:working?mix(angle+.76,.16,during(time,74,75)):(angle+.76)*(receive?1-during(t,day(412),day(414)):1)
        const w=j===0?6.4:4.6
        if(working&&!cutaway)gang(b,time,[hx+3*Math.cos(bearing),hy-2.07,hz-3*Math.sin(bearing)])
        for(const k of both){
          b.cable(hook,[hx+Math.cos(bearing)*w*.33*k,hy-1.84,hz-Math.sin(bearing)*w*.33*k],.044)
          b.box(hx,hy-2.07+k*.22,hz,w,.075,.31,C.edge,M.steel,0,0,bearing)
        }
        b.box(hx,hy-2.07,hz,w,.44,.108,C.web,M.steel,0,0,bearing)
      }
    }
  }
  if(t>day(1016)&&t<day(1128)){
    const h=level(86)+Math.max(0,Math.floor(s.mast*10)*6-6)
    const f=1.36+Math.cos(time*.36)
    derrick(b,3,h,2,[3+9*Math.cos(f),h+8,2+9*Math.sin(f)],16,false,[[0,h,-4],[-4,h,3]])
  }
  if(cutaway)return
  if(n>=2&&t<day(928)){
    const y=level(n-1)+.032
    const rand=rng(n)
    for(const [a,d,h] of plate(n-1).parts){
      b.box((a+d)/2,y-.112,0,d-a-.85,.17,h*2-.92,0x95775b,M.timber)
      for(let i=0;i<6;i++){
        const x=mix(a+2,d-2,rand()),z=(rand()-.5)*h*1.63
        b.box(x,y+.28,z,3.66,.62,.82,i%3===0?wood:C.web,i%3===0?M.timber:M.steel)
      }
    }
    for(const k of both){
      const z=k*(p.h-.58)
      b.box(0,y+.008,z,2*p.w,.14,1.28,0xb28b65,M.timber)
      if(n>=23&&n<42){
        // Stage short groups on the projecting wings, clear of the lift.
        for(const side of both){
          const x=side*(p.parts.at(-1)[0]+6.3)
          for(let i=0;i<4;i++)b.part('suit').block(x+1.18*i,y-.027,z-.98*k,1,1,1,
            i%2?0xb4a585:0x514236,M.standing,0,0,i<2?0:Math.PI)
          for(let i=0;i<3;i++)b.box(x,y+.153+i*.38,z-1.96*k,6.4,.36,.71,C.web,M.steel)
        }
      }
    }
  }
  if(n>=7&&s.t<day(1205)){
    // Stripping scaffold and outriggers trail the last steel.
    const heights=[Math.min(71,Math.floor(steel)-4),Math.floor(s.trim)-1, Math.floor(s.stone)-1]
    for(const [j,fl] of heights.entries()){
      if(fl<6||fl>84||j===0&&t>day(1109)||j===1&&t>day(1105))continue
      if(!(fl===29&&j===0))scaffold(b,fl,j)
    }
    if(s.t<day(1119))hoist(b,s,time)
    if(s.concrete>=21&&t<day(806))transferHoist(b,time)
  }
}
// Paired heads at the 21st-floor setback (S 184). The exposed return
// lets the viewer trace each fall down to the sixth-floor stock yard.
function transferHoist(b,time){
  const x=52.2,lo=level(6),hi=level(21),head=hi+3.3
  for(const z of [-8,-4]){
    b.box(44.15,hi-.13,z,12.7,.26,3.82,wood,M.timber)
    b.box(45,head,z,17,.48,.36,C.edge,M.steel)
    b.beam(37,hi,z,43,head,z,.27,.27,C.web)
    b.beam(47,hi,z,51,head,z,.27,.27,C.web)
    for(const side of both){
      const a=z+side*1.86
      b.box(x,(head+lo)/2,a,.23,head-lo,.23,C.web,M.steel)
      for(let i=6;i<=21;i++){
        b.box(49.9,level(i)-.18,a,5,.31,.25,C.edge,M.steel)
        if(i<21)b.beam(47.7,level(i),a,x,level(i+1),a,.14,.15,C.web)
      }
      b.box(47.7,hi+1.65,a,.22,3.3,.22,C.web,M.steel)
    }
    b.box(47.7,head-.25,z,.36,.38,4.2,C.web,M.steel)
    b.box(x,head-.25,z,.36,.38,4.2,C.web,M.steel)
    b.cable([x,head+.35,z-.14],[x,head+.35,z+.14],.91,C.web)
    b.cable([x,head+.79,z],[38,head+.79,z],.085)
    const y=mix(lo+.21,hi,.5+(z===-8?.5:-.5)*Math.sin(.62*time))
    b.box(x,y-.12,z,3.24,.24,3.46,C.edge,M.steel)
    for(const side of both){
      b.box(x,y+.77,z+side*1.51,3.16,1.55,.17,wood,M.timber)
      b.cable([x,y+1.56,z+side*1.51],[x,y+2.52,z],.085)
    }
    b.cable([x,y+2.52,z],[x,head+.3,z],.092)
    if(z===-8)for(let i=0;i<4;i++)b.box(x,y+.19+i*.38,z,2.78,.36,2.34,0xb56e48,M.brick)
    for(let j=0;j<3;j++)b.part('suit').block(41+j*1.48,hi,z+.85*(j%2),1,1,1,
      j===1?0x504238:0xb5ada1,M.standing)
  }
}
function scaffold(b,n,k){
  const p=plate(n),y=level(n),r=k===0?2.08:1.15
  for(const s of both){
    for(const [l,d,h] of p.parts){
      const w=d-l,z=s*(h+r*.5)
      b.box((l+d)/2,y,z,w+r*1.98,.21,r,0x785640,M.timber)
      b.box((l+d)/2,y+.49,z+s*r*.46,w+r*1.98,.91,.097,0x7e5f47,M.scaffold)
      if(h===p.h&&p.h>p.center)for(const edge of [l,d])
        b.box(edge,y,s*(h+p.center)/2,1,.2,h-p.center,0x715642,M.timber)
      for(let x=l+1.6;x<d;x+=3.9){
        b.beam(x,y-2.37,s*h,x,y,s*(h+r),.13,.12,C.web)
        b.box(x,y+.55,s*(h+r),.1,1.28,.1,C.web)
      }
    }
    const h=p.parts[0][2]
    b.box(s*(p.w+r/2),y,0,r,.2,h*2,0x886c4f,M.timber)
    b.box(s*(p.w+r),y+.44,0,.12,.88,h*2,0x765540,M.scaffold)
    for(let z=-h;z<=h;z+=3.7){
      b.beam(s*p.w,y-1.8,z,s*(p.w+r),y,z,.12,.12,C.web)
      if(k!==2||n>=72||z+3.7>h)continue
      // Short runs of raised staging above the continuous catching deck.
      if(Math.sin(z*1.8+n)<-.51)continue
      const x=s*(p.w+r)
      for(const a of [z,z+3.65]){
        b.box(x,y+1.76,a,.123,3.52,.123,C.web,M.steel)
        b.beam(x,y+3.5,a,s*p.w,y+3.5,a,.12,.12,C.web)
      }
      b.box(x-s*.57,y+1.85,z+1.83,1.13,.14,3.67,wood,M.timber)
      b.box(x,y+2.33,z+1.83,.09,.84,3.67,0x88705a,M.scaffold)
      if(z%2<0)b.part('suit').block(x-s*.6,y+1.92,z+1.15,1,1,1,0x49413c,M.standing,0,0,s>0?Math.PI:0)
    }
  }
}
function hoist(b,s,time){
  const n=Math.min(84,Math.floor(s.steel)-2)
  for(const k of both){
    const max=level(n),x=10.2*k
    // Open timber towers anchored to the recessed wall, stepping back
    // at the high setbacks. Keep a visible transfer at the broad base.
    for(const [lo,hi,z] of [[6,25,22.3],[25,72,16.95],[72,85,16.04]]){
      if(n<=lo)continue
      const top=level(Math.min(hi,n)),bottom=level(lo)
      for(const j of both){
        b.box(x+j*1.68,(top+bottom)/2,k*z,.22,top-bottom,.27,C.web,M.steel)
        b.box(x+j*1.32,(top+bottom)/2,k*z,.12,top-bottom,.15,C.trim,M.steel)
      }
      for(let i=lo;i<Math.min(n,hi);i++){
        const dir=i%2?1:-1
        b.box(x,level(i),k*z,3.59,.21,.36,C.edge,M.steel)
        b.beam(x-1.63*dir,level(i),k*z,x+1.63*dir,level(i+1),k*z,.146,.15,C.web)
      }
      const h=mix(bottom,top,.5+.47*Math.sin(.36*time+k+.17*lo))
      b.box(x,h,k*(z+1),3.45,.23,2.14,wood,M.timber)
      b.box(x,h+.78,k*(z+1),3,1.43,1.61,0x85705d,M.timber)
      b.cable([x,h+1,k*(z+1)],[x,top,k*(z+1)],.062)
      b.box(x,top,k*(z+.85),3.96,.36,3.15,C.web,M.steel)
    }
  }
}

// Only expose the first bolt after the guide rotates his hand. All offsets
// refer to the same bearing plane as the perforated plates.
export function firstBolt(t){
  const a=t-day(726),fetch=during(a,.85,.876),aim=during(a,.876,.891)
  const push=during(a,.891,.953),away=during(a,.953,.999)
  return {fetch,aim,push,away,x:mix(-.21,-.135,aim),y:mix(.231,.18,aim),
    z:mix(.612,.404,aim)-.14*push}
}
function specialColumn(b,t){
  const {x,y,z,release,hook}=lift(t)
  const w=pick.width,h=pick.height
  if(release<1)for(const k of both)b.cable([x+k*.17,y+h,z],hook,.035,rope)
  if(t>day(730)){
    column(b,x,z,y-stub,y+h,w,true)
    return
  }
  const face=w*flange.center,thick=w*flange.thickness
  for(const [cx,cy,cz,dir,len] of [[pick.x,pick.y,pick.z,-1,stub],[x,y,z,1,h]]){
    b.box(cx,cy+dir*len/2,cz,.09,len,.393,C.web,M.steel)
    for(const k of both){
      const f=cz+k*face
      b.part('drilled').block(cx,cy+dir*.12,f,1,1,thick,C.edge,M.steel)
      b.box(cx,cy+dir*(len+.24)/2,f,w,len-.24,thick,C.edge,M.steel)
      // Bright cut web edge, kept visible between the two cheeks.
      b.box(cx,cy+dir*.009,cz,.094,.018,.336,0xb7ac94,M.metal)
    }
  }
  for(const k of both){
    const f=pick.z+k*(face+thick/2+.018)
    for(const dir of both)b.part('strap').block(pick.x,pick.y+dir*.12,f,1,1,.036,0x857363,M.steel)
    for(const side of both){
      for(const dy of [-.18,-.06]){
        const px=pick.x+side*.135,pz=pick.z+k*.264
        b.cable([px,pick.y+dy,pz],[px,pick.y+dy,pz+k*.035],.067,0xa69a85,M.metal)
      }
      for(let i=0;i<40;i++)
        b.part('round').block(x+side*.068,y+i*.173+.328,z+k*w/2,.044,.044,.032,0x7c7162,M.metal)
    }
  }
  const bolt=firstBolt(t)
  if(bolt.push===1)boltMesh(b,pick.x-.135,pick.y+.18,pick.z+.264)
}
export function boltMesh(b,a,d,f){
  b.cable([a,d,f-.133],[a,d,f],.038,0x5a5045,M.steel)
  b.cable([a,d,f],[a,d,f+.033],.068,0xb2a38b,M.metal)
}

// Material stock at the sixth-floor setback, separate from the leading
// derricks. Its stone setters still worked on the base in July (S 221).
function supply(b,s,time){
  const rand=rng(221),y=level(6)
  // F15, M1 05:05. Keep the near corner and car route clear.
  if(s.t<day(625)){
    for(let i=0;i<12;i++)b.box(59.6,y+.22,4+i*.68,8,.44,.66,wood,M.timber)
    for(let j=0;j<2;j++)b.box(59.6,y+.55+j*.22,4.6,8.3,.22,.57,C.web,M.steel)
    for(let i=0;i<32;i++){
      const x=-42+(i%8)*11,z=-26.1-Math.floor(i/8)*1.04
      for(let j=0;j<1+i%5;j++)b.box(x,y+.138+j*.275,z,6+i%4,.275,.64,j%3?C.web:wood,j%3?M.steel:M.timber,0,0,.03*Math.sin(i))
    }
  }
  for(const side of both){
    const x=54*side
    for(let i=0;i<28;i++){
      const a=x+(rand()-.36)*7,z=rand()*47-23
      const count=1+Math.floor(rand()*3)
      if(side>0&&s.t<day(625)&&a>54.7&&z>3&&z<12.4)continue
      if(side>0&&a<55&&z>-11&&z< -1)continue
      for(let k=0;k<count;k++){
        b.box(a,y+.14+k*.28,z,1.62,.27,.85,i%2?0xcebd9e:0x7e5843,i%2?M.limestone:M.timber)
      }
    }
    for(let i=0;i<9;i++){
      const z=-24+rand()*48
      b.part('suit').block(59*side,y+(s.t<day(625)&&side>0&&z>3.66&&z<11.82?.44:0),z,.99,.99,.99,i%2?0x806d5d:0x4a4e58,0,0,0,side)
    }
    if(s.t<day(715)||s.t>day(910))continue
    const z=side*16,mast=[x,y,z]
    const f=time*.36,hook=[x+side*13,y+1.72+4.5*Math.cos(f),z+4*Math.sin(f)]
    derrick(b,...mast,hook,19,false,[[x-4,y,z-6],[x+5,y,z-8],[x+2,y,z+8]])
    b.box(hook[0],hook[1]-.77,hook[2],1.91,.93,1.14,0xd7c7a8,M.limestone)
  }
}

// A load picked up at 25 and received at 52 (S 231–232). The handoff and
// sling positions are estimates. Both lines attach to the same rigid load.
export function load(t){
  const elapsed=clock.onScreen(t)-clock.onScreen(day(806))
  // Clear the outer edge of the upper landing before swinging in.
  const hoisted=during(elapsed,.61,7.35)
  const y=mix(level(25),level(52)+1.78,hoisted)+.54-1.78*during(elapsed,7.93,8.57)
  const x=38.11+3.84*(during(elapsed,.78,2.25)-during(elapsed,7.31,8.04))
  const z=12.67
  return {x,y,z,hook:[x,y+3.1+4.19*during(elapsed,8.57,9.24),z]}
}
function landing(b,t){
  const {x,y,z,hook}=load(t)
  for(const n of [25,52]){
    const h=level(n),a=plate(n).w-.92
    if(t<day(806)&&n===52)continue
    for(const s of both){
      b.beam(a,h-4.57,z+s*3.17,39,h,z+s*3.17,.28,.41,C.edge)
      b.box((a+40)*.5,h-.27,z+s*3.17,40-a,.42,.37,C.web,M.steel)
      b.cable([a,h+3.63,z+s*3.17],[39,h,z+s*3.17],.046)
    }
    b.box((a+40)*.5,h,z,40-a,.21,7.81,wood,M.timber)
    b.part('suit').block(36.12,h+.14,z-1.2,1,1,1,0x797066)
  }
  b.box(x,y,z,.16,.77,6.86,0x856a54,M.steel)
  for(const k of both){
    b.box(x,y+.39*k,z,.42,.08,6.86,0xa08463,M.steel)
    if(hook[1]<y+3.72)b.cable(hook,[x,y+.39,z+k*2.15],.059)
  }
}
