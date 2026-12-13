import {seat,jump} from '../lift/motion.js'
import {liftStart,liftEnd} from './timeline.js'
import {receivingCourse,travelingFrame,forge,courseClosed} from './traveler.js'
import {colors as C,progress,ease,mix,piers,top,halfWidth,sides,ft} from '../research/survey.js'
import {liftingGang} from './hoist.js'
const {red,lip,iron,dark,steel,coal,tar,timber,wood,planks,primer}=C
// Column sections step back at the struts. Constant 90 ft cable and leg centers.
// WCN July 1935, pp.181–185 and Strauss's patent 2,054,995, figures 1–3.
export const struts=[116.2,156.3,189.8,219.12]
const breaks=[13.96,23,35,47,58.5,70.6,84.2,97.94,111.65,120.8,134.5,148.2,161,174.7,185.22,194.4,205.7,215.17,224.3]
function profile(y){
 const i=[48,76,121,161,194.3,215.2].filter(a=>y>a).length
 return [[16.15,9.75,9.69,5.45],[14.99,9.61,9.57,5.3],
   [13,7.64,9.51,5.34],[12,7.58,7.5,5.29],[10.87,6.48,7.5,4.27],
   [9.58,5.42,7.45,3.25],[7.51,4.31,5.38,3.19]][i]
}
function schedule(north){
 const begin=north?10.2:24.22,topped=north?17.87:29.74,finish=north?22.26:30.35
 const date=y=>mix(begin,topped,progress(y,14,226.99))
 return {begin,topped,finish,date}
}
export function steelHeight(t,north){
 const {begin,topped,date}=schedule(north)
 if(t<begin)return 0
 if(t>=topped)return top
 let y=13.96
 for(let j=0;j<breaks.length-1;j++)if(t>=date(breaks[j]))y=breaks[j+1]
 return y
}
export function towers(kit){
 const {phase,near,box,pipe,beam,line,ball,derrick,platform,person}=kit
 receivingCourse(kit)
 for(let x of piers){
   const north=x<0,{begin,topped,finish,date}=schedule(north)
   for(let side of sides){
     let z=side*halfWidth
     phase(begin)
     box(iron,x,13.97,z,16.37,.25,9.98)
     for(let i=0;i<breaks.length-1;i++){
       const lo=breaks[i],hi=breaks[i+1],mid=(lo+hi)*.5,h=hi-lo
       const [w,d,t,f]=profile(mid)
       const c=i%4===1?primer:red
       // In the spring 1935 study the east gang is still bringing its
       // 134.5 m pick home. Marin's west gang takes the later turn.
       const start=!north&&side===-1&&lo===seat?courseClosed:date(lo)+.057*((north?side:-side)+1)
       // Central spine and two diminishing shoulders on each side.
       phase(start)
       box(c,x,mid,z,w,h+.009,Math.max(2.11,d-4.27))
       const inner=Math.max(2.11,d-4.27),second=d-2.13
       for(let j of sides){
         box(iron,x+j*(w*.5-.035),mid,z,.128,h+.01,inner+.06)
         box(c,x+j*w*.5,mid,z,.14,h,Math.max(.4,inner-.35))
         phase(start+.025*(j+1))
         box(c,x,mid,z+j*(second+inner)*.25,t,h+.01,(second-inner)*.5+.03)
         box(red,x,mid,z+j*(d+second)*.25,f,h+.01,(d-second)*.5+.03)
         for(let k of sides){
           box(iron,x+k*f*.482,mid,z+j*d*.5,.133,h+.017,.092)
           box(lip,x+k*t*.499,mid,z+j*second*.5,.087,h,.11)
           box(iron,x+k*(w*.5-.14),mid,z+j*inner*.5,.156,h,.104)
         }
       }
       phase(start+.047)
       for(const [width,depth] of [[w,inner],[t,second],[f,d]]){
         box(iron,x,lo+.127,z,width+.18,.211,depth+.15)
         box(lip,x,lo+.227,z,width+.21,.045,depth+.16)
       }
       if(i===0||i===4||i===7||i===8||i===11||i===14||i===16){
         for(let j of sides){
           box(iron,x+j*w*.5,hi-.143,z,.35,.32,inner+.49)
           box(red,x,hi-.17,z+j*d*.5,f+.31,.31,.3)
           for(let k of sides){
             beam(red,x+k*(t*.5-.28),hi-.85,z+j*d*.48,x+k*(t*.5-.28),hi+.25,z+j*second*.51,.46,.62)
           }
         }
       }
       // Open cells and lifting holes visible while the next lift is in flight.
       phase(start+.011,Math.min(date(hi)+.085,topped))
       near(343,()=>{
         for(let i=0;i<Math.floor(w/1.065);i++)for(let j=-4;j<=4;j++){
           let bx=i*1.067-w*.5+.69,bz=1.064*j
           if(Math.abs(bz)>.5*(Math.abs(bx)<f*.5?d:Math.abs(bx)<t*.5?second:inner)-.344)continue
           box(dark,x+bx,hi+.057,z+bz,.887,.12,.866)
           pipe(tar,x+bx,hi+.121,z+bz,.54,.024)
         }
       })
       // Short exposed connecting plates at the top of the columns in
       // NARA 23935579. They disappear as the adjoining course arrives.
       if(north&&hi===70.6){
         phase(start+.084,date(hi)+.057*(side+1))
         for(let k of sides){
           const px=x+2.688*k
           for(let dz of [-.864,.864]){
             box(iron,px,hi+1.316,z+dz,.217,2.707,.336)
             box(steel,px,hi+.42,z+dz,.429,1.138,.394)
           }
           box(steel,px,hi+1.356,z,.231,.168,1.774)
           box(coal,x+5.241*k,hi+.976,z,.265,2.072,.312)
         }
       }
       // External man hoist and the temporary wire guides.
       phase(start,45.9+(north?0:.78))
       for(let j of sides)box(steel,x+1.9*j,mid,z+side*5.61,.136,h,.151)
       box(timber,x,lo+.74,z+side*5.65,4.42,.33,1.24)
       beam(coal,x-1.88,lo,z+side*5.6,x+1.88,hi,z+side*5.6,.103)
     }
     // The saddles follow the four upper struts. A temporary timber runway
     // and the rigging survive while the bridge cables are spun.
     phase(topped-.114)
     box(iron,x,224.63,z,8.11,.86,5.22)
     for(let k=-5;k<=5;k++)line(steel,x+k*.59,225,z-1.57,x+k*.59,225,z+1.57,.269)
     box(dark,x,225.37,z,6.7,.55,3.28)
     for(let k of sides){
       beam(red,x,226.55,z+k*1.29,x+k*3.25,225.92,z+k*1.29,.5,2.17)
       beam(red,x,226.55,z+k*1.29,x-k*3.25,225.92,z+k*1.29,.5,2.17)
     }
     phase(topped-.065)
     for(let j of sides){
       box(red,x,227.19,z+j*1.67,7.43,4.21,.52)
       for(let k of sides)box(lip,x+k*3.38,227.17,z+j*1.69,.36,4.71,.61)
     }
     box(iron,x,229.52,z,7.71,.47,4.25)
     box(red,x,230.18,z,5.82,1.22,3.83)
     box(iron,x,230.89,z,6.1,.33,4.05)
     for(let k of sides){
       pipe(steel,x+2.6*k,231.72,z,.14,1.76)
       ball(0xff8e52,x+2.6*k,232.68,z,.55,.68,.55)
     }
     phase(30.29,47.83)
     platform(x,224.12,z,11.81,6.42)
     for(let j of sides){
       box(timber,x+j*3.12,231.98,z,1.05,.24,5.21)
       for(let k of sides)box(coal,x+j*3.12,231.41,z+k*2.36,.227,13.81,.24)
       box(steel,x+j*3.12,238.29,z,.43,.38,5.61)
     }
     for(let k=0;k<5;k++)person(x-3.05,232.12,z-1.74+k*.78,k)
     // Riveting platforms trail the erection gang. Reversible discrete jumps.
     const lift=t=>14+Math.floor(progress(t,begin,topped)*16.99)*12.83
     for(let j of [0,1]){
       let delay=(j+1)*(north?.58:.42)
       phase(begin+delay,Math.min(topped+delay,finish),t=>[0,Math.min(219.6,lift(t-delay)+3.4),0])
       platform(x,0,z,16.63-j*1.08,10.3-j*.32,2,1.375)
       // An outside ladder passes the lip of both decks. Offset the
       // second run to the other end of the leg, clear of the forge.
       const lx=x+(j?-1:1)*(9.18-j*.54),lz=z+side*3.21
       near(334,()=>{
         for(let k of sides){
           box(wood,lx,-.31,lz+k*.32,.116,4.26,.108)
           for(let h of [0,-2.03])box(coal,lx+(j?.23:-.23),h,lz+k*.32,.51,.126,.112)
         }
         for(let n=0;n<12;n++)box(planks,lx,n*.317-2.01,lz,.104,.082,.61)
         for(let k of sides)for(let n=-2;n<=2;n++){
           const u=x+n*(16.63-j*1.08+1.375)/6
           const v=z+k*(10.3-j*.32+1.375)/2
           beam(wood,u,-2.18,v,u+2.72,-.21,v,.123)
         }
       })
       if(j===0)forge(kit,x-4.249,z+side*5.132,.117)
       for(let k of sides){
         for(let n of [-6,0,6])line(coal,x+n,0,z+k*5.36,x+n,13.55,z+k*4.48,.073)
         for(let i=0;i<4;i++)person(x-5.72+i*3.24,.15,z+k*(5.12-j*.15),i+j*3,k*1.58)
       }
       for(let i=0;i<3;i++){
         // One man holds the top rung on the near San Francisco stage.
         if(!north&&side===-1&&!j&&i===1)person(lx-.467,.12,lz,5,0,false,false,0,'tend')
         else person(x+8.21-j*.51,-1.87,z+i*1.51-1.2,i+3,3.14)
       }
     }
   }
   for(const [y,h] of [[22.23,2.29],[47.43,2.62],[71.21,3.12]]){
     phase(date(y+.7))
     box(primer,x,y,0,5.03,h,23.47)
     for(let j of sides)box(red,x,y+j*h*.463,0,5.56,.33,23.48)
   }
   for(let mid of [34.7,59.3]){
     const a=mid-10.85,b=mid+10.85
     phase(date(mid+.52))
     box(primer,x,mid,0,4.35,5.25,5.25)
     for(let k of sides){
       beam(red,x,a,9.51*k,x,mid,0,4.3,2.38)
       for(let j of sides)beam(iron,x+2.14*j,a,9.47*k,x+2.14*j,mid,0,.3,2.72)
     }
     phase(date(b-.93))
     for(let k of sides){
       beam(red,x,b,9.46*k,x,mid,0,4.3,2.38)
       for(let j of sides)beam(iron,x+2.14*j,b,9.46*k,x+2.14*j,mid,0,.3,2.72)
     }
   }
   for(let i=0;i<4;i++){
     const mid=struts[i],h=9.12-i*.41,lower=mid-h*.5,upper=mid+h*.5
     const start=date(mid-1.63),skin=i===3?47.22:Math.min(finish,date(mid)+.74)
     phase(start)
     for(let j of sides){
       box(iron,x,mid+j*(h*.5-.21),0,3.76,.56,25.43)
       box(red,x,mid+j*(h*.5-.19),0,4.3,.21,25.27)
       for(let k of sides){
         beam(red,x,mid+j*(h*.5-.33),k*7.25,x,mid+j*(h*.5+2.11),k*11.47,3.33,1.28)
         box(primer,x,mid+j*(h*.5+1.03),k*10.75,3.22,2.19,1.98)
       }
     }
     phase(start,skin)
     for(let j of sides)for(let k=-1;k<=1;k++){
       const px=x+1.42*j,v=k*7.36
       beam(primer,px,lower,v-3.65,px,upper,v+3.65,.48,.84)
       beam(red,px,upper,v-3.65,px,lower,v+3.65,.5,.84)
     }
     phase(skin)
     box(primer,x,mid,0,3.62,h-.73,24.58)
     // Recessed vertical flutes and the two projecting bands framing each panel.
     for(let j of sides){
       const px=x+1.88*j
       for(let k=-6;k<=6;k++){
         box(iron,px,mid,1.61*k,.294,h-1.37,.65)
         box(red,px+.165*j,mid,1.61*k,.211,h-1.37,.446)
         box(lip,px+.289*j,mid,1.61*k+.183,.061,h-1.36,.113)
       }
       for(let k of sides)box(red,px+.095*j,mid+k*(h*.5-.47),0,.52,.76,24.83)
     }
   }
   // 28 by 79 ft jumping traveler with two 90 ft booms.
   const clear= north?19.68:30.34
   const traveler=t=>{
     let h=23.53
     for(let i=1;i<breaks.length-2;i++){
       // Clear the next course before the plates close around the leg. A
       // second, shorter jack sets the deck just below its upper joint.
       const a=date(breaks[i])-.101
       if(t<=a)break
       let u=progress(t,a,a+.095),v=progress(t,a+.156,a+.214)
       h=mix(h,breaks[i+1]-4.38,u*u*(3-2*u))+2.63*v*v*(3-2*v)
     }
     // During the real-time study hold at the 35-foot working jump.
     if(!north){
       const u=ease(progress(t,liftStart-.142,liftStart))*(1-ease(progress(t,liftEnd,liftEnd+.092)))
       h=mix(h,seat+jump,u)
     }
     return [x,h,0]
   }
   phase(begin,clear,traveler)
   travelingFrame(kit)
   for(let k of sides){
     phase(begin,clear,traveler)
     for(let j=0;j<5;j++)person(3.51,.266,k*(1.8+1.24*j),j,k+.48,false,false,0,j%2?'brace':'stand')
     liftingGang(kit,{x,k,begin,clear,date,breaks,traveler})
   }
   phase(30.46,47.47)
   derrick(x,222.96,2.5,-.65,.568,1.02,coal,3.32,false)
   box(timber,x,222.65,0,6.7,.46,19.96)
   phase(47.53)
   pipe(iron,x,225.65,0,.69,4.95)
   pipe(tar,x,228.21,0,1.44,.53)
   ball(0xff6435,x,228.88,0,.91,.85,.91)
 }
}
