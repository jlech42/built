import * as T from '../../../engine/renderer/three.js'
import {artisan,link,shape} from './artisan.js'
import {plinth} from './site.js'
import {stoneSeat,ramp} from '../construction/sequence.js'

export function masonry(scene){
 const group=new T.Group()
 group.position.y=plinth
 scene.add(group)
 const {man,pose}=artisan(group,0xd7c4ab)
 man.position.set(-.39,0,4.08)
 man.rotation.y=.65
 const straps=[-.44,.44].map(x=>{
   const sling=link(group,.022,0x4a3426)
   return (drop,release)=>sling(new T.Vector3(.6875+x,drop+release*.64,5.5),new T.Vector3(.6875,drop+.6+release*.64,5.5))
 })
 const coins=new T.InstancedMesh(new T.CylinderGeometry(.033,.033,.006,14),new T.MeshStandardMaterial({
   color:0xe6e0d1,metalness:.73,roughness:.29
 }),8)
 group.add(coins)
 const o=new T.Object3D()
 const left=new T.Vector3(-.2,1.07,.39),right=new T.Vector3()
 return (s,drop)=>{
   group.visible=s.i===10
   if(!group.visible)return
   const dt=(s.u-stoneSeat)*7+1.68
   const throwArc=Math.exp(-((dt+.33)**2)/.078)
   right.set(.18,1.02+.29*throwArc,.37+.29*throwArc)
   pose(left,right,.23+.12*throwArc)
   const start=new T.Vector3(.18,1.31,.66).applyQuaternion(man.quaternion).add(man.position)
   for(let j=0;j<coins.count;j++){
     const t=ramp(dt+.33-.019*j,0,.61)
     o.position.lerpVectors(start,new T.Vector3(.31+j*.11,-.568,5.55+.23*Math.sin(j*7)),t)
     o.position.y+=2.1*t*(1-t)
     o.rotation.x=t*Math.PI*4
     o.updateMatrix();coins.setMatrixAt(j,o.matrix)
   }
   coins.frustumCulled=false
   coins.instanceMatrix.needsUpdate=true
   coins.visible=dt>=-.33&&drop>0
   for(const draw of straps)draw(drop,ramp(s.u,stoneSeat,1))
 }
}

// An illustrative bolted connection. Work about the lower outside head
// of the gusset on the near leg, three metres above the apron.
export function fastening(scene){
 const group=new T.Group()
 scene.add(group)
 group.position.y=plinth
 const iron=0x483e35,oak=0x885b36,V=T.Vector3
 for(let i=0;i<4;i++)shape(group,new T.BoxGeometry(1.82,.082,.231),oak,1.91,.95,2.3+i*.244)
 for(const x of [1.31,2.51]){
   link(group,.045,iron)(new V(x,.88,2.03),new V(x,.88,3.22))
   link(group,.048,iron)(new V(2.05,.12,2.05),new V(x,.88,3.12))
 }
 link(group,.07,iron)(new V(1.21,.88,2.03),new V(2.6,.88,2.03))
 const {man,pose}=artisan(group,0xc1b295)
 man.rotation.y=Math.PI
 man.name='Leg fitter'
 man.position.set(1.95,.991,2.76)
 const tool=new T.Group()
 group.add(tool)
 tool.position.set(2.05-3*.037+.16,2.88,2.05-3*.037-.12+.328)
 shape(tool,new T.CylinderGeometry(.061,.061,.066,8),0x38322e,0,0,0).rotation.x=Math.PI/2
 shape(tool,new T.BoxGeometry(.038,.42,.032),0xa49372,0,-.21,0)
 const point=new V(0,-.33,0),brace=new V(.216,1.71,.55)
 return s=>{
   group.visible=s.i===11&&s.u>=.63
   if(!group.visible)return
   tool.rotation.z=.83-.98*ramp(s.u,.65,.82)
   const hand=point.clone().applyQuaternion(tool.quaternion).add(tool.position).sub(man.position)
   pose(new V(-hand.x,hand.y,-hand.z),brace,.16)
 }
}
