import * as T from '../../../engine/renderer/three.js'
import {artisan,shape} from './artisan.js'
import {kit} from './site.js'
import {weather} from './finish.js'
import {blows} from '../construction/sequence.js'

const dark=0x332822,oak=0xa26533,iron=0x413b34
const v=T.Vector3
export function hammerAngle(t){
 const delta=Math.min(...blows.map(hit=>Math.abs(t-hit)))
 return 1.07*Math.sin(Math.min(1,delta/.205)*Math.PI*.5)**1.45
}
function relief(x,z){
 return .97+.084*Math.sin(x*6+z*2)+.042*Math.cos(x*12+z*3)+.014*Math.cos(z*9+x*3)
}
function die(shop,grain){
 const wood=new T.MeshStandardMaterial({color:oak})
 const copper=new T.MeshStandardMaterial({color:0xd97b40,metalness:.71,roughness:.37,side:T.DoubleSide})
 // Overlapping timber ribs carry the underside of a beaten copper fold.
 for(const skin of [false,true]){
   const geo=new T.PlaneGeometry(1.54,.78,164,84),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=-p.getY(i)
     const blows=.00038*Math.sin(x*122+z*11)*Math.cos(z*148)+.00064*Math.sin(z*72)*Math.cos(x*72)
     p.setXYZ(i,x,relief(x,z)+(skin?blows:.0)-(skin?0:.005),z)
   }
   geo.computeVertexNormals()
   const sheet=new T.Mesh(geo,skin?copper:wood)
   weather(sheet,grain,skin?2.4:1.2,skin?.27:.84)
   sheet.receiveShadow=sheet.castShadow=true;shop.add(sheet)
 }
 // Cut the exposed edges to the same profile as the sheet. Each timber
 // lamination follows the underside all the way to the front of the bench.
 const geo=new T.PlaneGeometry(1.54,1,164,1),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i)
   p.setXYZ(i,x,p.getY(i)>0?relief(x,.39)-.004:.79,.39)
 }
 geo.computeVertexNormals()
 const form=new T.Mesh(geo,wood)
 shop.add(form)
 const {box,finish}=kit()
 for(let i=0;i<28;i++){
   const x=(i-13.5)*.055,h=relief(x,.39)-.819
   box(x,.791+h*.5,.391,.002,h,.002,0x6c421f)
 }
 shop.add(finish())
}
export function atelier(scene,grain){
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
   box(-2.3,.065+i*.124,-1.6,.9,.11,3+i%2*.32,oak)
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
 const room=finish()
 room.castShadow=room.receiveShadow=true
 weather(room,grain,.81,1.23);shop.add(room)
 const glass=new T.Mesh(new T.PlaneGeometry(14.5,2.72),new T.MeshBasicMaterial({color:0xffdb9a}))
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
 die(shop,grain)
 const {man,pose}=artisan(shop,0xe3d2ad)
 man.position.set(0,0,-.64)
 const mallet=new T.Group()
 shop.add(mallet)
 shape(mallet,new T.CylinderGeometry(.021,.017,.48,14),0x774625,0,0,.115).rotation.x=Math.PI/2
 shape(mallet,new T.CylinderGeometry(.059,.052,.156,16),0xc08449,0,0,.33)
 for(const y of [-.049,.049])shape(mallet,new T.CylinderGeometry(.061,.061,.014,16),iron,0,y,.33)
 const tongs=shape(shop,new T.BoxGeometry(.027,.03,.34),iron,-.32,1.026,-.356)
 tongs.rotation.x=.54
 const hitHeight=relief(.18,-.01)
 return (visible,t)=>{
   shop.visible=visible
   if(!visible)return
   const theta=hammerAngle(t)
   mallet.rotation.x=-theta
   mallet.position.set(.18,hitHeight+.078+.19*theta,-.34-.035*theta)
   pose(new v(-.32,1.064,.164),mallet.position.clone().sub(man.position),.28-.1*theta)
   motes.position.set(.14*Math.sin(t),t*.029,.025*t)
 }
}
