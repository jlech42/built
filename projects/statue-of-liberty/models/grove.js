import * as T from '../../../engine/renderer/three.js'

// Small branching fans of leaves on crossing planes keep the crown porous.
export function grove(island=false){
 let seed=1397
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')
 for(let i=0;i<1850;i++){
   const a=rand()*6.283,r=Math.sqrt(rand())*(96+16*Math.sin(7*a))
   const y=128+r*Math.cos(a)
   ctx.fillStyle='hsl('+(61+rand()*31)+',28%,'+(48-y*.088+rand()*18)+'%)'
   ctx.beginPath()
   ctx.ellipse(128+r*Math.sin(a),y,1+rand()*3,2+rand()*4,rand()*Math.PI,0,6.284)
   ctx.fill()
 }
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace
 const count=island?60:33
 const leaves=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.49}),count*64)
 const branches=new T.InstancedMesh(new T.CylinderGeometry(.42,1,1,6),new T.MeshLambertMaterial({color:0x432f21}),count*9)
 const o=new T.Object3D(),up=new T.Vector3(0,1,0)
 for(let i=0;i<count;i++){
   const a=island?(.37+5.4*rand()):(1.01+i*.13),r=island?56+rand()*4:18+rand()*27
   const x=Math.sin(a)*r,z=Math.cos(a)*r,h=island?1.9+rand()*2.4:8+rand()*10
   for(let j=0;j<9;j++){
     const v=new T.Vector3(j?Math.cos(j*2.4)*.24*h:0,j?h*.38:h*.78,j?Math.sin(j*2.4)*.24*h:0)
     const d=h*(j?.009:.024)
     o.position.set(x,j?h*.32:0,z).addScaledVector(v,.5)
     o.scale.set(d,v.length(),d);o.quaternion.setFromUnitVectors(up,v.normalize())
     o.updateMatrix();branches.setMatrixAt(i*9+j,o.matrix)
   }
   for(let j=0;j<64;j++){
     const theta=rand()*6.283,b=rand()*2-1,l=h*.31*Math.sqrt(1-b*b)*Math.sqrt(rand())
     o.position.set(x+l*Math.cos(theta),h*(.74+.31*b),z+l*Math.sin(theta))
     o.rotation.set(rand()*2-1,rand()*Math.PI,rand()*Math.PI)
     o.scale.setScalar(h*(.22+rand()*.26))
     o.updateMatrix();leaves.setMatrixAt(i*64+j,o.matrix)
     leaves.setColorAt(i*64+j,new T.Color().setScalar(.46+b*.21+rand()*.25))
   }
 }
 leaves.castShadow=leaves.receiveShadow=true
 const group=new T.Group()
 group.add(leaves,branches)
 return group
}
