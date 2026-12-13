import {colors as C,sides,mix,progress,ease,ft,road,ends} from '../research/survey.js'
const {coal,steel,tar,red,primer,iron,lip,dark,wood,timber,rope}=C

// One transverse plate girder, in the slings or on the suspenders. Local
// zero is its web center. Stiffeners follow the lines of the stringers.
export const webHeight=2.295
export const webCenter=x=>road(x)-1.53
export function floorBeam({box,near},x,y,detail){
 box(iron,x,y,0,.243,webHeight-.19,27.42)
 for(let k of sides){
   box(red,x,y+k*1.058,0,.86,.179,27.71)
   box(primer,x,y,k*13.67,.725,2.08,.157)
 }
 if(!detail)return
 near(167,()=>{
   for(let k of sides){
     for(let i=-6;i<=6;i++){
       const z=i*2.22
       box(red,x+k*.265,y,z,.295,1.987,.088)
       if(i%2===0)box(primer,x+k*.142,y,z,.068,1.94,.267)
     }
     for(let h of sides){
       box(dark,x+k*.155,y+h*.939,0,.087,.166,27.28)
       box(lip,x+k*.286,y+h*.958,0,.262,.079,27.37)
     }
   }
 })
}

export const reach=(1+Math.cos(.941)*27.43)*.867
export const cradle=3.65
export function liftingHeight(t,start,pick,end,at){
 const raise=t<pick?1-ease(progress(t,start,pick)):ease(progress(t,pick,end))
 return mix(cradle,webCenter(at),raise)
}

// Lift the beam by two bridles. Keep the hook, the falls from the boom,
// both bridles and the permanent girder on the same working line. Like
// the other picks, the last one is illustrative within the compressed time.
export function rigFloor(kit,move,j,start,pick,end){
 const {phase,box,line,near}=kit
 const pose=t=>{
   const [x,h]=move(t)
   return [x,h+3.736,liftingHeight(t,start,pick,end,x+j*reach)]
 }
 phase(start,end,t=>{
   const [x,high,low]=pose(t),bottom=low+4.21
   return [x,(high+bottom)*.5,0,high-bottom]
 })
 for(let s of sides)box(coal,reach,0,s*.139,.081,1,.081)
 const block=t=>{const [x,,low]=pose(t);return [x,low,0]}
 phase(start,end,block)
 box(tar,reach,4.21,0,.494,.576,.491)
 line(steel,reach,4.21,-.31,reach,4.21,.31,.261)
 line(iron,reach,4.028,0,reach,3.741,0,.176)
 phase(pick,end,block)
 for(let k of sides){
   line(rope,reach,3.78,0,reach,1.64,k*7.21,.096)
   line(tar,reach,3.87,0,reach,1.72,k*7.21,.049)
   line(coal,reach-.306,1.56,k*7.21,reach+.306,1.56,k*7.21,.235)
   for(let side of sides){
     const px=reach+side*.247
     line(tar,px,1.63,k*7.21,px,1.14,k*(7.21+side*.95),.078)
     box(steel,px,1.151,k*(7.21+side*.95),.211,.26,.187)
   }
 }
 floorBeam(kit,reach,0,true)
}

// Built-up flanges and knees at the panel points. Use economical solid
// webbing at distance. Laced side members are clearest near the work front
// in the District's hanging-the-roadway images 035 and 037.
export function panelPlates(kit,x,X,z,y,Y,mid,h,detail){
 const {near,box,beam,line}=kit
 const d=25*ft
 const out=Math.sign(z)
 near(229,()=>{
   for(let px of [x,mid]){
     const py=px===x?y:h
     for(let u of [.59,d-.62]){
       box(primer,px,py-u,z+.377*out,1.31,.92,.083)
       box(iron,px,py-u,z+.433*out,.17,.926,.061)
     }
   }
 })
 for(let side of sides){
   const px=side<0?x:X,py=(side<0?y:Y)-d+.294
   const dx=mid-px,dy=h-.294-py,len=Math.hypot(dx,dy)
   const p=(u,s,v=0)=>[px+u*dx-dy/len*.216*s,py+u*dy+dx/len*.216*s,z+v]
   if(detail){
     // Two flanges joined by a laced web. Keep the slots open on both faces.
     for(let k of sides)beam(red,...p(0,k),...p(1,k),.459,.106)
     near(202,()=>{
       const point=(i,k)=>p(i/8,i%2?-1:1,k*.213)
       for(let k of sides)for(let i=0;i<8;i++)beam(primer,...point(i,k),...point(i+1,k),.085,.127)
     })
   }else{
     beam(red,...p(0,0),...p(1,0),.45,.462)
     near(416,()=>beam(iron,...p(0,0,.209*out),...p(1,0,.209*out),.073,.571))
   }
 }
 if(detail)near(109,()=>{
   for(let dx of [-.39,.39])for(let dy of [-.224,.224]){
     for(let [u,v] of [[x,y-d+.62],[mid,h-.59]])
       line(red,u+dx,v+dy,z+.397*out,u+dx,v+dy,z+.468*out,.106)
   }
 })
}

