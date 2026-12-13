import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'

const V=T.Vector3,up=new V(0,1,0)
const ball=new T.SphereGeometry(1,16,12),tube=new T.CylinderGeometry(1,1,1,12)
const materials=new Map()
export function shape(parent,geo,color,x,y,z,w=1,h=1,d=1){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.81}))
 const m=new T.Mesh(geo,materials.get(color))
 m.position.set(x,y,z);m.scale.set(w,h,d)
 m.castShadow=m.receiveShadow=true
 parent.add(m);return m
}
export function link(parent,r,color,ratio=1){
 const obj=shape(parent,ratio===1?tube:new T.CylinderGeometry(1,ratio,1,12),color,0,0,0,r,1,r)
 const delta=new V()
 return (from,to)=>{
   delta.subVectors(to,from)
   obj.scale.y=delta.length()
   obj.position.lerpVectors(from,to,.5)
   obj.quaternion.setFromUnitVectors(up,delta.normalize())
 }
}

// Feet on y=0. Work in local +Z. Both poses use the tool or line as the
// constraint so neither the hands nor their shadows lag behind a seek.
export function artisan(parent,shirt=0xbba38a){
 const man=new T.Group()
 parent.add(man)
 const leather=0x523324,boot=0x302622,wool=0x35383a,skin=0xa0603b,cap=0x393733
 const oval=(...args)=>shape(man,ball,...args)
 for(const side of [-1,1]){
   const x=side*.18,z=side*.105
   oval(boot,x,.078,z+.04,.085,.078,.165)
   oval(boot,x,.039,z+.04,.088,.039,.17)
   const knee=new V(x,.51,z+.076)
   link(man,.095,wool,.8)(new V(x,.11,z),knee)
   link(man,.108,wool,.93)(knee,new V(side*.095,.9,0))
   oval(wool,...knee,.098,.106,.101)
 }
 oval(wool,0,.86,0,.21,.17,.15)
 const body=new T.Group()
 body.position.y=.91;man.add(body)
 const blob=(...args)=>shape(body,ball,...args)
 blob(shirt,0,.253,0,.217,.34,.167)
 blob(leather,0,.225,.099,.206,.29,.095)
 blob(leather,0,.002,.126,.208,.28,.054)
 blob(boot,0,.048,0,.221,.054,.18)
 for(const s of [-1,1]){
   link(body,.019,leather)(new V(s*.117,.34,.154),new V(s*.14,.559,.012))
   link(body,.019,leather)(new V(s*.14,.559,.012),new V(s*.077,.1,-.143))
   blob(0xcd9252,s*.118,.34,.165,.013,.013,.013)
 }
 const head=new T.Group()
 body.add(head);head.position.set(0,.65,.046);head.rotation.x=.32
 const face=(...args)=>shape(head,ball,...args)
 face(skin,0,0,0,.104,.145,.114)
 face(skin,0,-.021,.107,.022,.038,.026)
 face(boot,0,-.076,.044,.098,.087,.084)
 face(boot,0,.033,-.051,.116,.125,.085)
 for(const s of [-1,1]){
   face(skin,s*.101,-.011,0,.022,.038,.025)
   face(boot,s*.047,.016,.098,.032,.011,.009)
   face(boot,s*.026,-.05,.111,.042,.017,.013).rotation.z=s*-.28
 }
 face(cap,0,.104,.004,.14,.081,.143)
 face(boot,0,.065,.066,.117,.017,.125).rotation.x=.12
 face(cap,0,.155,0,.052,.036,.053)
 const arms=[-1,1].map(s=>{
   const sleeve=link(man,.082,shirt,1.18),forearm=link(man,.052,skin,1.36)
   const cuff=link(man,.084,0xd4c2a8),wrist=link(man,.062,leather,1.13)
   const hand=oval(0x8a5933,0,0,0,.061,.073,.068)
   const thumb=oval(0xa67549,0,0,0,.029,.051,.035)
   const elbow=oval(skin,0,0,0,.073,.072,.072)
   const shoulder=oval(shirt,0,0,0,.094,.11,.107)
   return goal=>{
     const root=shoulder.position.set(s*.191,.435,0).applyQuaternion(body.quaternion).add(body.position)
     const dir=goal.clone().sub(root),distance=dir.length()
     dir.normalize()
     const pole=new V(s*.47,-1,-.34)
     pole.addScaledVector(dir,-dir.dot(pole)).normalize()
     const joint=elbow.position.lerpVectors(root,goal,.5).addScaledVector(pole,Math.sqrt(Math.max(0,.345**2-distance**2/4)))
     sleeve(root,joint)
     cuff(joint.clone().lerp(root,.28),joint.clone().lerp(root,.08))
     forearm(joint,goal)
     wrist(joint.clone().lerp(goal,.65),goal)
     hand.position.copy(goal)
     thumb.position.copy(goal);thumb.position.x-=s*.05;thumb.position.y+=.016
   }
 })
 return {man,pose(left,right,lean=.27){
   body.rotation.x=lean;head.rotation.y=(left.x+right.x)*.38
   arms[0](left);arms[1](right)
 }}
}

export function stageDeck(parent){
 const {box,bar,finish}=kit()
 for(let i=0;i<5;i++)box(0,-.054,(i-2)*.205,1.64,.108,.20,0x955e33+i*0x050504)
 for(const x of [-.67,.67]){
   box(x,-.15,0,.104,.11,1.2,0x4a3527)
   for(const z of [-.55,.55])bar([x,-.16,z],[x,2.63,0],.028,0x463631)
 }
 const deck=finish()
 deck.castShadow=deck.receiveShadow=true
 parent.add(deck)
}
