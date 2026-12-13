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
 const mid=-span*.5
 function guest(dx,z,sidewalk){
   const x=mid+dx,angle=Math.atan2(z-13,-dx)+.36*(random()-.5)
   const q=random(),style=q<.14?'felt':q<.27?'cloche':q<.39?'hair':q<.58?'overcoat':'hatband'
   const h=(q<.27?.866:.916)+random()*.124
   const width=h*(.935+.176*random())
   const hue=outerwear[Math.floor(random()*outerwear.length)]
   box(hue,x,road(x)+(sidewalk?.368:.001),z,width,h,width,angle,'visitor','guest-'+style)
   shade(box,x,road(x)+(sidewalk?.368:.001),z,width,angle)
 }
 phase(51.84,52.84)
 for(let row=0;row<11;row++){
   const radius=5.57+.836*row
   const sweep=Math.acos((13-8.62)/radius)
   const count=Math.floor(2*radius*sweep/.807)
   for(let i=0;i<count;i++){
     if(random()<.12)continue
     const r=radius+.154*(random()-.5)
     const a=sweep*((i+.375+.25*random())*2/count-1)
     guest(r*Math.sin(a),13-r*Math.cos(a),false)
   }
 }
 for(let k of sides)for(let lane of [10.414,11.326,12.156]){
   for(let i=0;i<9;i++)if(random()>.12)guest(k*(5.036+i*.857+.16*random()),lane+.173*(random()-.5),true)
 }
}

export function parade({phase,box}){
 let seed=19370527
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function walker(x,z,direction,girth,height,hue,form,bearing,sidewalk,stays){
   const base=road(x)
   const velocity=direction*walkingPace(girth)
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
     if(lane<2&&x>88&&x<111)continue
     walker(x,z,direction,girth,height,hue,form,bearing,sidewalk,stays)
   }
 }
 // Two children approach the newsreel camera in the last seconds of the
 // archival clip. The gesture and the companions behind them are imagined.
 walker(95.83,.568,1,.786,.75,0x344656,'greeting',.025)
 walker(95.65,-.58,1,.781,.743,0x864332,'ribbon',-.036)
 walker(92.165,1.655,1,.936,.931,0x394945,'felt',.097)
 walker(92.36,-1.614,1,.956,.991,0x403b33,'hatband',-.11)
}
