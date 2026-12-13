// Pedestrian Day, May 27. The newsreel shows a thinning stream at the
// crown of the roadway and denser groups near the curbs. Paths and clothing
// are representative. The sidewalks stay open when the cars arrive.
import {span,side,sides,road} from '../research/survey.js'
import {bypassOffset} from './span.js'
import {onScreen} from './timeline.js'
import {outfits} from './visitors.js'

const street=[.61,1.71,2.814,3.84,4.842,5.78,6.68,7.57,8.48,10.42,11.314,12.2]
const outerwear=[0x29262a,0x413933,0x695140,0x363539,0x987952,0x253045,0x273738,0x3a312b,0x5d5951,0x442f36,0x566265,0x303136,0x332f25,0x894639,0x987555,0xb9ac92,0x344951,0x233449]
const duringWalk=(onScreen(52.87)-onScreen(52.84))/.03
const duringDrive=(onScreen(52.91)-onScreen(52.87))/.04
export const walkingSeconds=t=>Math.min(.03,t-52.84)*duringWalk+Math.max(0,t-52.87)*duringDrive
// Shared with the vertex animation so a shoe moves back at road speed.
export const gait={pace:1.29,variation:.13,frequency:82}
export const walkingPace=width=>width*(gait.pace+gait.variation*Math.sin(gait.frequency*width))

function shade(box,x,y,z,width,angle){
 const {m}=box(0,x,y+.011,z,width*1.69,1,width*.956,angle,'contact','footprint')
 const grade=(road(x+.5)-road(x-.5))
 m[1]=grade*m[0];m[9]=grade*m[8]
}

// Hundreds attended the last rivet ceremony at midspan. The layout is
// illustrative. Keep the roadway guests inside the curbs and leave clear
// space on the west walk for the ironworkers and the ceremonial tool.
export function ceremony({phase,box}){
 let seed=19370427
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mid=-span*.5,places=[]
 function guest(dx,z,sidewalk){
   if(Math.hypot(dx,13-z)<4.7||places.some(([u,v])=>(dx-u)**2+(z-v)**2<.71**2))return
   places.push([dx,z])
   const x=mid+dx,angle=Math.atan2(z-13,-dx)+(random()-.5)*(random()<.22?1.83:.62)
   const q=random(),style=q<.14?'felt':q<.27?'cloche':q<.36?'hair':q<.55?'overcoat':q<.65?'cap':q<.73?'waves':'hatband'
   const h=(q<.27?.823:.874)+random()*.193
   const width=h*(.935+.176*random())
   const hue=outerwear[Math.floor(random()*outerwear.length)]
   box(hue,x,road(x)+(sidewalk?.368:.001),z,width,h,width,angle,'visitor','guest-'+style)
   shade(box,x,road(x)+(sidewalk?.368:.001),z,width,angle)
 }
 phase(51.84,52.84)
 // Overlapping knots along the railing, thinning towards the road.
 // Leave a wedge through the foreground to the press and ironworkers.
 const groups=[[-11,6,3,2],[-7,5,3,4],[-2,6,4,3],[3,6,3.2,3],
   [9,6.8,3.3,2],[13,4.8,2,2],[-5,.7,3,2],[1,1.6,3,2.7],
   [-12,1.7,2,2],[5,-1,2,2],[16,2,2,1.6],[-2,-3,1.6,1.2]]
 for(const [u,v,w,d] of groups){
   for(let i=0;i<w*d*15;i++){
     const x=u+w*(2*random()-1),z=v+d*(2*random()-1)
     if(z>8.72||Math.abs(x+z-13)<.84+random()*.85)continue
     if(((x-u)/w)**2+((z-v)/d)**2>random()+.58)continue
     guest(x,z,false)
   }
 }
 for(const k of sides)for(let i=0;i<180;i++){
   const dx=4.92+random()*10.7
   if(Math.abs(dx-(k>0?9:11))<.69||dx>13&&random()<.75)continue
   guest(k*dx,10.24+random()*2.02,true)
 }
}

