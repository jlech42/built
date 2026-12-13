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
 const strokes=[[-1.18,14.66,4.84],[.92,16.66,4.73]].map(([x,y,z],i)=>{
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
   const side=i?1:-1
   const block=shape(seat,new T.BoxGeometry(),0x714331,side*.18,1.34,.64,.15,.22,.18)
   const grip=new T.Vector3(side*.18,1.34,.53),hold=new T.Vector3(-side*.32,i?1.78:1.56,.04)
   return time=>{
     grip.y=block.position.y=1.34+.085*Math.sin(time*6+i*2.3)
     if(i)pose(hold,grip,.13,-Math.PI/2,0)
     else pose(grip,hold,.23,0,-Math.PI/2)
   }
 })
 return (visible,time)=>{
   seats.visible=visible
   if(visible)for(const move of strokes)move(time)
 }
}

// Match the exterior rubbing block at (-1,16) on the opposite face.
// The support and hammer are illustrative. No extra copy of the shell.
export function insideFinish(scene){
 const group=new T.Group(),V=T.Vector3
 group.position.y=plinth
 group.name='Inside finishing'
 scene.add(group)
 const {box,bar,finish}=kit()
 for(let k=0;k<4;k++)box(-.46,15.073,2.73+.232*k,1.39,.087,.226,0x865231)
 for(const x of [-1.03,.11]){
   bar([x,14.95,2.55],[x,14.95,3.62],.102,0x42352b)
   bar([x,14.95,2.65],[x,15,1.02],.082,0x44332b)
 }
 bar([-.28,15.1,3.63],[-.28,18,3.22],.032,0x53473c)
 group.add(finish())
 const {pose,man}=artisan(group,0x8a8177,true)
 man.name='Inside fitter'
 man.position.set(-.6,15.1165,3.09)
 const tool=new T.Group()
 tool.name='Finishing hammer'
 group.add(tool)
 const base=new V(-1,15.96,3.6),end=new V(-1,16,3.980)
 const stem=shape(tool,new T.CylinderGeometry(.019,.022,.46,12),0x985428,0,0,0)
 stem.position.lerpVectors(base,end,.44)
 stem.quaternion.setFromUnitVectors(new V(0,1,0),end.clone().sub(base).normalize())
 const head=shape(tool,new T.CylinderGeometry(.046,.042,.201,16),0x4a433c,...end)
 head.rotation.x=Math.PI/2
 shape(tool,new T.SphereGeometry(1,14,10),0x988672,-1,16,4.0809,.046,.019,.021)
 const hand=new V(),hold=new V(.32,1.26,.359)
 return (visible,time)=>{
   group.visible=visible
   if(!visible)return
   const recoil=.17*Math.sin(Math.PI*(time-126)*2)**2
   tool.position.z=-recoil
   pose(hand.copy(base).add(tool.position).sub(man.position),hold,.34,-.102,-1.41)
 }
}
