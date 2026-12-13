import * as T from '../../../engine/renderer/three.js'
import {artisan,link} from './artisan.js'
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
