import {onScreen} from './timeline.js'
import {colors as C,piers,ft,progress,mix,sides} from '../research/survey.js'
const {wood,timber,planks,stone,concrete,shade,steel,coal,black,tar,rope,iron,red,cap}=C
// The access trestle ran from the seawall east of Fort Point to the side
// of the south fender. The first sections to go in were below the waterline.
export function foundations({phase,near,place,box,beam,line,pipe,hut,mast,derrick,person,stock,random,steam}){
 const count=51, length=1100*ft,step=length/count,angle=.193,wharf=342,offset=-84
 const point=t=>[wharf-Math.cos(angle)*t*step,0,offset+Math.sin(angle)*t*step]
 // A short grade links the timber deck to the staging yard at the fort.
 phase(1.85,48.95)
 place(wharf,7.78,offset,angle,()=>{
   beam(wood,0,0,0,43,-2.49,0,8.7,.32)
   for(let j of sides){
     for(let i=0;i<6;i++){
       let x=i*7
       box(coal,x,-2.34,3.76*j,.49,4.51-.116*x,.49)
     }
     for(let k of sides)beam(steel,0,.27,j*2.09+.72*k,43,-2.22,j*2.09+.72*k,.14,.18)
     beam(timber,0,-.41,j*3.8,43,-2.9,j*3.8,.47,.64)
     beam(planks,0,1.12,j*4.24,43,-1.37,j*4.24,.14,.14)
     for(let i=0;i<=12;i++)box(wood,i*3.58,.57-i*.208,j*4.24,.15,1.23,.14)
   }
 })
 const arrival=i=>2.03+i*.096
 for(let i=0;i<count;i++){
   const a=arrival(i),last=48.9-i*.038
   // Roughly 400 feet lost in August, over half in October, 800 feet in December.
   let intervals=i<14?[[a,last]]:i<24?[[a,11.39]]:i<32?[[a,9.96]]:[
     [a,7.42],[7.82+(i-32)*.064,9.96]]
   if(i>=24)intervals.push([10.17+(i-24)*.043,11.39])
   if(i>=14)intervals.push([12.33+(i-14)*.05,last])
   for(let [lo,hi] of intervals){
     phase(lo,hi)
     place(...point(i+.5),angle,()=>{
       const x=-step*.5
       box(i%3?wood:planks,0,7.78,0,step+.03,.31,8.7)
       box(timber,x,6.93,0,.68,.78,9.53)
       for(let j of sides){
         box(coal,x,3,j*3.75,.46,8.14,.48)
         box(coal,x,3,j*1.22,.46,8.14,.48)
         box(timber,0,7.42,j*3.72,step+.06,.83,.47)
         box(coal,0,7.33,j*1.28,step+.06,.55,.38)
         beam(timber,x,.9,j*3.7,-x,6.89,j*3.7,.29)
         beam(wood,x,6.9,j*3.67,-x,1,j*3.67,.26)
         beam(timber,x,.12,j*4.75,x,6.7,j*3.74,.29)
         for(let k of sides)box(steel,0,8.05,(j*2.09+.72*k),step+.04,.18,.13)
         near(635,()=>{
           for(let k of [x,0])box(wood,k,8.49,4.24*j,.145,1.18,.15)
           box(planks,0,9.03,4.24*j,step+.04,.1,.125)
           box(timber,x,1.05,0,.36,.42,8.2)
         })
       }
     })
   }
 }
 // Broken bents are a reconstruction of the damage, not individual pile records.
 for(const [a,b,stop] of [[7.42,7.82,32],[9.96,10.17,24],[11.39,12.33,14]]){
   phase(a,b)
   place(...point(stop),angle,()=>{
     for(let j of sides){
       beam(wood,.08,7.51,j*3.64,-6.41,4.78,j*4.1,.55,.67)
       beam(timber,-5.42,-.86,3.45*j,-6.3,4.4,4.01*j,.53)
       beam(coal,.04,8.02,2.51*j,-9.28,4.14,2.94*j,.21)
       beam(timber,0,1.24,3.6*j,-5.97,4.09,3.79*j,.28)
     }
     for(let i=0;i<8;i++)beam(i%3?wood:planks,-i*.62,7.71-i*.26,-3.71,-i*.68,7.71-i*.29,4.19,.69,.24)
     for(let i=0;i<11;i++){
       let x=-12-i*5.18,z=3.74*(i%2?1:-1)
       beam(coal,x,-1,z,x+Math.cos(i)*1.37,1.44+1.21*Math.sin(i*1.684),z+Math.cos(i*.8),.51)
     }
   })
   for(let i=0;i<23;i++){
     const [x,,z]=point(stop+1.12+(i*37%19)*.51)
     phase(a,b,t=>{
       const q=onScreen(t)-onScreen(a)
       return [x+.23*q,.086+.159*Math.sin(2.08*q+z*.82),z+3*Math.sin(i*6.71)-.61*q,1,.036*Math.sin(i+q),1,i*18.52+.041*q]
     })
     box(i%3?timber:planks,0,0,0,3.54+(i*7)%5,.263,.44)
   }
 }
 for(const [a,b,first,num,per] of [[2.08,7.42,0,50,.096],[7.82,9.96,31,19,.064],[10.17,11.39,23,27,.043],[12.33,14.32,13,37,.05]]){
   phase(a,b,t=>point(first+Math.min(num,(t-a)/per)))
   derrick(0,8.18,0,Math.PI+angle,.71,1.01,coal,-5.62)
   for(let i=0;i<8;i++)person(3+i*.61,8.02,-2.3+i%3,i)
 }
 // Rail-mounted whirleys and an open guide tower appeared well before the concrete broke the surface.
 for(let [a,b] of [[7,7.42],[9.02,9.96],[11.31,11.39],[14.17,23.31]]){
   phase(a,b)
   box(timber,15,8,-19.3,12,.62,15)
   derrick(15,8.4,-18,Math.PI*.95,.89,.96,coal,-5.5)
   for(let k of sides)for(let l of sides)box(coal,15+k*4.9,3.4,-19+l*6,.6,9,.65)
 }
 for(let [a,b] of [[9.06,9.96],[14.2,20.9]]){
   phase(a,b);mast(4,-.7,-15.4,24,4,steel)
   line(coal,4,23,-15.4,20,8.25,-19,.11)
   for(let k of sides)line(coal,4,23,-15.4,2,1.78,-15+10*k,.14)
 }
 phase(15.7,20.43)
 mast(-6,.1,32,24.5,4.72,steel)
 box(wood,0,5.46,28,23.45,.57,10.42)
 for(let j of sides)for(let k of sides)box(coal,j*9.6,2.18,28+k*4.3,.41,6.8,.43)
 // Two straight runs and two semicircular ends. Centerline of the 27½ ft wall.
 const w=27.5*ft, r=(155*ft-w)*.5, l=145*ft*.5,perimeter=4*l+Math.PI*2*r
 function ring(u,radius=r){
   let d=(u%1)*perimeter
   if(d<l*2)return [radius,-l+d]
   d-=l*2
   if(d<Math.PI*r)return [radius*Math.cos(d/r),l+radius*Math.sin(d/r)]
   d-=Math.PI*r
   if(d<l*2)return [-radius,l-d]
   d-=l*2
   return [-radius*Math.cos(d/r),-l-radius*Math.sin(d/r)]
 }
 const pour=[18.11,18.11,18.38,18.54,18.82,18.95,19.14,19.25,19.5,19.71,19.88,20.08,20.16,20.19,20.21,21.16,21.28,21.38,21.48,21.56,21.68,21.74]
 for(let n=0;n<22;n++){
   let a=pour[n]
   for(let seg=0;seg<3;seg++){
     let u=(n+seg/3)/22,v=u+1/66
     const [x,z]=ring(u),[X,Z]=ring(v)
     phase(a)
     beam(n%3===0?stone:concrete,x,1.63,z,X,1.63,Z,w,5.87)
     beam(cap,x,4.52,z,X,4.52,Z,w+.23,.21)
     // Thin outer shell closes the curved joints in each bent.
     const [x1,z1]=ring(u,r+w*.47),[X1,Z1]=ring(v,r+w*.47)
     beam(stone,x1,1.9,z1,X1,1.9,Z1,.63,5.05)
     beam(shade,x1,.59,z1,X1,.59,Z1,.78,1.33)
     if(!seg)box(shade,x1,2.86,z1,.18,3.19,.18)
     phase(a-.95,a+.35)
     for(let side of sides){
       const [x2,z2]=ring(u,r+side*4.46),[X2,Z2]=ring(v,r+side*4.46)
       beam(timber,x2,1.84,z2,X2,1.84,Z2,.28,4.7)
       beam(wood,x2,4.53,z2,X2,4.53,Z2,.22,.35)
       box(steel,x2,2.46,z2,.29,6.54,.31)
       beam(coal,x2,4.5,z2,X2,-.1,Z2,.21)
     }
     phase(a+.12,29.88)
     beam(timber,x,5.48,z,X,5.48,Z,w+1.3,.38)
     box(coal,x1,5.07,z1,.31,1.15,.29)
     beam(coal,x1,5.14,z1,X1,5.14,Z1,.27)
   }
 }
 phase(18.24,22.2)
 derrick(17,5.74,-7,-1.51,.81,.82,coal,-4.5)
 phase(19.4,24.23)
 derrick(-18,5.75,1,-1.14,.86,.9,iron,-4.48)
 phase(21.74)
 box(shade,0,-4.32,0,32,.53,46)
 for(let j of sides)pipe(shade,0,-4.32,22*j,31.3,.53,31.3,'ring')
 phase(21.74,24.14)
 for(let j of sides)for(let k=0;k<9;k++){
   let z=k*4.77-19.1
   box(timber,j*12.44,2.38,z,.47,13.04,.49)
   beam(wood,j*12.44,-2.6,z,j*12.44,6.3,z+4.76,.33)
   box(planks,j*12.4,7.85,z,3,.43,4.8)
   beam(steel,j*12.44,6.7,z,0,-2,z,.18)
 }
 for(const x of piers){
   const north=x<0, a=north?.42:22.84,b=north?5.9:24.18,erect=north?10.2:24.22
   const upper=44*ft,levels=13
   if(north){
     phase(.14);box(shade,x-1,.53,0,24,2.9,44)
     phase(.26,9.4);derrick(x-22,3.5,20,-.21,.99,.63,coal)
   }
   for(let i=0;i<levels;i++){
     let u=i/(levels-1), y=-1+(upper+1)*(i+.5)/levels
     phase(mix(a,b,u))
     box(i%3?concrete:stone,x,y,0,mix(22.7,65*ft,u),1.15,mix(44.1,134*ft,u))
     for(let k of sides){
       box(stone,x,y,k*(18.93-.68*u),mix(23.2,20.52,u),1.145,5.45)
       if(i>2)for(let l of sides)box(shade,x+k*(11.36-u*1.45),y,10*l,.2,1.12,.26)
     }
   }
   phase(b-.06)
   box(cap,x,upper-.13,0,20.59,.42,41.74)
   for(let k of sides){
     box(stone,x,upper+.27,13.716*k,17.68,.53,11.27)
     for(let n=-4;n<=4;n++)box(stone,x+k*10.99,7.88,n*1.8,1.12,10.61,.91)
   }
   phase(b-.03,north?22.6:31.3)
   derrick(x+6.4,upper+.13,.3,.26,1.07,.89,iron,-9.75)
   phase(b-.31,north?46.35:49.4)
   hut(x-4.7,upper+.09,-3.9,7.6,2.98,4.1,wood)
   phase(erect,north?45.72:49.72)
   for(let i=0;i<3;i++)stock(x,upper+.12,-4.3+i*1.22,4)
 }
 // Temporary pier shop, steam plant, and the cargo staging area.
 phase(20.11,47.94)
 hut(2.3,5.74,34.8,16,4.65,7.1,timber)
 hut(-6,5.74,27,9,3.47,6.2,planks)
 hut(1.7,5.74,-34.1,13.5,3.2,8.4,wood)
 pipe(tar,-4.16,12.16,35.2,.96,13.1)
 pipe(iron,-4.16,18.25,35.2,1.13,.78)
 steam.push({x:-4.16,z:35.2,y:18.7,s:.55,start:20.11,end:47.94})
 for(let j of sides)for(let i=0;i<6;i++){
   box(timber,j*18.64,5.1,i*5.9-15,6.43,.82,5.94)
   for(let v of sides)box(tar,j*21.77,5.98,i*5.9-15+v*1.81,.35,1.42,.35)
 }
 for(let i=0;i<32;i++){
   let x=14.9+random()*5.9,z=41*(random()-.5)
   near(630,()=>person(x,5.57,z,i,random()*6))
 }
 phase(23.18,48.22)
 mast(-12.8,4.31,2,51,2.66,coal)
 phase(24.18,48.65)
 stock(1,5.49,-26,9,13.12)
 // A landing from the access trestle to the east end of the fender.
 phase(23.3,47.12)
 box(wood,13.2,7.91,-21,13.6,.62,8.46)
 beam(planks,7,7.91,-21,1,5.51,-29,5.45,.4)
}
