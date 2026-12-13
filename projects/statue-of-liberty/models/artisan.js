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

// Tailored contours shared by the articulated figures. Elliptical sections
// taper from belt to collar. The front bib hangs separately from the belt.
function contour(rows,fold=0){
 const mesh=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),32)
 const pos=mesh.attributes.position
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),a=Math.atan2(pos.getX(i),pos.getZ(i))
   const f=1+fold*(.6*Math.sin(9*a+12*y)+.4*Math.sin(17*a-18*y))
   pos.setXYZ(i,pos.getX(i)*f,y,pos.getZ(i)*f)
 }
 mesh.computeVertexNormals()
 return mesh
}
const tunic=contour([[-.04,.15],[.055,.178],[.078,.191],[.12,.181],[.29,.209],[.406,.226],[.46,.223],[.51,.147],[.533,.083],[.54,.01]],.034)
const bib=new T.PlaneGeometry(1,1,20,24)
const workBib=bib.clone(),cloth=bib.attributes.position
for(let i=0;i<cloth.count;i++){
 const u=cloth.getX(i)*2,t=cloth.getY(i)+.5
 const x=u*(.206-.081*t*t),y=t*.665-.245
 const depth=.192-.074*u*u+.008*Math.sin(12*u+5*t)+.014*Math.cos(4*t)
 cloth.setXYZ(i,x,y,depth)
 // Leave room over the pleated shirt and belt throughout the forward lean.
 workBib.attributes.position.setXYZ(i,u*(.192-.078*t*t),y,.211-.022*u*u+.004*Math.sin(12*u+5*t))
}
bib.computeVertexNormals()
workBib.computeVertexNormals()
const crown=contour([[.052,.098],[.074,.107],[.086,.125],[.113,.127],[.132,.11],[.145,.049],[.148,.001]],.024)
const band=contour([[.049,.101],[.057,.106],[.078,.109],[.085,.107]])
const chin=contour([[-.176,.012],[-.156,.048],[-.127,.069],[-.079,.085],[-.054,.082]],.058)
const collar=contour([[.496,.111],[.526,.099],[.568,.087],[.578,.085]])
// Feet on y=0. Work in local +Z. Both poses use the tool or line as the
// constraint so neither the hands nor their shadows lag behind a seek.
export function artisan(parent,shirt=0xbba38a,tools=false,seated=false){
 const man=new T.Group()
 parent.add(man)
 const leather=0x523324,boot=0x302622,wool=0x35383a,skin=0xa0603b,cap=0x393733
 const oval=(...args)=>shape(man,ball,...args)
 for(const side of [-1,1]){
   const x=side*.18,z=seated?.21:side*.105,lift=seated?.22:0
   oval(boot,x,lift+.078,z+.04,.085,.078,.165)
   oval(boot,x,lift+.039,z+.04,.088,.039,.17)
   const knee=seated?new V(x,.77,.38):new V(x,.51,z+.076)
   link(man,.095,wool,.8)(new V(x,lift+.11,z),knee)
   link(man,.108,wool,.93)(knee,new V(side*.095,.9,0))
   oval(wool,...knee,.098,.106,.101)
 }
 oval(wool,0,.86,0,.21,.17,.15)
 const body=new T.Group()
 body.position.y=.91;man.add(body)
 const blob=(...args)=>shape(body,ball,...args)
 shape(body,tunic,shirt,0,0,0,1,1,.76)
 blob(skin,0,.54,.017,.071,.109,.069)
 shape(body,collar,0xd0b998,0,0,0,1,1,.89)
 const bench=shirt===0xe3d2ad&&tools
 if(!seated)shape(body,bench?workBib:bib,leather,0,0,0).name='Apron'
 else blob(leather,0,.251,.097,.189,.224,.092)
 blob(boot,0,.048,0,.221,.054,.18)
 for(const s of [-1,1]){
   if(bench){
     // Carry the strap from the bib stud over the rounded sleeve cap.
     const path=[[.09,.407,.2],[.127,.463,.172],[.14,.495,.122],
       [.14,.523,.073],[.14,.543,.038],[.14,.548,0],[.14,.543,-.038],
       [.14,.523,-.073],[.14,.495,-.122],[.127,.46,-.172],[.09,.095,-.174]]
     const points=path.map(([x,y,z])=>new V(s*x,y,z))
     for(let j=1;j<points.length;j++)link(body,.012,leather)(points[j-1],points[j])
     blob(0xcd9252,s*.09,.407,.21,.013,.013,.013)
     continue
   }
   link(body,.019,leather)(new V(s*.096,.41,.165),new V(s*.14,.559,.012))
   link(body,.019,leather)(new V(s*.14,.559,.012),new V(s*.077,.1,-.143))
   blob(0xcd9252,s*.096,.407,.172,.013,.013,.013)
 }
 const head=new T.Group()
 body.add(head);head.position.set(0,.65,.046);head.rotation.x=.22;head.scale.set(.89,.91,.92)
 const face=(...args)=>shape(head,ball,...args)
 face(skin,0,0,0,.104,.145,.114)
 face(skin,0,-.021,.107,.022,.038,.026)
 face(skin,0,-.074,.043,.087,.069,.068)
 face(0x71402b,0,-.077,.107,.034,.006,.006)
 shape(head,chin,0x493328,0,0,.043,1,shirt===0xe3d2ad?1:.82,.91)
 face(0x452a20,0,-.071,.109,.036,.007,.006)
 face(boot,0,.033,-.051,.116,.125,.085)
 for(const s of [-1,1]){
   face(skin,s*.101,-.011,0,.022,.038,.025)
   face(boot,s*.047,.022,.098,.032,.007,.009).rotation.z=s*.15
   face(0x432b23,s*.045,.003,.102,.018,.004,.006)
   face(0x412c22,s*.089,-.037,.019,.015,.069,.031)
   face(boot,s*.026,-.05,.111,.042,.017,.013).rotation.z=s*-.28
 }
 shape(head,crown,cap,0,0,.002,1,1,1.09).rotation.z=-.067
 shape(head,band,0x282728,0,0,-.004,1,1,1.12)
 face(boot,0,.055,.083,.099,.009,.089).rotation.x=.18
 face(cap,0,.147,0,.014,.007,.014)
 if(shirt===0xe3d2ad){
   for(const s of [-1,1]){
     face(0x7a4a32,s*.059,-.024,.084,.029,.027,.019)
     face(0x39251c,s*.029,-.058,.112,.049,.016,.018).rotation.z=-.25*s
     for(let j=0;j<7;j++){
       const x=s*(.006+j*.01)
       face(j%2?0x503425:0x37241e,x,-.118+.004*j,.115-.004*j,.012,.047,.009).rotation.z=s*.19
     }
   }
 }
 const arms=[-1,1].map(s=>{
   const sleeve=link(man,.073,shirt,1.19),forearm=link(man,.043,skin,1.53)
   const cuff=link(man,.084,0xd4c2a8),wrist=link(man,.047,skin,1.14)
   const hand=new T.Group();man.add(hand)
   hand.name=s>0?'Right hand':'Left hand'
   // Curl each finger around the local Z axis of the handle.
   shape(hand,ball,skin,s*.032,.008,0,.03,.041,.05)
   for(let i=0;i<4;i++){
     const z=(i-1.5)*.021
     const curve=new T.CatmullRomCurve3([
       new V(.034*s,.018,z),new V(.012*s,.033,z),
       new V(-.022*s,.026,z),new V(-.03*s,-.004,z),new V(-.015*s,-.028+i*.0015,z+.002)
     ])
     shape(hand,new T.TubeGeometry(curve,10,.012-i*.00065,7,false),0xb27750,0,0,0)
   }
   shape(hand,ball,skin,.016*s,-.031,.019,.043,.017,.018).rotation.y=s*.51
   const elbow=oval(skin,0,0,0,.073,.072,.072)
   const shoulder=oval(shirt,0,0,0,.094,.11,.107)
   return (position,angle)=>{
     hand.position.copy(position)
     hand.rotation.x=angle
     const goal=new V(.039*s,.002,-.036).applyQuaternion(hand.quaternion).add(position)
     const root=shoulder.position.set(s*.191,.435,0).applyQuaternion(body.quaternion).add(body.position)
     const dir=goal.clone().sub(root),distance=dir.length()
     dir.normalize()
     const pole=new V(s*.47,-1,-.34)
     pole.addScaledVector(dir,-dir.dot(pole)).normalize()
     const joint=elbow.position.lerpVectors(root,goal,.5).addScaledVector(pole,Math.sqrt(Math.max(0,.345**2-distance**2/4)))
     sleeve(root,joint)
     cuff(joint.clone().lerp(root,.28),joint.clone().lerp(root,.08))
     forearm(joint,goal)
     wrist(joint.clone().lerp(goal,.63),joint.clone().lerp(goal,.91))
   }
 })
 return {man,pose(left,right,lean=.27,leftAngle=0,rightAngle=0){
   body.rotation.x=lean;head.rotation.y=(left.x+right.x)*.38
   if(shirt===0xe3d2ad){
     head.rotation.y=-.28+.21*(right.y-1)
     head.rotation.x=.29-.23*(right.y-1)
   }
   arms[0](left,tools?leftAngle:0);arms[1](right,tools?rightAngle:0)
 }}
}

export function stageDeck(parent,clearGrip=false){
 const {box,bar,finish}=kit()
 for(let i=0;i<5;i++)box(0,-.054,(i-2)*.205,1.64,.108,.20,0x955e33+i*0x050504)
 for(const x of [-.67,.67]){
   box(x,-.15,0,.104,.11,1.2,0x4a3527)
   for(const z of [-.55,.55]){
     const start=[x,-.16,z],eye=[x,2.63,0]
     if(clearGrip&&x<0){
       const end=[x,2.08,z]
       bar(start,end,.028,0x463631)
       bar(end,eye,.028,0x463631)
     }else bar(start,eye,.028,0x463631)
   }
   if(clearGrip&&x<0)box(x,2.08,0,.052,.055,1.16,0x4a3527)
 }
 const deck=finish()
 deck.castShadow=deck.receiveShadow=true
 parent.add(deck)
 return deck
}
