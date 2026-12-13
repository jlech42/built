import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'
import {harborYaw} from '../cinematography/work.js'

// The paired side-wheel silhouettes in LOC ds.04491 inform this view.
// No vessel identities, exact stations or synchronization with the veil.
function steamer(paint,side,figure){
 const {box,bar,finish}=kit()
 const tar=0x262526,cream=0xdbcbae,trim=0x6d4530
 for(let i=-15;i<=15;i++){
   const w=9.2-7.9*(Math.abs(i)/15)**4
   box(i*1.6,.52,0,1.63,2.15,w,tar)
   box(i*1.6,1.55,0,1.62,.64,w+.12,paint)
   box(i*1.6,1.91,0,1.63,.14,w+.18,tar)
 }
 for(let n=0;n<2;n++){
   const y=3.08+n*2.29
   box(0,y,0,37-2*n,2.23,7.35,n?trim:cream)
   box(0,y+1.16,0,40-n*2,.2,8.9,cream)
   for(let j=-11;j<=11;j++){
     box(j*1.5,y+.14,0,1,1.18,7.46,tar)
     box(j*1.5+.75,y,4.3,.083,2.3,.08,cream)
   }
   for(let k=0;k<3;k++)box(0,y-.92+k*.26,4.32,37,.066,.07,paint)
 }
 // Radial boards of the wheel housing and the raised central deck.
 const cx=-side*9
 for(const sign of [-1,1]){
   const point=(a,r,z)=>[cx+Math.cos(a)*r,4+Math.sin(a)*r,sign*z]
   for(let i=0;i<32;i++){
     const a=i*Math.PI/32,b=(i+1)*Math.PI/32
     bar(point(a,5.14,5),point(b,5.14,5),.35,cream)
     bar(point(a,0,5),point(a,5.1,5),.13,paint)
     box(cx+Math.cos(a)*2.45,4+Math.sin(a)*2.45,sign*4.33,5,.55,.98,tar).rotation.z=a
   }
   box(cx,3.17,sign*4.5,11.1,1.82,1.6,paint)
   for(let j=0;j<4;j++)box(cx,2.15+j*.22,sign*5.34,10.9,.083,.12,cream)
 }
 box(side*11,7.56,0,5,1.94,4.92,cream)
 box(side*11,8.65,0,5.71,.26,5.42,tar)
 for(let j=-2;j<=2;j++)box(side*11+j*.92,7.73,0,.63,1.06,5,tar)
 for(const x of [-20,20]){
   const height=x*side<0?16:12
   box(x,height/2+1,0,.14,height,.14,trim)
   bar([x,height,0],[x*.52,6.65,3],.045,tar)
   bar([x,height,0],[x*1.19,1.95,0],.045,tar)
 }
 // Rail and pennants follow the separate working heights of each mast.
 for(const x of [-20,20]){
   const h=x*side<0?16:12
   for(const sign of [-1,1])bar([x,h,0],[x*.7,6.68,sign*4.12],.058,tar)
   if(x*side>0)for(let j=0;j<4;j++){
     const t=(j+1)/5
     box(x*(1-.3*t)-.7,h-5.32*t,4.12*t,1.37,.63,.056,[cream,paint,0xbb6037,cream][j])
   }
 }
 for(const z of [-4.1,4.1]){
   for(let j=-17;j<=17;j++)box(j,7.08,z,.049,.89,.049,tar)
   box(0,7.51,z,34,.06,.06,tar)
 }
 if(side===1){
   box(0,9.22,-1.31,23,.22,4.6,cream)
   for(let k=-11;k<=11;k+=2)for(const z of [-3.41,.79])box(k,7.92,z,.095,2.66,.095,trim)
 }
 const hull=finish()
 const stack=new T.Mesh(new T.CylinderGeometry(.84,.93,9,16),new T.MeshStandardMaterial({color:tar}))
 stack.position.set(side*4,10,0)
 hull.add(stack)
 const flag=new T.Mesh(new T.PlaneGeometry(4.6,2.65,18,4),new T.MeshStandardMaterial({color:paint,side:T.DoubleSide}))
 flag.position.set(-side*20-2.3,15.4,0)
 const p=flag.geometry.attributes.position
 for(let j=0;j<p.count;j++){
   const x=2.3-p.getX(j)
   p.setY(j,p.getY(j)-x*.42);p.setZ(j,.53*Math.sin(x*1.64))
 }
 flag.geometry.computeVertexNormals()
 hull.add(flag)
 if(figure){
   const passengers=new T.InstancedMesh(figure,new T.MeshStandardMaterial({vertexColors:true}),48)
   const person=new T.Object3D()
   for(let i=0;i<48;i++){
     const row=i%2,x=-16.3+1.39*Math.floor(i/2)+.31*Math.sin(i*35)
     person.position.set(x,6.69,3.69-row*.78-.28*Math.sin(i*7)**2)
     passengers.setColorAt(i,new T.Color([0x866e5a,0xb9ac9d,0xf5e1c9,0x9aabc6][i%4]))
     person.rotation.y=2.65+.85*Math.cos(i*19)
     person.scale.setScalar(.84+.13*Math.cos(i*37)**2)
     person.updateMatrix();passengers.setMatrixAt(i,person.matrix)
   }
   hull.add(passengers)
 }
 return hull
}

