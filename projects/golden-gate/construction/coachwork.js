// Period coachwork in three silhouettes. The vehicle body is lofted through
// cross sections, with separate glass, brightwork, fenders and rubber.
import {road,span,side,sides} from '../research/survey.js'
export function motorcade({phase,box,random}){
 const enamel=[0x191817,0x2d2f35,0x243033,0x2e2a26,0x2f353b,0x302e29,0x4e4e47,0x303637,0x182123,0x423f33,0x5a2520,0x614c3e,0x485652,0x928169,0xb2996c,0x754237,0xc3c1b6,0x161f1f]
 for(let sign of sides)for(let lane=0;lane<3;lane++){
   let start=-span-side+(sign===1?8:91)+random()*18
   while(start<side-(sign===1?87:9)){
     const x=start,z=sign*(1.52+lane*3.048)+.255*(random()-.5)
     const speed=(12.84-1.33*lane+random()*.632)*132
     phase(52.87,100,t=>{
       const pos=x+(t-52.87)*speed*sign
       const tilt=Math.atan2(road(pos+.9)-road(pos-.9),1.8)
       return [pos,road(pos),z,1,tilt]
     })
     const style=random(),shape=x< -352?'touring':style<.34?'saloon':style<.55?'coupe':'sedan'
     const color=enamel[Math.floor(random()*enamel.length)]
     const s=.927+random()*.116
     box(color,0,0,0,s*(.94+random()*.12),s,s,sign===1?0:Math.PI,'enamel',shape)
     start+=9.12+random()**1.21*15.1
   }
 }
}
