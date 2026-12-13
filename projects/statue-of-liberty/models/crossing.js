import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'
import {weather} from './finish.js'

const hemp=0x493329,oak=0x95603a,tar=0x232328,paint=0xefdbb7
const beam=x=>5*Math.sqrt(Math.max(0,1-(x/25)**2))
const sheer=x=>3+.62*(x/25)**4

// Port and starboard strakes share the waterline. Stern is +X.
function hull(){
 const p=[],color=[],indices=[]
 const courses=[[-2,.62,0x612e20],[.32,.94,tar],[2.42,1,paint],[2.57,1,tar],[3,1.01,oak],[3,0,oak]]
 for(let k=0;k<courses.length-1;k++)for(const side of [-1,1]){
   const base=p.length/3,c=new T.Color(courses[k][2])
   for(let j=0;j<=80;j++){
     const x=25*Math.sin(Math.PI*(j/80-.5))
     for(const [y,w] of courses.slice(k,k+2)){
       p.push(x,y+(sheer(x)-3)*Math.max(0,y/3),side*beam(x)*w)
       color.push(c.r,c.g,c.b)
     }
     const i=base+j*2
     if(j)indices.push(i-2,i-1,i,i,i-1,i+1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}))
}
export function transport(scene,grain,figure){
 const ship=new T.Group()
 scene.add(ship)
 const {box,bar,finish}=kit()
 const sails=new T.Group()
 ship.add(sails)
 const cloth=new T.MeshStandardMaterial({color:0xe0caa3,roughness:1,side:T.DoubleSide})
 const canvas=(width,height,place)=>{
   const geo=new T.PlaneGeometry(width,height,32,16),p=geo.attributes.position
   for(let i=0;i<p.count;i++)p.setXYZ(i,...place(p.getX(i)/width,p.getY(i)/height+.5))
   geo.computeVertexNormals()
   const m=new T.Mesh(geo,cloth)
   m.castShadow=m.receiveShadow=true;sails.add(m)
 }
 for(const s of [-1,1]){
   for(let j=-24;j<24;j++){
     const rail=(x,h)=>[x,sheer(x)+h,s*beam(x)]
     for(const h of [.1,.57,.99])bar(rail(j,h),rail(j+1,h),h===.99?.098:.055,h===.99?oak:tar)
     bar(rail(j,0),rail(j,1),.06,tar)
     if(j%2===0)box(j,sheer(j)-1.07,s*(beam(j)+.02),.34,.32,.16,0x100f10)
   }
   for(const x of [-24,24])bar([x,sheer(x)+1,s*beam(x)],[Math.sign(x)*25,4.6,0],.084,oak)
   for(let j=0;j<14;j++)box(-4+j*.94,4.36,s*2.95,.52,.7,.09,0x302c2b)
   for(const x of [-8,11]){
     for(const d of [-1,1])bar([x+2*d,3,s*3.3],[x+2*d,6,s*4.86],.093,paint)
     for(let j=-7;j<=7;j++)box(x+j*.41,4.68+j*j*.005,s*4.49,.435,.66,1.25*Math.sqrt(1-j*j/64),paint)
   }
 }
 box(2,4,0,13.7,2,5.84,paint)
 box(2,5,0,14.4,.17,6.15,oak)
 box(-4,5.84,0,3.14,1.6,4.2,oak)
 box(-4,6.72,0,3.53,.2,4.52,paint)
 for(let j=-1;j<=1;j++)for(const s of [-1,1])box(-4+j*.91,6.12,s*2.12,.73,.64,.07,tar)
 for(let i=0;i<18;i++){
   const a=i*Math.PI/9
   box(4+.93*Math.cos(a),7.54,.93*Math.sin(a),.22,5.4,.33,tar,-a)
   box(4+.95*Math.cos(a),9,.95*Math.sin(a),.24,.49,.36,0xb48652,-a)
 }
 bar([-19,3,0],[-32,7,0],.28,oak)
 bar([-32,7,0],[-24,1,0],.063,hemp)
 for(const [x,h] of [[-14,23],[0,25],[16,20]]){
   bar([x,3,0],[x,h,0],.265,oak)
   bar([x,h,0],[x,h+2,0],.13,oak)
   for(const side of [-1,1]){
     const end=side*beam(x)
     for(let j=-3;j<=3;j++)bar([x,h-4,0],[x+j*.57,3.2,end],.038,tar)
     const rung=(t,k)=>[x+k*1.71*(1-t),3.2+t*(h-7.2),end*(1-t)]
     for(let i=0;i<36;i++)bar(rung(i/40,-1),rung(i/40,1),.024,hemp)
   }
   bar([x,h,0],x<0?[-32,7,0]:[x-15,7,0],.061,hemp)
   bar([x,h+2,0],[x===16?24:x+9,3.9,0],.044,tar)
   if(x===16){
     bar([x,16,0],[24,18,0],.12,oak);bar([x,6,0],[24,6,0],.125,oak)
     canvas(8,11,(u,v)=>[x+(u+.5)*8,6+v*(11+2*u),Math.cos(u*Math.PI)*Math.sin(v*Math.PI)*1.17])
   }else{
     for(let i=0;i<3;i++){
       const y=h-1-i*5,w=8+2*i
       const spar=z=>[x+.51*z,y,z]
       bar(spar(-w*.55),spar(w*.55),.14,oak)
       for(const s of [-1,1])bar(spar(s*w*.55),[x,y+3,0],.04,hemp)
       canvas(w,4.8,(u,v)=>{
         const z=w*u*(1.13-v*.13)
         return [x+.51*z-.14-Math.sin(Math.PI*v)*(1.22-u*u*2.2+.043*Math.cos(54*u)),y-4.86*(1-v)+.4*Math.cos(u*Math.PI)*(1-v),z]
       })
     }
   }
 }
 for(let j=0;j<3;j++)box(16.51+j,21,0,1,1.72,.06,[0x294267,paint,0xad3527][j])
 const crew=new T.InstancedMesh(figure,new T.MeshStandardMaterial({vertexColors:true}),12)
 for(let i=0;i<12;i++){
   const o=new T.Object3D(),x=[-18,-16,-12,-7,2,7,14,16,17,18,19,21][i]
   o.position.set(x,sheer(x),beam(x)-.63);o.rotation.y=i*3.2
   o.updateMatrix();crew.setMatrixAt(i,o.matrix)
 }
 const deck=finish(),body=hull()
 for(const part of [deck,body]){
   weather(part,grain,.27,.55)
   part.castShadow=part.receiveShadow=true
 }
 ship.add(body,deck,crew)
 // Soft overlapping exhaust, with each particle sampled in absolute time.
 const smoke=new T.Group()
 ship.add(smoke)
 for(let j=0;j<35;j++){
   const f=j/35
   const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
     transparent:true,depthWrite:false,uniforms:{alpha:{value:.21*(1-f)}},
     vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 v;uniform float alpha;void main(){gl_FragColor=vec4(.22,.21,.2,alpha*(1.-smoothstep(.1,.5,length(v))));}`
   }))
   smoke.add(m)
 }
 return (s,seconds,cam)=>{
   const sailing=s.i===7
   ship.visible=sailing||s.i===8
   if(!ship.visible)return
   sails.visible=sailing
   ship.position.set(sailing?0:-15,sailing?.37*Math.sin(seconds*1.71):-2.2,sailing?0:84)
   ship.rotation.set(sailing?.046*Math.sin(seconds*1.7):0,sailing?0:Math.PI/2,sailing?.024*Math.cos(seconds*1.25):0)
   smoke.children.forEach((m,i)=>{
     const u=(i/35+seconds*.215)%1
     m.position.set(4+u*28,10+6*Math.sqrt(u)+.45*Math.sin(35*u),Math.sin(18*u)*u)
     m.scale.setScalar(2+u*9)
     m.material.uniforms.alpha.value=.27*(1-u)**2
     m.quaternion.copy(cam.quaternion).premultiply(ship.quaternion.clone().invert())
   })
 }
}
