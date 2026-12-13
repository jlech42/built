import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'
import {weather} from './finish.js'

const hemp=0x493329,oak=0x95603a,tar=0x232328,paint=0xefdbb7
const beam=x=>5*Math.sqrt(Math.max(0,1-(x/25)**2))
const sheer=x=>3+.62*(x/25)**4

// Port and starboard strakes share the waterline. Stern is +X.
function hull(){
 const p=[],color=[],indices=[],cut=[]
 const courses=[[-2,.62,0x612e20],[.32,.94,0xece8d6],[2.61,1,tar],[2.72,1,0xece8d6],[3,1.01,oak],[3,0,oak]]
 for(let k=0;k<courses.length-1;k++)for(const side of [-1,1]){
   const base=p.length/3,c=new T.Color(courses[k][2])
   for(let j=0;j<=80;j++){
     const x=25*Math.sin(Math.PI*(j/80-.5))
     for(const [y,w] of courses.slice(k,k+2)){
       p.push(x,y+(sheer(x)-3)*Math.max(0,y/3),side*beam(x)*w)
       color.push(c.r,c.g,c.b)
     }
     const i=base+j*2
     // Draw the near strakes last so the section can open without
     // disturbing the hull, rig, or pose in the water.
     const list=k===1&&side===1&&j>28&&j<=52?cut:indices
     if(j)list.push(i-2,i-1,i,i,i-1,i+1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(indices.concat(cut));geo.computeVertexNormals()
 geo.userData.closed=indices.length+cut.length
 geo.userData.open=indices.length
 return new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}))
}
function cargo(grain){
 const {box,bar,finish}=kit()
 box(0,.38,2.06,22.6,.12,4.18,0x513c2c)
 box(0,1.5,.2,22.6,2.4,.16,0x332822)
 for(let i=-5;i<=5;i++){
   const x=i*2.04
   for(const side of [-1,1]){
     const z=side===1?3.11:1.19
     const h=i%3===0?1.86:.9
     for(let k=0;k<(h>1?1:2);k++){
       const y=.44+h/2+k*.99
       if(i===0&&side===1){
         box(x,y,z-.91,1.94,h,.08,0x3c2518)
         for(const s of [-1,1]){
           box(x+s*.95,y,z,.09,h,1.78,oak)
           box(x,y+s*.89,z,1.94,.08,1.78,oak)
         }
       }else{
         box(x,y,z,1.94,h,1.76,0x98572e+(i+5)%3*0x100c08)
         for(let n=1;n<5;n++)box(x,y+h*(n/5-.5),z+.883,1.94,.017,.015,0x5b381f)
         bar([x-.72,y-h*.42,z+.92],[x+.72,y+h*.42,z+.92],.083,0xd39a60)
       }
       for(const dx of [-.85,.85])box(x+dx,y,z+.9,.115,h,.12,0xd39a60)
     }
   }
 }
 const cases=finish()
 weather(cases,grain,.45,.67)
 const fold=new T.PlaneGeometry(1.51,1.49,50,20),p=fold.attributes.position
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j)
   p.setZ(j,.27*Math.sin(6*x+2*y)+.1*Math.cos(11*x-y))
 }
 fold.computeVertexNormals()
 const copper=new T.Mesh(fold,new T.MeshStandardMaterial({color:0xc46a3d,roughness:.48,metalness:.52}))
 copper.position.set(0,1.36,3.57)
 cases.add(copper)
 return cases
}

export function transport(scene,grain,figure){
 const ship=new T.Group()
 scene.add(ship)
 const {box,bar,finish}=kit()
 const ports=kit(),cases=cargo(grain)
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
     if(j%2===0)(s===1&&Math.abs(j)<11?ports.box:box)(j,sheer(j)-1.07,s*(beam(j)+.02),.34,.32,.16,0x100f10)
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
   const o=new T.Object3D(),x=[-18,-16,-13,-3.4,2,6,15,16,17,18,19,21][i]
   o.position.set(x,sheer(x),beam(x)-.63);o.rotation.y=i*3.2
   o.updateMatrix();crew.setMatrixAt(i,o.matrix)
 }
 const deck=finish(),body=hull()
 for(const part of [deck,body]){
   weather(part,grain,.27,.55)
   part.castShadow=part.receiveShadow=true
 }
 const panel=ports.finish()
 ship.add(body,deck,crew,panel,cases)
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
 return (s,seconds,cam,open=false)=>{
   const sailing=s.i===7
   ship.visible=sailing||s.i===8
   if(!ship.visible)return
   panel.visible=!open
   cases.visible=open
   const g=body.geometry
   g.setDrawRange(0,open?g.userData.open:g.userData.closed)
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