export function reception(scene,figure){
 const group=new T.Group()
 group.rotation.y=harborYaw
 const left=steamer(0x984433,-1,figure),right=steamer(0x374657,1,figure)
 left.rotation.y=-.34;right.rotation.y=.14
 right.scale.setScalar(1.13)
 // A lower launch in the interval between the paddle boxes (G4).
 const {box,bar,finish}=kit()
 for(let k=-6;k<=6;k++){
   box(k*1.45,.49+.01*k*k,0,1.48,1.47,3.73-.081*k*k,0x322d26)
   box(k*1.45,1.18+.01*k*k,0,1.48,.18,3.77-.081*k*k,0xbc9366)
 }
 box(1,2.08,0,9,1.77,2.88,0x805337)
 box(1,3.04,0,9.82,.18,3.45,0xf0daaa)
 for(let k=-3;k<5;k++)box(k,2.29,0,.64,.79,2.94,0x201f1e)
 box(-1.8,4.4,0,.88,3.7,.88,0x292420)
 bar([6,1.58,0],[6,9,0],.112,0x493227)
 bar([6,9,0],[9,1.56,0],.047,0x493227)
 box(4.54,8.1,0,2.95,1.45,.063,0x9d472a)
 const launch=finish()
 launch.rotation.y=-.16
 group.add(left,right,launch)
 // A low broken bank across the island, behind the near vessels.
 const smoke=new T.Mesh(new T.PlaneGeometry(270,50),new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{drift:{value:0}},
   vertexShader:`varying vec2 q;
   void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 q;uniform float drift;
   float h(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
     a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
   }
   float n(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);
   }
   void main(){
     vec2 a=(q+vec2(drift*1.68,-drift*.35))*.064;
     float cloud=n(a)+.47*n(a*2.3)+.23*n(a*5.1)+.11*n(a*13.);
     float bank=(1.-smoothstep(6.,24.,abs(q.y-3.)+cloud*3.))*(1.-smoothstep(64.,130.,abs(q.x)));
     float opacity=smoothstep(.28,1.45,cloud+bank*.64)*bank;
     gl_FragColor=vec4(vec3(.57,.592,.59)+.112*cloud,opacity*.88);
   }`
 }))
 smoke.position.set(0,14,86)
 group.add(smoke);scene.add(group)
 return (visible,time,portrait)=>{
   group.visible=visible
   if(!visible)return
   const dt=time-150
   left.scale.setScalar(portrait?1:.82)
   left.position.set((portrait?-23:-16)+.61*dt,-2.2,portrait?156:113)
   right.position.set(27-.53*dt,-2.2,portrait?128:152)
   launch.position.set(-4+dt*1.25,-2.2,portrait?178:170)
   smoke.material.uniforms.drift.value=dt
 }
}