// Platform on wheels rather than a block resting on the floor grid.
// All positions are in the derrick's frame with +X toward the next pick.
export function travelerShoe({box,near,line},k){
 near(178,()=>{
   const z=k*6.31
   box(tar,-4,.476,z,15.111,.111,.236)
   for(let r of sides){
     const x=r*4.13
     for(let dx of [-.98,0,.98]){
       line(tar,x+dx,.918,z-1.02,x+dx,.918,z+1.02,.762)
       line(steel,x+dx,.918,z-1.1,x+dx,.918,z+1.1,.273)
     }
     for(let n of sides)box(iron,x,1.054,z+n*.958,3.61,.387,.122)
     box(steel,x,1.397,z,3.72,.173,2.012)
   }
   for(let u of [-6,-3,0,3])box(coal,u,1.74,k*3.238,.38,.349,6.77)
   for(let i=0;i<6;i++){
     const x=-6.29+i*1.969
     box(coal,x,2.818,k*7.24,.092,1.19,.096)
   }
   for(let v of [2.761,3.383])box(steel,-1.32,v,k*7.24,9.997,.071,.083)
   for(let i=0;i<3;i++){
     const x=-6.89+i*4.86
     box(tar,x,.62,10.982*k,.209,.487,.219)
     box(wood,x,.927,10.982*k,.122,1.072,.135)
   }
   box(timber,-2.01,1.46,k*10.982,9.973,.102,.112)
   for(let n=0;n<4;n++){
     const x=-12.4+n*1.33
     box(wood,x,.465,k*10.62,1.28,.064,1.086)
   }
 })
}

// The District dates the main-span paving to January 19–April 19. One
// illustrative pour advances south. Forms, reinforcing mat, hand screed
// and crew show the process without claiming a recorded daily work face.
const first=48.58,last=51.58
export const pavingAt=t=>mix(...ends,progress(t,first,last))
export const pavedAt=x=>mix(first,last,progress(x,...ends))

export function wetSlab({phase,box},a,b){
 const slope=(road(b)-road(a))/(b-a)
 phase(pavedAt(a),pavedAt(b),t=>{
   const x=pavingAt(t)
   return [(x+a)*.5,road(a)+slope*(x-a)*.5,0,1,Math.atan(slope),Math.max(.0001,Math.hypot(1,slope)*(x-a))]
 })
 box(0x827d73,0,-.19,0,1,.378,60*ft,0,'concrete')
}

export function finishRoad(kit){
 const {phase,box,line,near,person,pipe,beam}=kit
 phase(pavedAt(ends[0]+9),pavedAt(ends[1]-13.1),t=>{
   const x=pavingAt(t),slope=(road(x+1)-road(x-1))/2
   return [x,road(x),0,1,Math.atan(slope)]
 })
 box(timber,6.344,-.259,0,12.688,.144,18.289)
 for(let s of sides){
   box(wood,6.291,-.09,9.044*s,12.703,.326,.212)
   box(steel,-1.449,.063,s*8.79,12.751,.151,.176)
   box(timber,-1.681,.114,s*7.68,13.91,.196,1.065)
   box(wood,6.184,.012,s*6.3,12.198,.133,.871)
   // Stock for the next bay, carried on the planks over the mat.
   for(let j of [-1,0,1])line(coal,3.352,.141,6.3*s+j*.186,11.955,.141,6.3*s+j*.186,.132)
   for(let u of [4.12,11.33])box(tar,u,.15,6.3*s,.111,.166,.735)
   for(let i=0;i<3;i++){
     const x=-6.491+i*.86,z=7.68*s
     pipe(steel,x,.637,z,.637,.874)
     pipe(tar,x,1.065,z,.676,.057)
     pipe(timber,x,1.086,z,.583,.033)
   }
   person(-4.369,.216,s*7.611,s+1,0,false,false,0,'brace')
   person(2.396,.216,s*7.708,s+4,2.964,false,false,0,'stand')
 }
 near(272,()=>{
   for(let i=-23;i<=23;i++)line(coal,.051,-.133,.381*i,12.611,-.133,.381*i,.049)
   for(let i=1;i<=33;i++)line(steel,i*.376,-.085,-8.996,i*.376,-.085,8.996,.046)
 })
 box(wood,.203,.211,0,1.172,.175,16.231)
 box(timber,2.747,.082,0,1.411,.178,15.249)
 box(steel,-.731,.102,0,.239,.183,17.893)
 box(coal,-.627,1.139,0,.126,.149,17.618)
 for(let s of sides){
   box(timber,-.628,.549,8.634*s,.129,1.106,.178)
   for(let i=0;i<4;i++){
     const z=s*(.738+i*2.143)
     const grip=-.397
     beam(steel,-.681,.192,z,grip,1.734,z,.087)
     beam(timber,.276,.331,z,-.513,1.159,z,.132)
     line(steel,grip,1.733,z-.309,grip,1.733,z+.309,.057)
     person(.11,.303,z,i+3,Math.PI,false,false,1,'tend')
   }
   for(let i=0;i<3;i++)person(2.619,.175,s*(.917+i*1.71),i+5,3.4,false,false,0,i===1?'lean':'stand')
 }
}
