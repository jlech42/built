import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'
import {weather} from './finish.js'

// Interior study, looking toward the back of the copper (+Z toward the eye).
// The fold stays registered to the strap and both feet of each saddle.
// See the HAER references and limits in the field notes.
export const bend=y=>.085*Math.sin(5*y)+.023*Math.cos(10*y)
const copper=0xae6038,edge=0xdf9259,iron=0x423e38
const ribX=-.245

// Keep the exterior camera locked. Place the enlarged opaque
// section in front of the same fold with the block and crew to its right.
export function placeSection(study,cam,f,portrait){
 const frame=study.userData.frame
 if(portrait)frame.set(.026,.128,.695,.551)
 else frame.set(.056,.108,.628,.644)
 const extent=portrait?Math.max(3.65,1.76/cam.aspect)-.23*f:Math.max(1.94,2.56/cam.aspect)-.16*f
 const distance=extent/(2*Math.tan(cam.fov*Math.PI/360))
 const local=new T.Vector3((portrait?-.148:-.324)*cam.aspect*extent,(portrait?.035:.08)*extent,-distance)
 study.position.copy(local).applyQuaternion(cam.quaternion).add(cam.position)
 study.rotation.set(.12,.58-.29*f,0,'XYZ')
 study.quaternion.premultiply(cam.quaternion)
}

export function saddle(map){
 const study=new T.Group()
 const {box,finish}=kit()
 const sheet=new T.PlaneGeometry(4.8,4,112,160),p=sheet.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i)
   const fall=Math.max(0,Math.abs(x-ribX)-.22)
   p.setZ(i,bend(y)+.08*Math.sin(fall*4)*Math.min(1,fall*3))
 }
 sheet.computeVertexNormals()
 const skin=new T.Mesh(sheet,new T.MeshStandardMaterial({color:copper,metalness:.48,roughness:.61}))
 weather(skin,map,1.9,.48)
 skin.receiveShadow=true
 study.add(skin)
 const pins=[]
 function pin(x,y,z,r,c=edge){pins.push([x,y,z,r,c])}
 function strip(x,a,b,w,depth,c,offset){
   const dz=bend(b)-bend(a)
   box(x,(a+b)/2,(bend(a)+bend(b))/2+offset,w,Math.hypot(b-a,dz)+.001,depth,c).rotation.x=Math.atan2(dz,b-a)
 }
 for(let i=-48;i<48;i++){
   const a=i/32,b=(i+1)/32
   strip(ribX,a,b,.086,.022,iron,.016)
   strip(-.46,a,b,.066,.006,0x995131,.003)
   if(i%2===0)pin(-.46,a,bend(a)+.006,.009)
 }
 // Bent copper bridge over the vertical flat. Leave the iron continuous
 // under the bridge, with a pair of visible heads on each wing.
 for(const y of [-.78,-.15,.39,.98]){
   const z=bend(y),slope=Math.atan((bend(y+.01)-bend(y-.01))/.02)
   function pad(x,d,w,t,c){
     box(ribX+x,y-d*Math.sin(slope),z+d*Math.cos(slope),w,.084,t,c).rotation.x=slope
   }
   pad(0,.043,.119,.014,edge)
   for(const s of [-1,1]){
     pad(s*.054,.024,.013,.038,copper)
     pad(s*.102,.007,.097,.014,edge)
     for(const dx of [.084,.126])pin(ribX+s*dx,y-.014*Math.sin(slope),z+.014*Math.cos(slope),.014,0xc77542)
   }
 }
 // Offset tie runs from the strap to the near face of the secondary angle.
 const y=.105,z=bend(y)+.043
 const path=[[ribX-.045,z],[-.11,z],[.082,.31],[.37,.31]]
 for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,d]=path[i]
   box((a+c)/2,y,(b+d)/2,Math.hypot(c-a,d-b)+.012,.078,.025,0x60584c,-Math.atan2(d-b,c-a))
 }
 box(.306,0,.277,.17,3,.041,iron)
 box(.381,0,.171,.022,3,.22,0x312e29)
 box(.27,0,.16,.2,3,.024,iron)
 box(ribX,y,z-.013,.026,.026,.05,iron)
 pin(ribX,y,z+.012,.024,0x806955)
 for(const x of [.265,.335])pin(x,y,.323,.023,0x977252)
 for(let i=-6;i<7;i++)if(i!==1)pin(.30,i*.16,.299,.017,0x786654)
 const metal=finish()
 weather(metal,map,2.6,.42)
 metal.castShadow=metal.receiveShadow=true
 study.add(metal)
 const heads=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({metalness:.35,roughness:.52}),pins.length)
 const o=new T.Object3D()
 pins.forEach(([x,y,z,r,c],i)=>{
   o.position.set(x,y,z);o.scale.set(r,r,r*.74);o.updateMatrix()
   heads.setMatrixAt(i,o.matrix);heads.setColorAt(i,new T.Color(c))
 })
 heads.castShadow=heads.receiveShadow=true
 study.add(heads)
 // Clip all three materials in the same screen rectangle. Perspective
 // moves the strap inside the frame without moving the edges or the rig.
 const frame=study.userData.frame=new T.Vector4()
 for(const {material} of study.children){
   const surface=material.onBeforeCompile.bind(material)
   const key=material.customProgramCacheKey()
   material.customProgramCacheKey=()=>key+'-saddle-panel'
   material.onBeforeCompile=(shader,renderer)=>{
     surface(shader,renderer)
     shader.uniforms.panelFrame={value:frame}
     shader.vertexShader='varying vec4 panelClip;\n'+shader.vertexShader.replace(
       '#include <project_vertex>','#include <project_vertex>\npanelClip=gl_Position;')
     shader.fragmentShader='varying vec4 panelClip;uniform vec4 panelFrame;\n'+shader.fragmentShader.replace(
       '#include <color_fragment>',`
       #include <color_fragment>
       vec2 paper=vec2(.5)+vec2(.5,-.5)*panelClip.xy/panelClip.w;
       vec2 edgeDistance=min(paper-panelFrame.xy,panelFrame.zw-paper);
       vec2 pixel=fwidth(paper);
       if(min(edgeDistance.x,edgeDistance.y)<0.)discard;
       if(any(lessThan(edgeDistance,1.6*pixel)))diffuseColor.rgb=vec3(.86,.65,.4);`)
   }
 }
 return study
}
