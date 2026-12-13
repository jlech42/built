import {workedCopper} from './copper.js'
import * as T from '../../../engine/renderer/three.js'
import {artisan,shape} from './artisan.js'
import {kit} from './site.js'
import {weather} from './finish.js'
import {blows,ramp} from '../construction/sequence.js'

const dark=0x332822,oak=0xa26533,iron=0x413b34
const v=T.Vector3
export function hammerAngle(t){
 const delta=Math.min(...blows.map(hit=>Math.abs(t-hit)))
 return 1.07*Math.sin(Math.min(1,delta/.205)*Math.PI*.5)**1.45
}
// The sheet starts partway through forming. The remaining hollow is
// struck progressively deeper, with a short contact interval at each cue.
export function workDone(t){
 return blows.reduce((sum,hit)=>sum+ramp(t,hit-.026,hit),0)/blows.length
}
export function relief(x,z,progress=1){
 const dx=x-.18,dz=z+.01
 const r=(dx/.177)**2+(dz/.204)**2
 const ground=1.024+.073*Math.sin(x*6+z*2)+.033*Math.cos(x*11+z*4)+.017*Math.cos(z*8+x*3)
 // The ridge forks towards the near edge. Preserve the support under
 // the steadying iron and deepen the centre under the mallet face.
 const ridge=.091*Math.exp(-(((x+.065-z*.39)/.117)**2))
 const shoulder=.065*Math.exp(-(((x-.43+z*.24)/.085)**2))
 const fold=(ridge-shoulder)*ramp(z,-.22,.32)*ramp(r,.39,1.3)
 return ground+fold+(1.077-ground)*Math.exp(-r*1.65)-progress*(.086*Math.exp(-r)+.009*Math.exp(-r*5))
}
function die(shop,grain){
 const wood=new T.MeshStandardMaterial({color:oak})
 const copper=new T.MeshStandardMaterial({color:0xba6336,metalness:.45,roughness:.7,envMapIntensity:.65,side:T.DoubleSide})
 // Bake the two profiles once. Morph height and normals together.
 function profile(progress){
   const geo=new T.PlaneGeometry(1.54,.78,156,78),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=-p.getY(i)
     const marks=.00062*Math.sin(x*83+z*11)*Math.cos(z*67+x*x*59)
     p.setXYZ(i,x,relief(x,z,progress)+marks*Math.min(1,Math.hypot(x-.18,z+.01)*14),z)
   }
   geo.computeVertexNormals()
   return geo
 }
 const start=profile(0),end=profile(1)
 for(const key of ['position','normal'])start.morphAttributes[key]=[end.attributes[key]]
 const sheet=new T.Mesh(start,copper)
 weather(sheet,grain,.92,.19)
 const stain=copper.onBeforeCompile
 copper.onBeforeCompile=shader=>{stain(shader);workedCopper(shader,true)}
 sheet.receiveShadow=sheet.castShadow=true;shop.add(sheet)
 // Individual sawn templates continue beyond the sheet. Leave the
 // spaces between them open so the underside can be read from the bench.
 const {box,finish}=kit()
 for(let j=-4;j<=5;j++){
   const z=j*.101
   const path=new T.Shape()
   path.moveTo(-.83,.793)
   for(let i=0;i<=120;i++){
     const x=-.83+i*1.66/120
     path.lineTo(x,relief(x,z)-.009)
   }
   path.lineTo(.83,.793)
   for(let k=2;k>=-2;k--){
     const x=k*.32
     path.lineTo(x+.116,.793)
     path.lineTo(x+.116,.842)
     path.quadraticCurveTo(x,.93,x-.116,.842)
     path.lineTo(x-.116,.793)
   }
   path.closePath()
   const rib=new T.Mesh(new T.ExtrudeGeometry(path,{depth:.043,bevelEnabled:false}),wood)
   rib.position.z=z-.022
   rib.castShadow=rib.receiveShadow=true
   if(j===5)weather(rib,grain,1.4,1.04)
   shop.add(rib)
   for(const x of [-.68,.68])box(x,.838,z+.024,.018,.018,.008,iron)
 }

 for(const x of [-.68,0,.68])box(x,.824,.051,.048,.062,.978,0x714124)
 shop.add(finish())
 return progress=>sheet.morphTargetInfluences[0]=progress
}
export function atelier(scene,grain,workers){
 const shop=new T.Group()
 scene.add(shop)
 const {box,bar,finish}=kit()
 for(let j=-12;j<=12;j++)box(j*.26,-.052,0,.257,.104,10,0x76543e+Math.abs(j%4)*0x050503)
 box(0,4,-4.6,17,8,.32,0x6d5442)
 box(0,4,4.6,17,8,.32,0x503a2a)
 box(0,7,0,17,.26,10,0x34281f)
 for(let j=-4;j<=4;j++){
   const x=j*1.8
   box(x,3,-4.21,.21,7,.24,dark)
   bar([x,4.7,-4.1],[x,6,-2.8],.14,iron)
   box(x,6,0,.17,.18,9,iron)
   for(let i=0;i<6;i++)box(x+.9,1.55+i*.55,-4.19,1.78,.043,.085,iron)
   for(let i=1;i<4;i++)box(x+i*.45,2.92,-4.19,.052,2.84,.085,iron)
   box(x,.68,-3.68,1.76,.99,.96,0x664027)
   box(x,1.15,-3.68,1.82,.14,1.04,oak)
   for(let i=0;i<8;i++){
     const dx=x-.71+i*.19
     bar([dx,1.25,-3.75],[dx+.14,1.45+i%3*.07,-4.1],.037,oak)
     box(dx,1.24,-3.75,.13,.08,.072,iron)
   }
 }
 for(let i=0;i<13;i++){
   box(-2.67,.065+i*.124,-1.6,.76,.11,3+i%2*.32,oak)
   bar([2.16+i*.084,.03,-2.4],[2.4+i*.076,2.35+i%3*.2,-4.15],.072,oak)
 }
 for(const x of [-1.13,1.13]){
   for(const z of [-.35,.35])box(x,.39,z,.154,.78,.154,dark)
   box(x,.55,0,.12,.12,1,oak)
   for(let j=0;j<40;j++)box(x,2.42+j*.052,-1.62,j%2?.045:.017,.07,j%2?.017:.045,iron)
 }
 box(0,.708,0,2.8,.168,1.02,oak)
 for(const z of [-.514,.514])for(let j=-5;j<=5;j++)box(j*.25,.7,z,.032,.032,.018,iron)
 for(const x of [-.86,.86]){
   box(x,.85,.17,.078,.4,.083,dark)
   box(x,.64,.17,.32,.052,.08,iron)
   box(x*.92,1.005,.17,.24,.05,.082,iron)
 }
 for(let j=0;j<3;j++){
   box(-1.12,.823,-.29+j*.18,.32,.046,.047,oak,.15)
   box(-1.26,.845,-.29+j*.18,.073,.1,.13,iron)
 }
 // The gallery and rear crew give the workroom scale.
 for(const x of [-2.48,2.48]){
   box(x,2.36,-2.71,1.58,.14,2.64,oak)
   for(const side of [-1,1]){
     box(x+side*.68,1.68,-1.5,.11,3.36,.11,dark)
     bar([x+side*.68,1.45,-1.5],[x+side*.68,2.32,-2.74],.1,dark)
   }
   box(x,3.28,-1.5,1.49,.069,.064,oak)
 }
 for(let i=0;i<9;i++){
   const a=i*3.14/7
   box(-.07+.73*Math.cos(a),.019,-2.4+.58*Math.sin(a),.21+i*.043,.035,.092,i%3?oak:0xa25734,i)
 }
 if(workers){
   // One assistant presses a second blank against his bench. Pose a
   // private copy of the trade figure so the yard crew stays unchanged.
   const helper=workers.clone(),{position:p,joint}=helper.attributes
   const bend=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
   const [ex,ey]=bend(-.047,-.272,.68)
   let palm=Infinity
   for(let i=0;i<p.count;i++){
     let x=p.getX(i),y=p.getY(i)
     if(joint.getX(i)===2){
       if(y<1.178-1e-5){
         const [dx,dy]=bend(x+.047,y-1.178,1.14)
         x=ex+dx;y=1.45+ey+dy
       }else{
         const [dx,dy]=bend(x,y-1.45,.68)
         x=dx;y=1.45+dy
       }
       if(x>.38)palm=Math.min(palm,y)
     }else if(y>1.48){
       const [dx,dy]=bend(x,y-1.48,-.39)
       x=dx;y=1.48+dy
     }
     p.setXYZ(i,x,y,p.getZ(i))
   }
   helper.computeVertexNormals()
   const assistant=new T.Mesh(helper,new T.MeshStandardMaterial({vertexColors:true,color:0x939184}))
   assistant.name='Bench assistant'
   assistant.position.set(-1.17,0,-2.64);assistant.rotation.y=-.54
   assistant.scale.setScalar(.87)
   assistant.castShadow=assistant.receiveShadow=true
   shop.add(assistant)
   const stock=(x,y,z,w,h,d,c)=>{
     const at=assistant.localToWorld(new v(x,y,z))
     box(...at,.87*w,.87*h,.87*d,c,assistant.rotation.y)
   }
   stock(.84,palm-.012,0,.92,.024,.77,0xa95732)
   stock(.9,palm-.08,0,.78,.112,.86,oak)
   for(const x of [.6,1.2])for(const z of [-.34,.34])
     stock(x,(palm-.136)/2,z,.084,palm-.136,.084,dark)
 }
 const room=finish()
 room.castShadow=room.receiveShadow=true
 weather(room,grain,.81,1.23);shop.add(room)
 const glass=new T.Mesh(new T.PlaneGeometry(14.5,2.72),new T.MeshBasicMaterial({color:0xbda780}))
 glass.position.set(0,2.93,-4.31);shop.add(glass)
 const glow=new T.PointLight(0xffbe73,9,7)
 glow.position.set(-1.4,2.45,-1.94);shop.add(glow)
 // Shafts and motes are sampled from the playhead, including on reverse seeks.
 const dust=new T.BufferGeometry(),points=[]
 for(let i=0;i<920;i++)points.push(3.8*Math.sin(37*i),2+1.86*Math.sin(i*68),3*Math.sin(i*76))
 dust.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const motes=new T.Points(dust,new T.PointsMaterial({size:.007,color:0xffddab,opacity:.47,transparent:true,depthWrite:false}))
 shop.add(motes)
 const light=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 tex;void main(){gl_FragColor=vec4(1.,.64,.31,.3*sin(tex.x*3.14159)*tex.y);}`
 })
 for(let j=-4;j<5;j++){
   const geo=new T.PlaneGeometry(1.72,4)
   const p=geo.attributes.position
   for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setXYZ(i,p.getX(i)+3,-2,5)
   const ray=new T.Mesh(geo,light)
   ray.position.set(1.79*j,2.3,-4);shop.add(ray)
 }
 const form=die(shop,grain)
 const {man,pose}=artisan(shop,0xe3d2ad,true)
 man.name='Copper worker'
 man.position.set(0,0,-.735)
 const mallet=new T.Group()
 mallet.name='Mallet'
 shop.add(mallet)
 shape(mallet,new T.CylinderGeometry(.021,.017,.406,14),0x774625,0,0,.152).rotation.x=Math.PI/2
 shape(mallet,new T.CylinderGeometry(.059,.052,.13,20),0xc08449,0,.013,.33)
 shape(mallet,new T.SphereGeometry(.052,20,12),0xa16a36,0,-.052,.33,1,.5,1)
 for(const y of [-.038,.053])shape(mallet,new T.CylinderGeometry(.061,.061,.014,16),iron,0,y,.33)
 const tongs=shape(shop,new T.BoxGeometry(.027,.03,.34),iron,-.32,1.056,-.356)
 tongs.name='Steadying iron'
 tongs.rotation.x=.54
 const left=tongs.position.clone().sub(man.position).add(new v(0,0,-.112).applyQuaternion(tongs.quaternion))
 return (visible,t)=>{
   shop.visible=visible
   if(!visible)return
   const theta=hammerAngle(t),progress=workDone(t)
   form(progress)
   const hitHeight=relief(.18,-.01,progress)
   mallet.rotation.x=-theta
   mallet.position.set(.18,hitHeight+.078+.19*theta,-.34-.035*theta)
   pose(left,mallet.position.clone().sub(man.position),.28-.1*theta,tongs.rotation.x,-theta)
   motes.position.set(.14*Math.sin(t),t*.029,.025*t)
 }
}
