import {railCrane,cab,guideTower} from './plant.js'
import {fender,floor} from './fender.js'
import {onScreen} from './timeline.js'
import {northLanding} from './marin.js'
import {colors as C,piers,ft,mix,sides} from '../research/survey.js'
const {wood,timber,planks,stone,concrete,shade,steel,coal,iron,cap}=C
// The access trestle ran from the seawall east of Fort Point to the side
// of the south fender. The first sections to go in were below the waterline.
export function foundations(kit){
 const {phase,near,place,box,beam,line,hut,mast,derrick,stock}=kit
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
       near(152,()=>{
         for(let n=0;n<10;n++){
           const t=x+(n+.5)*step/10
           box((i+n)%3?timber:wood,t,7.961,0,.229,.086,6.381)
         }
         for(let j of sides){
           for(let k of sides){
             const z=j*2.09+.72*k
             box(coal,0,8.012,z,step+.03,.063,.251)
             box(steel,0,8.118,z,step+.03,.062,.163)
             box(iron,x,8.073,z,.517,.093,.192)
           }
           box(coal,x,6.812,4.283*j,.271,.742,.197)
           for(let y of [1.126,6.778])line(steel,x,y,3.853*j,x,y,4.413*j,.133)
           beam(wood,x,5.559,3.907*j,x,6.848,4.736*j,.192)
         }
       })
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
           if(j===1)box(timber,x,1.05,0,.36,.42,8.2)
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
     // Splintered sleepers remain caught on the kinked rails. The
     // seaward bent is racked out of square and awash at the foot.
     for(let j of sides){
       beam(coal,0,8.082,j*1.37,-8.87,3.141,j*1.511,.168)
       beam(timber,-5.733,4.299,j*3.926,-12.731,1.157,j*3.121,.343)
       beam(wood,-5.64,1.171,j*3.31,-12.482,2.788,j*3.637,.271)
       beam(coal,-12.731,-1,j*3.42,-12.221,2.86,j*3.681,.426)
       beam(wood,-.09,9.021,j*4.27,-2.823,8.266,j*4.743,.163)
       beam(wood,-2.823,8.266,j*4.743,-2.77,6.461,j*4.093,.152)
     }
     beam(timber,-12.301,2.739,-3.763,-12.188,2.39,3.614,.472)
     for(let i=0;i<8;i++)beam(i%3?wood:planks,-i*.697,7.796-i*.352,-3.71,-i*.724,7.786-i*.381,4.19,.68,.235)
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
 for(const [a,b,first,num,per] of [[2.08,7,0,50,.096],[7.82,9.02,31,19,.064],[10.17,11.31,23,27,.043],[12.33,14.17,13,37,.05]]){
   phase(first?a:a+.203,b,t=>point(first+Math.min(num,(t-a)/per)))
   place(0,0,0,angle,()=>railCrane(kit))
 }
 // Rail-mounted whirleys and an open guide tower appeared well before the concrete broke the surface.
 for(let [a,b] of [[7,7.42],[9.02,9.96],[11.31,11.39],[14.17,16.23]]){
   phase(a,b)
   box(timber,15,8,-19.3,12,.62,15)
   const swing=Math.PI*(a===9.02||a===14.17?.784:.95)
   derrick(15,8.4,-18,swing,.89,.96,coal,-5.5)
   cab(kit,15,8.4,-18,swing,.89,.96)
   for(let k of sides)for(let l of sides)box(coal,15+k*4.9,3.4,-19+l*6,.6,9,.65)
 }
 guideTower(kit)
 fender(kit)
 for(const x of piers){
   const north=x<0, a=north?.42:22.84,b=north?5.9:24.18,erect=north?10.2:24.22
   const upper=44*ft,base=north?-1:floor,levels=north?13:22,step=(upper-base)/levels
   if(north){
     northLanding(kit,x)
     phase(.14);box(shade,x-1,.53,0,24,2.9,44)
     phase(.26,9.4);derrick(x-22,3.5,20,-.21,.99,.63,coal)
   }
   for(let i=0;i<levels;i++){
     let u=i/(levels-1),y=base+step*(i+.5)
     phase(mix(a,b,u))
     box(i%3?concrete:stone,x,y,0,mix(22.7,65*ft,u),step+.017,mix(44.1,134*ft,u))
     for(let k of sides){
       box(stone,x,y,k*(18.93-.68*u),mix(23.2,20.52,u),step+.011,5.45)
       if(i>2)for(let l of sides)box(shade,x+k*(11.36-u*1.45),y,10*l,.2,step+.032,.26)
     }
   }
   phase(b)
   box(cap,x,upper-.13,0,20.59,.42,41.74)
   for(let k of sides){
     box(stone,x,upper+.27,13.716*k,17.68,.53,11.27)
     for(let n=-4;n<=4;n++)beam(stone,x+k*10.86,2.58,n*1.8,x+k*10.143,13.18,n*1.8,.91,1.12)
   }
   if(!north){
     phase(b,31.3)
     derrick(x+6.4,upper+.13,.3,.26,1.07,.89,iron,-9.75)
   }
   phase(b,north?46.35:49.4)
   hut(x-4.7,upper+.09,-3.9,7.6,2.98,4.1,wood)
   phase(erect,north?45.72:49.72)
   for(let i=0;i<3;i++)stock(x,upper+.12,-4.3+i*1.22,4)
 }
 phase(23.18,48.22)
 box(concrete,-13.217,(floor+4.32)*.5,2,3.619,4.32-floor,3.621)
 mast(-12.8,4.31,2,51,2.66,coal)
 phase(24.22,48.65)
 box(timber,1,5.287,-31.85,15.542,.402,12.573)
 for(let j of sides)for(let k of sides)box(coal,1+j*6.18,(floor+5.11)*.5,-31.85+k*5.612,.418,5.11-floor,.421)
 stock(1,5.49,-30.4,9,13.12)
 // A landing from the access trestle to the east end of the fender.
 phase(22.84,47.12)
 box(wood,16.814,7.489,-21.139,10.432,.62,8.46)
 for(let k of sides)box(coal,12.019,(floor+7.26)*.5,-21+k*3.211,.513,7.26-floor,.489)
 phase(24.22,47.12)
 beam(planks,11.791,7.613,-23.988,4.139,5.351,-29.883,4.411,.4)
}
