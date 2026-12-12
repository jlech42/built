// Pedestrian Day, May 27. The same parametric pieces are shared by thousands
// of people. Height, bearing, coat, gait phase and pace vary independently.
import {span,side,sides,road,mix} from '../research/survey.js'
import {bypassOffset} from './span.js'

export function parade({phase,box,random}){
 const street=[.56,1.53,2.54,3.55,4.55,5.55,6.52,7.51,8.48,10.39,11.31,12.208]
 const outerwear=[0x252526,0x483e36,0x6d5241,0x363539,0x8d764e,0x232a39,0x243337,0x3a312b,0x5d5951,0x362431,0x566265,0x303136,0x332f25,0x8f4b40,0x937256,0xb7a586,0x354750,0x2d3c4a]
 for(let k of sides)for(let lane=0;lane<street.length;lane++){
   const flow=k*((lane+2)%5<2?-1:1)
   const pace=1.041+random()*.245
   let x=-span-side+9+13*random()
   while(x<side-9){
     const middle=lane<3
     const interval=x> -171&&x<221?(middle?2.04:1.316)+random()*(middle?5.035:2.64):4.55+random()*10.27
     x+=interval
     if(x>=side-8)break
     const direction=flow
     const ripple=.40*Math.sin(x*.34+lane*.826)+.18*Math.sin(x*.683+lane*.938)
     const shift=lane===0?.23:lane===8?-.26:0
     const pos=x,z=k*(street[lane]+(lane<9?ripple*(lane===0||lane===8?.58:1)+shift:0)+.572*(random()-.5))
     const narrow=lane>=9,base=road(pos)
     const w=direction*(pace+random()*.161),distance=t=>(t-52.84)*153*w
     const moving=t=>{
       const dx=distance(t)
       return [dx,road(pos+dx)-base,narrow?k*bypassOffset(pos+dx):0]
     }
     phase(52.84,narrow&&random()<.206?52.91+1:52.87,moving)
     const style=random()
     const child=random()<.093
     const height=child?.65+.19*random():(style<.42?.852:.91)+random()*.149
     const girth=height*(.921+random()*.21)
     const hue=outerwear[Math.floor(random()*outerwear.length)]
     const bearing=(direction<0?Math.PI:0)+.568*(random()-.5)
     const form=pos< -119||pos>210?'distant':style<.24?'skirt':style<.425?'coat':style<.683?'fedora':style<.793?'longcoat':'suit'
     box(hue,pos,base+(narrow?.368:.008),z,girth,height,girth,bearing,'visitor',form)
   }
 }
}
