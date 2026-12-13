import {onScreen,duration} from './timeline.js'
import {colors as C,piers,sides,road,progress,mix,span,side} from '../research/survey.js'
const {iron,coal,black,tar,timber,steel,concrete,wood,rope,cream,glass,planks,red}=C
const half=Math.PI*.5
import {floorBeam,cradle} from './floor.js'
import {bargeAt} from './span.js'
import {passengerFerry} from '../models/ferry.js'
export function marine(kit){
 const {phase,box,beam,pipe,line,ball,near,place,random,derrick,stock,hut,person,boats,steam}=kit
 // Outbound and inbound steam traffic crosses the span, clear of the piers.
 function vessel(x,z,angle,s,velocity,style='tug',start=-1,end=100){
   const cos=Math.cos(angle),sin=Math.sin(angle)
   const motion=t=>{
     const seconds=onScreen(t),d=seconds*velocity*55/duration
     return [x+d*cos,Math.sin(seconds*1.58+s)*.135,z-d*sin]
   }
   motion.vessel=true
   motion.rate=[velocity*cos*55/duration,-velocity*sin*55/duration]
   boats.push({motion,start,end,scale:s,direction:angle})
   phase(start,end,motion)
   const ferry=style==='ferry',cargo=style==='cargo'
   place(0,0,0,angle,()=>{
     if(ferry)return passengerFerry(kit,motion,start,end,cos,sin)
     const B=(c,x,y,z,w,h,d)=>box(c,x*s,y*s,z*s,w*s,h*s,d*s)
     const P=(c,x,y,z,w,h,d=w,shape='pipe')=>pipe(c,x*s,y*s,z*s,w*s,h*s,d*s,shape)
     const L=(c,x,y,z,X,Y,Z,w)=>beam(c,x*s,y*s,z*s,X*s,Y*s,Z*s,w*s)
     const hull=ferry?0x35372b:0x2a2726,paint=ferry?0xdacaaa:0xe8d5ad
     const width=cargo?8.4:10.32,w=width*.5,top=cargo?3.64:2.61
     B(hull,0,top/2-.96,0,29,top+1.92,width)
     B(timber,0,top,0,29,.24,width)
     for(let j of sides){
       P(hull,j*14.33,top*.5-.81,0,j===1?15.01:10.51,top+1.63,width,'bow')
       P(wood,j*14.28,top+.06,0,j===1?14.98:10.62,.27,width,'ring')
       B(iron,0,.24,j*w,28.85,.44,.11)
       B(tar,0,top-.57,j*(w+.065),29.25,.49,.28)
       B(black,0,top+.12,j*w,28.83,.29,.24)
       for(let k=0;k<10;k++){
         B(steel,-14.1+k*3.07,top+.61,j*w,.105,.98,.093)
         if(!ferry&&k%2)P(tar,-14.1+k*3.07,top-.81,j*(w+.15),.69,1.54,.61)
       }
       B(steel,0,top+1.04,j*w,28.77,.091,.093)
       for(let k=0;k<10;k++){
         let a=k*Math.PI/10,b=(k+1)*Math.PI/10,X=t=>j*(14.3+Math.sin(t)*(j===1?7.51:5.35))
         L(black,X(a),top+.27,w*Math.cos(a),X(b),top+.27,w*Math.cos(b),.311)
       }
     }
     const cabin=cargo?-7.4:0
     const widthHouse=ferry?8.36:cargo?6.36:6.92,len=ferry?30:cargo?9.56:18.33
     B(paint,cabin,top+1.46,0,len,2.89,widthHouse)
     B(black,cabin,top+2.96,0,len+.85,.28,widthHouse+.77)
     B(paint,cabin,top+3.17,0,len+.84,.18,widthHouse+.77)
     const panels=ferry?18:cargo?5:9
     for(let k=0;k<panels;k++)B(glass,cabin+((k+.5)/panels-.5)*len,top+1.73,0,.996,1.24,widthHouse+.064)
     if(ferry){
       B(paint,0,top+4.44,0,26.16,2.56,7.56)
       for(let k=0;k<17;k++)B(glass,(k-8)*1.466,top+4.66,0,1.042,1.26,7.62)
       B(iron,0,top+5.87,0,27.61,.32,8.46)
     }else if(cargo){
       for(let k=0;k<3;k++)B(timber,3.52+5.28*k,top+.43,0,4.4,1.08,5.99)
       B(tar,8,12,0,.17,18,.18)
       for(let k of sides){
         L(rope,8,19,0,8+11.2*k,top,0,.065)
         L(steel,8,5,0,8+k*8.55,12,0,.214)
       }
     }
     const base=ferry?top+5.98:top+3.2, wheel=cargo?-4.5:ferry?10.7:5.26
     for(let px of ferry?[wheel,-wheel]:[wheel]){
       B(paint,px,base+1.2,0,5.47,2.44,5.82)
       B(glass,px,base+1.44,0,5.58,1.07,5.92)
       B(coal,px,base+2.54,0,6.36,.31,6.64)
       for(let m=-2;m<=2;m++){
         B(paint,px+m*1.36,base+1.55,0,.13,1.46,5.98)
         B(paint,px,base+1.55,m*1.44,5.65,1.46,.13)
       }
       P(coal,px,base+5.16,0,.14,5.66)
       B(paint,px,base+6.26,0,.13,.12,3.55)
     }
     let fx=cargo?-9.55:ferry?0:-2.98,fy=base+(ferry?6.3:7.98)
     P(tar,fx,base+(fy-base)*.5,0,2.63,fy-base)
     P(ferry?0xac6744:red,fx,fy-1.87,0,2.661,1.64)
     P(coal,fx,fy,0,2.97,.32)
     steam.push({motion,start,end,x:fx*s*cos,z:-fx*s*sin,y:fy*s,s})
     if(!cargo)for(let k of sides){
       const px=ferry?17.7:12.74
       L(rope,wheel,base+7.89,0,k*px,top+.61,0,.06)
       B(coal,k*px,top+3.12,0,.17,6.22,.18)
       B(wood,k*px,top+5.43,0,.15,.17,3.8)
       if(k===1)B(red,px-.7,top+5.51,0,1.4,.7,.087)
     }
   })
 }
 vessel(-451,157,-1.54,.79,25)
 vessel(-221,-74,1.84,2.17,33,'ferry')
 vessel(-1041,65,-1.38,2.35,45,'cargo')
 vessel(-532,417,1.4,.69,21)
 vessel(-334,1705,1.78,2.17,33,'ferry')
 vessel(-625,-2355,-1.54,2.35,45,'cargo')
 function barge(motion,a,b,angle,size=1,crane=true){
   phase(a,b,motion)
   place(0,0,0,angle,()=>{
     box(tar,0,.49,0,42*size,3.66,14.02*size)
     box(timber,0,2.36,0,42*size,.31,14.11*size)
     for(let k of sides){
       box(coal,0,1.79,k*7.06*size,42*size,.48,.23)
       for(let i=0;i<13;i++){
         box(coal,(-19.8+i*3.3)*size,1.4,k*7.12*size,.43,2.16,.42)
         if(i%3===0)box(steel,(-19.8+i*3.3)*size,2.82,k*6.74*size,.52,.84,.42)
       }
     }
     if(crane)derrick(-8,2.56,1,.56,.98,.87,coal,.86)
     if(crane){
       stock(10,2.56,-4,13,11.58);stock(10,2.56,2,7,11.71)
     }else{
       // Clear the last barge of spare girders. Keep the center web
       // resting on the deck until the travelling rig takes over.
       phase(a,46.32,motion)
       for(let k of sides){
         box(iron,0,3.62,k*3.71,27.35,1.824,.421)
         for(let j of sides)box(red,0,3.62+j*.929,k*3.71,27.42,.143,.838)
         for(let a of [-12,-8,-4,0,4,8,12])box(timber,a,2.57,k*2.04,.188,.15,5.62)
       }
     }
     phase(a,b,motion)
     hut(-16,2.54,-1.8,crane?6.42:3.95,2.97,4.12,planks)
     // Leave the beam skids and rigging clear. Two small groups look in
     // toward the lift from the gunwales. The signalman faces the hook.
     const hands=[[-9.7,1,'brace'],[-8.4,1,'stand'],[-2.9,-1,'lean'],
       [-1.9,-1,'brace'],[.9,1,'signal'],[2.55,1,'stand'],
       [6.7,-1,'stand'],[9.4,-1,'lean'],[9.3,1,'brace']]
     near(480,()=>hands.forEach(([x,k,pose],i)=>{
       const angle=half*k+.27*Math.sin(i*2.1)
       person(x,2.515,k*(5.53+.23*Math.sin(2*x)),i,angle,false,false,0,pose)
     }))
   })
 }
 barge(t=>[-41+Math.sin(t)*3.12,0,-35],5.8,9.7,-2.43)
 barge(t=>[-1228+Math.cos(t)*2,0,39],.31,20.69,2.89,1.11)
 barge(t=>[-37,0,46+Math.sin(t*2)*6],23.61,30.83,-.34)
 const delivery=t=>[-mix(bargeAt(t),span/2,progress(t,46.22,46.32)),0,0]
 barge(delivery,41.55,46.534,Math.PI*.5,.95,false)
 phase(46.32,46.458,delivery)
 floorBeam(kit,0,cradle,true)
 barge(t=>[-span+bargeAt(t),0,1],41.55,46.32,-Math.PI*.5,.95,false)
}

import {ceremony,parade} from './crowd.js'
import {motorcade} from './coachwork.js'
export function opening(kit){
 ceremony(kit)
 parade(kit)
 motorcade(kit)
}
