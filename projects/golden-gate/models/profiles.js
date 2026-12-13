// The CPU fallback retains close silhouettes and period costumes. Project a
// mesh once per actor and shade its triangles with the same sun as the boxes.
import {garage} from '../construction/coachwork.js'
import {wardrobe} from '../construction/figures.js'
import {gait} from '../construction/crowd.js'
import {onScreen} from '../construction/timeline.js'
import * as T from '../../../engine/renderer/three.js'

const display=x=>Math.round(255*Math.pow(Math.max(0,Math.min(1,x)),1/2.2))
export function profiles(project,triangle,tone){
 const shapes={...garage(),...wardrobe(),button:new T.SphereGeometry(.5,24,12),torn:new T.CylinderGeometry(.48,.5,1,13),ring:new T.CylinderGeometry(.5,.5,1,20),lamp:new T.SphereGeometry(.5,10,7)}
 const cache=new Map()
 const points=[]
 function mesh(name){
   if(cache.has(name))return cache.get(name)
   const g=shapes[name],attrib=g.attributes,positions=attrib.position.array
   const colors=attrib.textile||attrib.fabric
   const count=attrib.position.count
   while(points.length<count)points.push({X:0,Y:0,r:0})
   const index=g.index?.array||Uint16Array.from({length:count},(_,i)=>i)
   const paint=new Uint32Array(count),mix=new Float32Array(count)
   if(colors)for(let i=0;i<count;i++){
     paint[i]=(display(colors.getX(i))<<16)|(display(colors.getY(i))<<8)|display(colors.getZ(i))
     mix[i]=Math.max(0,colors.getW(i))
   }else{paint.fill(0xffffff);mix.fill(1)}
   if(!attrib.normal)g.computeVertexNormals()
   const data={positions,paint,mix,index,norm:attrib.normal.array,joint:attrib.joint?.array}
   cache.set(name,data)
   return data
 }
 return function draw(p,m,light,fog,t){
   const {positions,paint,mix,index,norm,joint}=mesh(p.shape)
   const width=Math.hypot(m[0],m[1],m[2])
   const seconds=onScreen(t)-onScreen(52.84)
   const stride=seconds*(gait.pace+gait.variation*Math.sin(gait.frequency*width))/1.22+width*57
   const swing=Math.sin(stride*Math.PI*2)
   for(let i=0,j=0;i<positions.length;i+=3,j++){
     let x=positions[i],y=positions[i+1],z=positions[i+2]
     if(joint&&seconds>=0&&joint[2*j]===1&&y<.91){
       const f=swing*joint[2*j+1]*(1-y/.91)
       x+=.24*f;y+=.054*Math.abs(f)
     }
     project(points[j],m[12]+x*m[0]+y*m[4]+z*m[8],m[13]+x*m[1]+y*m[5]+z*m[9],m[14]+x*m[2]+y*m[6]+z*m[10])
   }
   const local=i=>(m[i]*light[0]+m[i+1]*light[1]+m[i+2]*light[2])/Math.max(.00001,Math.hypot(m[i],m[i+1],m[i+2]))
   const dx=local(0),dy=local(4),dz=local(8)
   for(let j=0;j<index.length;j+=3){
     const i=index[j],a=points[i],b=points[index[j+1]],c=points[index[j+2]]
     if(a.r&&b.r&&c.r&&(b.X-a.X)*(c.Y-a.Y)>=(c.X-a.X)*(b.Y-a.Y))continue
     const diffuse=dx*norm[i*3]+dy*norm[i*3+1]+dz*norm[i*3+2]
     let color=paint[i],w=mix[i]
     if(w){
       const channel=shift=>((color>>shift)&255)*(1-w+w*((p.c>>shift)&255)/255)
       color=(channel(16)<<16)|(channel(8)<<8)|channel(0)
     }
     triangle(a,b,c,tone(color,.72+.52*Math.max(0,diffuse)+.065*norm[i*3+1],fog))
   }
 }
}