export function parade({phase,box}){
 let seed=19370527
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const paths=[]
 const period=walkingSeconds(52.87)
 function walker(x,z,direction,girth,height,hue,form,bearing,sidewalk,stays){
   const base=road(x)
   const velocity=direction*walkingPace(girth)
   if(!sidewalk&&x>40&&x<145)paths.push([x,z,velocity])
   phase(52.84,stays?100:52.87,t=>{
     const dx=walkingSeconds(t)*velocity
     return [dx,road(x+dx)-base,sidewalk?Math.sign(z)*bypassOffset(x+dx):0]
   })
   box(hue,x,base+(sidewalk?.368:.001),z,girth,height,girth,bearing,'visitor',form)
   if(x>=58&&x<=126)shade(box,x,base+(sidewalk?.368:.001),z,girth,bearing)
 }
 for(let k of sides)for(let lane=0;lane<street.length;lane++){
   const direction=k*([1,4,7,9,11].includes(lane)?-1:1)
   const sidewalk=lane>=9
   const pathTime=walkingSeconds(sidewalk?52.91:52.87)
   let x=-span-side+17+13*random(),ahead=x
   while(x<side-19){
     const crowded=x> -155&&x<210
     const interval=!crowded?4.14+random()*10.21:lane<2?4.38+random()*9.317:lane<4?1.77+random()*4.08:1.25+random()*2.46
     const style=random(),child=random()<.084,woman=style<.42&&!child
     const height=child?.647+.158*random():(woman?.844:.9)+random()*.146
     const girth=height*(.919+random()*.194)
     const distance=pathTime*direction*walkingPace(girth)
     // Preserve space through the very last frame, including faster walkers
     // approaching the person in front and slower children on the sidewalk.
     x=Math.max(x+interval,ahead+1.05-distance)
     ahead=x+distance
     if(x>=side-18)break
     const sway=.074*Math.sin(x*.277+lane*.285)
     const z=k*(street[lane]+sway+.128*(random()-.5))
     const hue=outerwear[Math.floor(random()*outerwear.length)]
     const bearing=(direction<0?Math.PI:0)+.22*(random()-.5)
     let form='distant'
     if(x>=64&&x<=127){
       const index=child?7:woman?Math.floor(style/.14):3+Math.floor((style-.42)/.145)
       form=outfits[index]
     }else if(x>=-52&&x<=161){
       form=style<.24?'skirt':style<.42?'coat':style<.68?'fedora':style<.79?'longcoat':'suit'
     }
     const stays=sidewalk&&random()<.249&&x+distance<side-4&&x+distance> -span-side+4
     if(!sidewalk&&x>62&&Math.min(x,x+distance)<111)continue
     walker(x,z,direction,girth,height,hue,form,bearing,sidewalk,stays)
   }
 }
 // F-249 and F-255. Children slightly ahead of a group on the busy
 // side, a pale strip of roadway, then smaller oncoming groups.
 walker(95.51,1.45,1,.786,.75,0x344656,'greeting',.13)
 walker(96.14,.48,1,.781,.743,0x864332,'ribbon',-.125)
 walker(93.22,2.14,1,.936,.931,0x735b47,'felt',.19)
 walker(92.47,.95,1,.956,.991,0x333941,'hatband',-.19)
 walker(94.42,-.26,1,.922,.876,0x565858,'cloche',-.26)

 // Check the closest approach over the whole shot, including pairs
 // walking in opposite directions. No avoidance state survives a seek.
 function clear(x,z,speed){
   for(const [a,b,v] of paths){
     if(Math.abs(b-z)>.7)continue
     const dv=speed-v
     const t=dv?Math.min(period,Math.max(0,(a-x)/dv)):0
     if((x-a+t*dv)**2+(z-b)**2<.69**2)return false
   }
   return true
 }
 const target=paths.length+215
 for(let i=0;i<530&&paths.length<target;i++){
   const dense=random()<.63
   const start=65+random()*36
   const drift=start<91?.93+.78*Math.sin(start*.53):0
   const center=dense?2.56-drift+random()*(5.52+drift):-7.91+random()*(5.43+drift)
   const dir=random()<(dense?.91:.61)?1:-1
   const count=2+Math.floor(random()*4)
   for(let k=0;k<count;k++){
     const x=start-1.13*Math.floor(k/2)+random()*.84
     const z=center+(k%2?.47:-.47)+random()*.42-.21
     if(Math.abs(z)>8.71||x>96&&Math.abs(z)<3.3||x>98&&Math.abs(z)<5.1)continue
     const style=Math.floor(random()*7),child=random()<.075
     const height=child?.62+.16*random():(style<3?.825:.87)+.196*random()
     const width=height*(.911+random()*.167)
     if(!clear(x,z,dir*walkingPace(width)))continue
     const hue=outerwear[Math.floor(random()*outerwear.length)]
     const bearing=(dir<0?Math.PI:0)+(k%2?1:-1)*(.055+.234*random())
     walker(x,z,dir,width,height,hue,outfits[child?7:style],bearing)
   }
 }
}
