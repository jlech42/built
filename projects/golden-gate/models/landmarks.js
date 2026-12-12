// Read the 1936 aerial as groups of terrain features. Individual trees, stones,
// roof styles and the interiors of the groves are interpretive.
import {roads,houses,points,trees} from '../research/survey-points.js'
import {colors as C,sides} from '../research/survey.js'

export function landmarks({phase,near,place,beam,box,ball,hut,pipe,line}){
 let seed=19360519
 const chance=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let [w,start,path] of roads){
   phase(start?27.3:-1)
   for(let i=1;i<path.length;i++){
     const a=path[i-1],b=path[i]
     if(Math.min(a[1],b[1])<.6)continue
     beam(start?0xb49b73:0x978461,...a,...b,w,.48,'earth')
   }
 }
 phase()
 // The two distinct landings east of Fort Point in the May 19, 1936 aerial.
 // Coordinates are projected from the photograph to the tidal plane.
 function wharf(x,z,X,Z,w,grade=3.73){
   let distance=Math.hypot(X-x,Z-z),n=Math.ceil(distance/6.53)
   place(x,grade,z,Math.atan2(z-Z,X-x),()=>{
     box(C.planks,distance*.5,0,0,distance+.5,.48,w)
     for(let j of sides){
       box(C.timber,distance*.5,-.5,j*(w/2-.14),distance+.2,.65,.47)
       box(C.wood,distance*.5,.34,j*(w/2-.12),distance,.2,.16)
       for(let i=0;i<=n;i++){
         const a=i*distance/n
         pipe(C.coal,a,-2.3,j*(w/2-.21),.62,6.1)
         if(i<n)near(1960,()=>beam(C.timber,a,-.52,j*(w/2-.11),a+distance/n,-3.54,j*(w/2-.11),.25))
       }
     }
   })
 }
 wharf(624,-519,578,-581,3.52)
 wharf(578,-581,563,-610,5.17)
 wharf(558,-604,580,-610,13.01)
 wharf(723,-618,639,-724,6.22,4.21)
 wharf(651,-710,611,-686,8.45,4.21)
 wharf(630,-721,642,-728,9.52,4.21)
 wharf(702,-630,622,-693,3.41)
 wharf(625,-685,638,-702,8.16)
 hut(621,4.52,-691,11.6,5.21,7.12,C.stone,-.49)
 hut(723,3.45,-622,15.8,5.87,9.7,C.cream,.755)
 hut(607,3.31,-513,29.7,4.44,9.5,C.stone,.81)
 hut(662,3.54,-533,33.4,5.22,10.01,C.stone,.82)
 pipe(C.coal,604,9.64,-689,.35,18.92)
 line(C.steel,604,18.4,-689,619,5.2,-694,.13)
 for(let [x,y,z,angle,w,d,h] of houses){
   const tile=[0x843f2c,0x954632,0x773b2e,0x914633,0x764b3a,0x57493c][Math.floor(chance()*6)]
   place(x,y,z,angle,()=>{
     const rise=d*.229
     box(x>0?0xdacab2:0xbda781,0,h*.5-1.9,0,w,h+3.8,d,0,'concrete')
     for(let j of sides){
       beam(tile,0,h+rise,0,0,h,j*(d*.5+.35),w+.93,.39,'deck')
       box(0x956f4b,0,h-.21,j*d*.5,w+.14,.35,.17)
     }
     box(tile,0,h+rise+.14,0,w+.94,.23,.35)
     box(C.brick,w*.285,h+rise*.5,d*.21,.87,rise+1.52,.79)
     near(1820,()=>{
       for(let i=0;i<6;i++){
         const x=(i-2.5)*w*.157
         box(C.glass,x,h-1.69,0,1.03,1.72,d+.072)
         if(h>5.5)box(C.glass,x,h-4.52,0,1.04,1.55,d+.074)
       }
       box(C.timber,0,1.45,0,w+.11,2.91,1.88)
     })
   })
 }
 const dark=[0x253326,0x223029,0x2b3829,0x292d22,0x313a24]
 const crown=[0x3b482d,0x414c33,0x4b512c,0x515636,0x495435,0x5c603b]
 const rock=[0x655349,0x56463e,0x554b41,0x736655,0x605547,0x52473e]
 for(let i=0;i<points.length;i+=4){
   let x=points[i]*.2,y=points[i+1]*.2,z=points[i+2]*.2,s=points[i+3]*.2
   if(i<trees*4){
     let width=s*(.39+chance()*.45),top=s*(.66+chance()*.23)
     let c=dark[Math.floor(chance()*dark.length)],mid=chance()<.37?c:crown[Math.floor(chance()*crown.length)]
     // Cypress groves lean away from the ocean.
     beam(0x493b2d,x,y-2,z,x,y+s*.71,z-s*.126,s*.084,s*.089,'deck')
     box(c,x,y+top*.74,z-s*.087,width,s*.56,width*.9,chance()*Math.PI,'leaf','crown')
     box(mid,x+.11*s,y+s*.79,z-s*.21,width*.83,s*.47,width*.89,chance()*Math.PI,'leaf','crown')
     near(1610,()=>{
       for(let k of sides){
         box(k===1?mid:c,x+k*width*.39,y+s*(.53+.26*chance()),z-s*chance()*.35,width*.55,s*.37,width*.67,chance()*5,'leaf','crown')
       }
     })
   }else{
     box(rock[Math.floor(chance()*rock.length)],x,y+s*.047,z,s*1.5,s*(.55+chance()*.54),s*.94,chance()*6,'rock','stone')
   }
 }
}
