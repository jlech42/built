import {colors as C,sides,ft} from '../research/survey.js'
import {seat,cell,length,east,centre} from '../lift/motion.js'
import {liftStart,liftEnd} from './timeline.js'
const {coal,steel,iron,primer,dark,tar,wood,timber,planks,rope}=C
const width=28*ft,depth=33*ft,along=79*ft
export const courseClosed=liftEnd+.124

// The inner cells and staging alongside the arriving section in The Lift.
// The east face is still open. Install the continuous skin after the pick.
export function receivingCourse({phase,box,beam,line,near}){
 const z=centre-east
 phase(liftStart-.056,courseClosed)
 const y=seat+length*.5
 for(const [x,v,w,d] of [[0,z,3,3],[-3*cell,z,3,3],[0,z+cell*2.5,3,2]]){
   box(primer,x,y,v,cell*w,length,cell*d)
   for(let k of sides)box(iron,x+k*cell*w*.492,y,v,.078,length,cell*d+.076)
   for(let i=0;i<w;i++)for(let j=0;j<d;j++){
     const dx=(i-(w-1)*.5)*cell,dz=(j-(d-1)*.5)*cell
     box(dark,x+dx,seat+length+.019,v+dz,cell-.103,.055,cell-.103)
   }
 }
 phase(liftStart-.056,liftEnd+.138)
 const base=seat-.189
 box(timber,0,base,centre-1.032,6.99,.276,1.518)
 for(let s of sides){
   box(steel,s*2.82,base-.237,centre+1.064,.185,.24,5.693)
   beam(steel,s*2.82,base-.255,centre-1.684,s*2.82,base-4.41,centre+1.828,.203)
 }
 near(159,()=>{
   for(let i=-10;i<=10;i++)box(i%3?planks:wood,i*.32,base+.146,centre-1.042,.302,.073,1.524)
   for(let i=-2;i<=2;i++)box(coal,i*1.637,base+.61,centre-1.763,.092,1.338,.095)
   for(let v of [.729,1.24])box(rope,0,base+v,centre-1.763,6.59,.051,.055)
 })
}

// Traveler and outside riveters' stages, after the paired derricks in
// Western Construction News, July 1935, pp. 184–185. Model the two decks
// and four corner jacks only once, separate from the paired hoisting rigs.
export function travelingFrame({box,line,beam,near}){
 for(let y of [0,-depth+.94]){
   box(timber,0,y,0,width,.49,along)
   for(let s of sides){
     box(coal,s*4.027,y-.46,0,.442,.84,along)
     box(steel,s*4.027,y-.073,0,.559,.092,along)
     box(tar,s*4.027,y-.842,0,.561,.089,along)
     near(274,()=>{
       box(steel,s*4.134,y+1.319,0,.084,.086,23.916)
       box(coal,s*4.134,y+.748,0,.079,.072,23.916)
       for(let i=0;i<=8;i++)box(steel,s*4.134,y+.734,-11.7+2.92*i,.088,1.253,.087)
     })
   }
 }
 for(let s of sides){
   const px=s*4.012
   for(let i=0;i<4;i++){
     const z=-11.8+i*5.9
     beam(coal,px,-depth+.933,z,px,-.45,z+5.9,.331)
     beam(coal,px,-depth+.933,z+5.9,px,-.45,z,.325)
     near(213,()=>{
       for(let h of [-.577,-depth+.977])box(coal,px+.174*s,h,z,.151,1.238,1.093)
       box(steel,px+.179*s,-depth*.475,z+2.952,.086,.714,.781)
       for(let n of sides)box(tar,px+.234*s,-depth*.475+.212*n,z+2.952,.047,.093,.543)
     })
   }
   for(let j of sides){
     const z=j*9.691
     box(coal,px,-depth*.491,z,.419,depth,.532)
     box(tar,px,-depth+.64,z,.519,.49,1.751)
     box(steel,px,-depth+.64,j*10.92,.341,.282,2.288)
     line(coal,px-.367,-.432,z,px+.381,-.432,z,1.146)
     line(steel,px-.469,-.432,z,px+.467,-.432,z,.242)
   }
   near(159,()=>{
     if(s===1)for(let i=-4;i<=4;i++)box(steel,0,-depth+.347,i*2.21,width+.132,.249,.244)
     for(let i=0;i<16;i++)box(i%4===2?planks:wood,3.194*s,.241,-7.941+i*1.062,1.583,.051,1.028)
   })
 }
}

export function forge({near,box,pipe,line,ball},x,z,y){
 near(168,()=>{
   const bed=y+.884
   for(let k of sides)for(let j of sides)box(steel,x+k*.362,y+.463,z+j*.267,.083,.909,.08)
   box(coal,x,bed,z,.946,.118,.742)
   pipe(tar,x,bed+.136,z,.779,.22,.66,'bow')
   pipe(iron,x,bed+.245,z,.726,.046,.638)
   for(let i=0;i<5;i++)ball(i%2?0xeb6121:0xe9a02e,x+.214*Math.cos(i*1.34),bed+.283,z+.139*Math.sin(i*1.34),.208,.123,.193,'stone')
   line(steel,x+.02,bed+.302,z,x+.67,bed+.299,z+.119,.053)
   line(steel,x+.02,bed+.303,z,x+.77,bed+.307,z-.092,.045)
   box(timber,x+.953,y+.181,z,.56,.338,.566)
   for(let i=0;i<5;i++)pipe(tar,x+.753+i*.095,y+.376,z,.073,.174)
 })
}
