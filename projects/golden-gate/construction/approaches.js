import {colors as C,sides,span,ft,side,cable,halfWidth,ends,road,mix,progress} from '../research/survey.js'
import {fort} from '../models/fort.js'
import {street} from './span.js'
const {rope,stone,concrete,cap,shade,iron,red,primer,dark,steel,coal,wood,timber,planks,brick,tar,glass,black,cream}=C
const arch=320*ft
const endHeight=road(side)
export function approaches(kit){
 const {phase,box,beam,pipe,ball,line,near,person,hut,place,mast,platform,derrick,random}=kit
 function approachGrade(x){
   const north=x<0
   const r=Math.abs(x-(north?ends[0]:ends[1]))
   return endHeight+(north?.0212*r:-.036*Math.max(0,r-137))
 }
 // Pylons S1, S2, N1 and N2 are paired shafts with a lintel under the floor.
 function pylon(x,a,b,ground,main){
   let y=approachGrade(x),h=y-ground,dx=main?14.88:12.62
   // The May 31 HABS view shows the south shaft formwork just below
   // the future lintel. Keep its concrete lifts and traveling scaffold together.
   const pour=i=>x===side&&i===11?17.23:x===side&&i===12?17.68:mix(a,b,i/13)
   for(let i=0;i<13;i++){
     let u=i/13,d=(i+.5)/13,level=ground+h*d
     phase(pour(i))
     for(let k of sides){
       let z=k*16.26
       box(stone,x,level,z,dx+(1-d)*2.07,h/13+.04,9.18+(1-d)*2.54)
       box(concrete,x,level,z+k*4.14,dx-1.42,h/13+.04,2.8+(1-d)*2.59)
       box(stone,x,level,z+k*5.23,dx-3.06,h/13+.04,2.42+(1-d)*2.55)
       for(let m of sides)box(concrete,x+m*(dx*.5+.38),level,z,1.57,h/13+.03,5.55)
     }
   }
   phase(b-.74)
   box(concrete,x,y-5.19,0,dx-1.16,9.14,30.21)
   for(let k of sides)for(let i=0;i<3;i++)box(stone,x,y-9.4-i*1.25,k*(11.43+i*.84),dx-1.68,2.06,3.78)
   for(let k of sides){
     let z=16.28*k
     phase(b-.34)
     box(stone,x,y+3.32,z,dx,7.18,8.79)
     box(concrete,x,y+4.61,z,dx-3.08,9.82,7.37)
     box(stone,x,y+5.36,z+k*2.12,dx-6.15,11.31,6.21)
     for(let j of sides){
       box(shade,x+j*(dx*.5-.99),y+4.41,z,1.36,9.37,3.94)
       box(concrete,x+j*1.22,y+5.5,z+k*5.24,1.74,10.91,1.42)
     }
     phase(b)
     box(steel,x,y+11.38,z+k*1.21,2.06,.89,2.42)
     for(let j of sides)pipe(iron,x+2.3*j,y+10.96,z,.55,3.33)
     phase(Math.max(45.4,b),100)
     pipe(steel,x,y+13.02,z,.28,4.04)
     ball(cream,x,y+15.12,z,.77,.92,.77)
     const rise=t=>{let i=0;while(i<13&&t>=pour(i))i++;return ground+h*i/13}
     phase(a+.84,b+(x===side?1.73:.67),t=>[0,rise(t)+1.16+5.9*progress(t,b-.35,b),0])
     platform(x,0,z,dx+2.22,13.41,x===side?4:3,1.38)
     box(timber,x,-2.86,z,dx+1.12,5.34,12.87)
     for(let i=0;i<5;i++)person(x+i*2.41-4.34,.19,z+6.77*k,i)
     for(let j of sides){
       for(let n=-5;n<=5;n++){
         const u=n*dx*.109
         box(coal,x+u,-1.93,z+j*6.57,.18,6.46,.16)
         box(C.planks,x+u,-2.71,z+j*6.49,.478,5.13,.167)
       }
       box(steel,x-1,1.49,z+j*1.03,.37,5.66,1.6)
       box(coal,x+.22,2.36,z+j*1.03,.51,5.04,1.14)
     }
   }
   phase(a,b+1.51)
   mast(x+dx*.5+2.62,ground,0,y+14-ground,1.04,steel)
   phase(a+1.31,b+1.04,t=>[0,ground+2+(h+3.56)*progress(t,a,b)-(x===side?9.52*progress(t,a,b):0),0])
   for(let k of sides){
     box(timber,x,-1,0,11.6,.47,24.1)
     box(coal,x+k*5.52,-5.458,0,.36,.4,24.1)
     if(x===side){
       for(let j=0;j<=12;j++)box(timber,x+k*5.48,-3.17,j*1.93-11.58,.267,5.12,.29)
       for(let i=0;i<4;i++)box(coal,x+k*5.48,-.39-i*1.34,0,.28,.22,23.4)
       for(let j of sides){
         box(coal,x+k*3.81,4.79,j*9.625,.6,10.8,.6)
         beam(steel,x+k*3.81,9.62,j*9.625,x,-.69,j*3.8,.36)
       }
     }
     for(let n=0;n<4;n++){
       beam(steel,x+k*5.52,-1.05,-12+n*6,x+k*5.52,-5.46,-6+n*6,.292)
       beam(steel,x+k*5.52,-5.46,-12+n*6,x+k*5.52,-1.05,-6+n*6,.292)
     }
   }
   const cx=x+dx*.5+2.62
   pipe(tar,cx,8.81,0,.315,20.73)
   beam(coal,cx,8.81,0,cx-7,.52,12.892,.356)
   line(steel,cx,19.12,0,cx-7,.52,12.892,.109)
   line(steel,cx,16.4,0,cx-3,-1,-15.19,.113)
   line(rope,cx,9,0,cx-6.96,2.63,-12.09,.084)
 }
 pylon(side,3.43,18.58,.2,true)
 pylon(side+arch,17.32,26.08,3.35,false)
 pylon(ends[0],7.42,24.77,32.2,true)
 pylon(ends[0]-106.68,12.7,29.12,12.34,false)
 function foundationBlock(x,dir,a,b){
   const south=dir===1,length=(south?370:350)*ft, roof=south?29.05:approachGrade(x)-.44
   const base=south?roof-60*ft:roof-110*ft,w=(south?120:130)*ft
   for(let n=0;n<14;n++){
     const xx=x+dir*(n+.5)*length/14,dx=length/14
     const built=south?Math.max(n<=6?17.28:0,mix(a+1,21.36,(13-n)/13)):a+1.2+(13-n)*.68
     phase(built)
     box(shade,xx,base*.5-3.8,0,dx+.06,base+7.6,w+.67)
     for(let k of sides){
       for(let i=0;i<5;i++){
         phase(mix(south?Math.max(17.3,built):a+6.12,b-.82,south?i*.239:i*.174+(13-n)*.019))
         const h=(roof-base)/5
         box(stone,xx,base+h*(i+.5),k*(w*.5-1.08),dx+.04,h+.02,2.13)
       }
       phase(b-.72+n*.019)
       if(n%3===1)box(concrete,xx,base+(roof-base)*.5,k*(w*.5+.08),.86,roof-base,.33)
       if(n%3===0)box(coal,xx,roof-3.11,k*w*.5,1.09,2.45,.22)
     }
     phase(south?Math.max(built,17.31):a+7+(13-n)*.911)
     if(n>=9)box(concrete,xx,(roof+base)*.5-2.16,0,dx+.02,roof-base-4.03,w-3.8)
     if(n===0||n===13)box(stone,xx,(roof+base)*.5,0,dx+.06,roof-base,w)
     phase(b-.81+n*.058)
     box(cap,xx,roof-.39,0,dx+.04,.82,w+.56)
   }
   phase(south?18.2:a+7.32,b+1.3)
   derrick(x+dir*52,base+3.16,-11,.17,1.01,.84,coal,-1.41)
 }
 foundationBlock(side+arch,1,.75,28.78)
 foundationBlock(ends[0],-1,.98,29.48)
 for(let dir of sides){
   const x=dir===1?side:ends[0]
   for(let k of sides){
     const z=k*halfWidth
     for(let [a,b,c] of [[31.36,47.11,C.cable],[47.11,100,iron]]){
       phase(a,b)
       if(dir===1){
         line(c,x,cable(x),z,x+arch,64.26,z,.958)
         line(c,x+arch,64.26,z,x+arch+79,19.1,z,.958)
       }else line(c,x,cable(x),z,x-77,38.19,z,.945)
     }
   }
 }

 // Four two-hinged arched ribs over the brick fort, with open spandrels.
 function soffit(u){return 10.1+42.8*(1-(u*2-1)**2)}
 for(let n=0;n<24;n++){
   let u=n/24,v=(n+1)/24,x=side+arch*u,X=side+arch*v
   let y=soffit(u),Y=soffit(v),a=42.37+Math.min(n,23-n)*.238
   phase(a)
   for(let z of [-12.76,-4.22,4.22,12.76]){
     for(let offset of [0,4.61])beam(red,x,y+offset,z,X,Y+offset,z,.82,.87)
     beam(iron,x,y,z,X,Y+4.61,z,.51,.46)
     beam(primer,x,y+4.61,z,X,Y,z,.45,.43)
     beam(red,x,y,z,x,59.18,z,.59,.47)
     if(n%2===0)beam(iron,x,y+4.54,z,X,59.17,z,.33)
   }
   beam(iron,x,y,-12.84,x,y,12.84,.63)
   if(n%2===0)beam(primer,x,y,-12.7,X,Y,12.7,.334)
 }
 phase(42.41,45.51)
 for(let [x,dir] of [[side,1],[side+arch,-1]])derrick(x+dir*1.32,67.17,0,dir===1?0:Math.PI,.88,.81,coal,-13)
 // The approaches curve east, toward the bay. On the south the first two
 // steel trestles take their load directly to the anchorage roof.
 for(let dir of sides){
   const start=dir>0?side:ends[0],south=dir>0,length=south?1072*ft:436.56,links=south?23:30
   const at=i=>start+dir*length*i/links
   const bend=south?180:237,R=south?201:263
   function loc(q){
     const d=Math.max(0,q-bend)
     return [start+dir*(Math.min(q,bend)+R*Math.sin(d/R)), -R*(1-Math.cos(d/R))]
   }
   for(let i=0;i<links;i++){
     let q=i*length/links,p=(i+1)*length/links,x=at(i),X=at(i+1),y=approachGrade(x),Y=approachGrade(X)
     const add=south?42.7+(i<7?3.25:4.26-i*.114):38.61+.26*i
     const [a,b]=loc(q),[A,B]=loc(p)
     const deg=Math.atan2((b-B)*dir,(A-a)*dir)
     place(a,0,b,deg,()=>{
       let L=X-x
       phase(add)
       for(let k of sides){
         const z=k*12.76
         if(south&&q>258){
           beam(primer,-.39,y-1.62,z,L+.39,Y-1.62,z,.66,2.46)
           beam(iron,0,y-2.86,z,L,Y-2.86,z,.89,.16)
         }else{
           beam(red,0,y-.48,z,L,Y-.48,z,.79,.76)
           beam(primer,0,y-6.9,z,L,Y-6.9,z,.71,.61)
           beam(iron,0,y-6.9,z,0,y-.46,z,.47)
           beam(iron,0,y-6.9,z,L*.5,(y+Y)*.5-.4,z,.5)
           beam(iron,L*.5,(y+Y)*.5-.4,z,L,Y-6.9,z,.5)
         }
       }
       for(let k=-5;k<=5;k++)beam(iron,0,y-.776,k*2.53,L,Y-.776,k*2.53,.36,.62)
       box(iron,0,y-1.21,0,.67,1.84,26.55)
       street(kit,-dir*.56,L+dir*.56,y,Y,48.74+i*.044,i)
     })
   }
   let supports=south?[138,181,224,261,283,305]:[159.8,213.1,266.4,319.7,373]
   for(let i=0;i<supports.length;i++){
     let dist=supports[i],y=approachGrade(start+dist*dir)-(south&&dist>258?2.58:7.04)
     let ground=south?[29.04,29.04,19,30,35,39][i]:[11,10,9,14,25][i]
     const [a,b]=loc(dist)
     phase((south?42.76:38.61)+.58*i)
     place(a,0,b,dir*Math.max(0,dist-bend)/R,()=>{
       const w=south&&dist>258?3.7:6.55
       for(let k of sides){
         const z=10.36*k
         box(stone,0,ground-.13,z,10.64,1.54,8.89)
         if(!south||i>1)box(shade,0,ground-5.25,z,9.55,10.55,8.21)
         mast(0,ground+.56,z,y-ground-.53,w,primer)
       }
       for(let lo=ground+.43;lo<y-1;lo+=12.1){
         const hi=Math.min(lo+12.08,y)
         for(let k of sides){
           beam(iron,w*.5*k,lo,-10.36,w*.5*k,hi,10.36,.491)
           beam(iron,w*.5*k,lo,10.36,w*.5*k,hi,-10.36,.491)
           beam(primer,w*.5*k,hi,-10.36,w*.5*k,hi,10.36,.58)
         }
       }
     })
   }
   const [a,b]=loc(length)
   const ang=dir*(length-bend)/R,y=approachGrade(start+length*dir)
   phase(south?43.45:43.16)
   place(a,0,b,ang,()=>{
     box(stone,0,y-9.1,0,11.6,17.86,30.18)
     for(let j of sides)box(concrete,dir*7.55,y-6.34,14.66*j,18,12.66,1.18)
     phase(south?49.81:49.86)
     beam(0x948874,0,y-.48,0,dir*98,y-7.11,0,26.41,.903,'concrete')
     if(south){
       for(let i=-3;i<=3;i++){
         box(stone,69,y-4.41,3.63*i,3.56,3.56,1.44)
         box(glass,69,y-2.58,3.63*i,3.12,1.11,1.39)
         box(iron,69,y-1.74,3.63*i,4.81,.59,1.99)
       }
     }
   })
 }

 fort(kit)
 shoreline(kit)
}
function shoreline({phase,box,beam,pipe,line,ball,hut,mast,near,place,random}){
 phase()
 // Three tiers of gunports, parapet and light at Fort Point.
 const seaWall=[[318,18],[323,-23],[342,-92],[381,-109],[462,-130],[519,-193],[557,-254]]
 for(let i=0;i<seaWall.length-1;i++){
   const [x,z]=seaWall[i],[X,Z]=seaWall[i+1]
   beam(shade,x,1.23,z,X,1.23,Z,2.92,4.87)
   beam(concrete,x,3.74,z,X,3.74,Z,3.31,.45)
   for(let n=0;n<22;n++){
     let a=random()
     ball(n%3?0x635a50:0x7c7668,mix(x,X,a)-.81,1.18,mix(z,Z,a)-.92,3.87+random()*2.44,1.4+random()*1.81,3.36,'stone')
   }
 }
 phase(2,49.9)
 for(let n=0;n<5;n++)hut(366+n*24,4.13,-85.9-n*6.72,14.48,4.4,6.26,n%2?0x9a8c76:planks,.23)
 // Lime Point fog signal buildings and low light to the east of the Marin pier.
 phase()
 box(shade,-1311,1.34,-53,38,5.81,52)
 place(0,0,-24,0,()=>{
 box(concrete,-1306,3.88,-42,27,.82,24.31)
 hut(-1304,4.37,-43,18.44,5.89,10.22,cream)
 hut(-1322,4.09,-44,9.29,5.01,14.78,concrete)
 pipe(concrete,-1293,7.84,-46,4.92,7.41)
 pipe(coal,-1293,11.64,-46,5.02,.57)
 pipe(cream,-1293,12.72,-46,2.53,1.76)
 pipe(tar,-1293,13.93,-46,3.44,.86,3.44,'taper')
 pipe(steel,-1301,12,-37,.88,15.8)
 })
 for(let i=0;i<107;i++){
   let z=random()*94-58
   let x=-1323+random()*25
   if(Math.abs(z+42)<12&&x< -1291)continue
   ball(i%3?0x635744:0x7c715b,x,1.02,z,3.11+random()*8.2,1.6+random()*5.48,3.11+random()*6.35,'stone')
 }
 phase(48.17)
 for(let j of sides){
   box(stone,0,9.49,j*37.51,3.76,10.65,3.36)
   box(concrete,0,9.49,j*37.51,2.83,10.65,4.02)
   box(cap,0,15.26,j*37.51,4.11,.85,4.31)
   pipe(steel,0,16.15,j*37.51,1.16,1.16)
   ball(cream,0,16.91,j*37.51,.88)
 }
}
