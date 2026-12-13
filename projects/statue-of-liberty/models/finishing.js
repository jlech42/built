import * as T from '../../../engine/renderer/three.js'
import {kit,plinth} from './site.js'
import {artisan,shape} from './artisan.js'

// The report specifies ropes and work on both sides of the skin.
// The seats, overhead support and rubbing blocks are illustrative.
export function finishers(scene){
 const seats=new T.Group()
 seats.name='Rope seats'
 seats.position.y=plinth
 scene.add(seats)
 const strokes=[[-1.18,14.66,4.84],[.92,16.66,4.65]].map(([x,y,z],i)=>{
   const {box,bar,finish}=kit(),line=0x604127
   const seat=new T.Group()
   seats.add(seat)
   seat.position.set(x,y,z);seat.rotation.y=Math.PI
   box(0,.64,.04,.82,.1,.45,0x925735)
   for(const s of [-1,1]){
     for(const t of [-1,1])bar([s*.37,.58,.04+t*.19],[s*.32,1.86,.04],.026,line)
     bar([s*.32,1.86,.04],[0,2.36,.04],.028,line)
     box(s*.37,.61,.04,.049,.16,.51,0x483327)
   }
   bar([0,2.36,.04],[0,29-y,.04],.034,line)
   bar([0,29-y,-.15],[0,29-y,z+1],.12,0x483327)
   const rig=finish()
   rig.castShadow=rig.receiveShadow=true
   seat.add(rig)
   const {pose}=artisan(seat,i?0x788593:0xe6d7ba,true,true)
   const block=shape(seat,new T.BoxGeometry(),0x714331,-.18,1.34,.64,.15,.22,.18)
   const grip=new T.Vector3(-.18,1.34,.53),hold=new T.Vector3(.32,1.56,.04)
   return time=>{
     grip.y=block.position.y=1.34+.085*Math.sin(time*6+i*2.3)
     pose(grip,hold,.21,0,-Math.PI/2)
   }
 })
 return (visible,time)=>{
   seats.visible=visible
   if(visible)for(const move of strokes)move(time)
 }
}
