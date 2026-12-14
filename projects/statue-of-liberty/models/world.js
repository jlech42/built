import {optics} from '../../../engine/renderer/optics.js'
import {modelData} from '../../../model-data.js'
import {grove} from './grove.js'
import {weather,curtain,shower,lightingSize} from './finish.js'
import {wardrobe} from '../../../library/workers/people.js'
import * as T from '../../../engine/renderer/three.js'
import * as site from './site.js'
import {grounds} from './grounds.js'
import {ocean} from './water.js'
import {transport} from './crossing.js'
import {gallery} from './ornament.js'
import {atelier} from './atelier.js'
import {masonry,fastening} from './masonry.js'
import {benchShot,liftShot,harborShot,parisShot,crossingShot,placeParts,yardShot,pylonShot,shoulderShot,finisherShot,interiorShot} from '../cinematography/work.js'
import {saddle,jointShot} from './saddle.js'
import {hoist,plankLift} from './hoist.js'
import {surface} from './surface.js'
import {finishers,insideFinish} from './finishing.js'
import {insideWork,ropeWork,ropeDetail,deckWork,inHold,jointStudy,jointProgress} from '../construction/studies.js'
export {studyCaption} from '../construction/studies.js'
import {stage,ramp,stoneSeat} from '../construction/sequence.js'

export async function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const post=renderer.capabilities.isWebGL2?optics(renderer,{film:true}):null
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.16,1800)
 const [buf,sky,stoneTex,grain,grass]=await Promise.all([
   modelData('statue-of-liberty/copper.bin'),
   new T.TextureLoader().loadAsync('bay/clouds.jpg'),
   ...['concrete','timber','scrub'].map(async name=>{
     const map=await new T.TextureLoader().loadAsync('bay/'+name+'.jpg')
     map.wrapS=map.wrapT=T.RepeatWrapping
     return map
   })
 ])
 // One vertex count, four floats per vertex, then triples of uint32 indices.
 const vertices=new DataView(buf).getUint32(0,true)
 const indices=buf.byteLength-4-16*vertices
 if(!vertices||indices<=0||indices%12)throw Error('Invalid copper mesh')
 sky.colorSpace=T.SRGBColorSpace
 sky.mapping=T.EquirectangularReflectionMapping
 scene.fog=new T.FogExp2(0xaba5a0,.0022)
 const sun=new T.DirectionalLight(0xffdfac,3.1)
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff5e6,0x9f724e,.99))
 const rim=new T.DirectionalLight(0xffe6cb,3)
 rim.position.set(18,9,-28);scene.add(rim)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:42,bottom:-42,near:1,far:164})
 sun.shadow.normalBias=.035
 sun.shadow.bias=-.00024
 const clothes=wardrobe(),workers=site.trades(clothes.fedora)
 const shop=atelier(scene,grain,workers)
 const detail=saddle(stoneTex)
 detail.position.y=160
 scene.add(detail)
 const people=site.visitors(clothes),fair=site.visitors(clothes,true)
 scene.add(fair)
 const trees=grove(),brush=grove(true),park=site.exhibition(),pier=site.pier(),anchors=site.anchors(),veil=curtain(),rain=shower(scene)
 const span=site.highRig()
 span.position.y=site.plinth
 scene.add(span)
 const crane=site.traveler()
 scene.add(brush,trees,park,pier,anchors,veil,crane)
 const apron=new T.Mesh(new T.BoxGeometry(11.9,.26,11.9),new T.MeshStandardMaterial({color:0x978673}))
 scene.add(apron)
 const winch=site.capstan()
 const mason=masonry(scene),bolt=fastening(scene)
 const block=new T.Mesh(new T.BoxGeometry(1.36,.60,.99),new T.MeshStandardMaterial({color:0xc1b29c}))
 const winchCable=new T.Mesh(new T.CylinderGeometry(.04,.04,1,8),new T.MeshStandardMaterial({color:0x302c29}))
 const crew=new T.InstancedMesh(workers,new T.MeshStandardMaterial({vertexColors:true}),5)
 const posture=new T.Object3D()
 for(let k=0;k<5;k++){
   posture.position.set(k%2?1.55:-1.7,.02,3.05-k*1.55)
   posture.rotation.y=k%2?Math.PI:0
   posture.updateMatrix();crew.setMatrixAt(k,posture.matrix)
 }
 crew.castShadow=true
 scene.add(winch,winchCable,block,crew)
 weather(block,stoneTex,.24,1)
 scene.add(people)
 const sheds=site.workshop()
 sheds.castShadow=sheds.receiveShadow=true
 scene.add(sheds)
 const harbor=site.harbor(),low=site.lowShore(),surroundings=grounds(scene,workers,grain,clothes.longcoat)
 scene.add(harbor,low)
 const {mesh,values,fittings,armature}=surface(buf)
 scene.add(armature)
 const ribs=new T.Plane(new T.Vector3(0,-1,0),0)
 armature.material.clippingPlanes=[ribs]
 const dress=finishers(scene),tap=insideFinish(scene)
 const haul=plankLift(scene)
 const animateLift=hoist(scene,values,fittings)
 const surfaceProgram=mesh.material.onBeforeCompile
 const ornaments=[gallery(true),gallery()]
 mesh.add(...ornaments)
 const waiting=[1,2].map(part=>{
   const spare=new T.Mesh(mesh.geometry,mesh.material.clone())
   spare.material.onBeforeCompile=shader=>{
     surfaceProgram(shader)
     shader.uniforms.part={value:part}
   }
   spare.material.customProgramCacheKey=()=> 'spare'
   spare.add(ornaments[part-1].clone());scene.add(spare);return spare
 })
 placeParts(waiting)
 const pylon=site.pylon(),scaffold=site.scaffold(),pedestal=site.pedestal(),fort=site.fort(),yard=site.yard(),sail=transport(scene,grain,workers),crates=site.crates()
 for(const m of [yard,fort,scaffold,pedestal,crates,pylon])m.castShadow=m.receiveShadow=true
 mesh.receiveShadow=true
 const island=new T.Mesh(new T.CylinderGeometry(78,84,5,55),new T.MeshStandardMaterial({color:0x716846}))
 // The fort occupies the channel end. Keep the landing on the short
 // shore and extend the ground behind it without later visitor facilities.
 island.scale.set(.94,1,1.11)
 island.position.set(-4,-2.4,-25)
 island.receiveShadow=true
 weather(island,grass,.042,1.2)
 for(const obj of [pedestal,fort,yard,apron,park])weather(obj,stoneTex,.16,.98)
 for(const obj of [sheds,pier,crates,scaffold])weather(obj,grain,.25,.88)
 for(const m of [pedestal,pylon,scaffold])m.material.clipShadows=true
 // Atmospheric horizon joins the water to the sky panorama.
 const haze=new T.Mesh(new T.SphereGeometry(980,40,20),new T.ShaderMaterial({
   transparent:true,side:T.BackSide,depthWrite:false,uniforms:{mist:values.wet},
   vertexShader:`varying float h;void main(){h=position.y/980.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float h;uniform float mist;void main(){
     vec3 sky=mix(vec3(.68,.67,.645),vec3(.59,.625,.64),mist);
     float fade=smoothstep(0.,.26,h);
     gl_FragColor=vec4(sky,1.-fade*(.8-mist*.67));}`
 }))
 scene.add(haze)
 const sea=ocean(sky)
 const sizeLighting=lightingSize(scene,sky,sun.shadow,sea.material.uniforms.sunset)
 const stand=new T.Mesh(new T.CylinderGeometry(5,5.4,2,32),new T.MeshStandardMaterial({color:0x967b62}))
 const iron=new T.Plane(new T.Vector3(0,-1,0),0),stone=iron.clone(),staging=iron.clone()
 renderer.localClippingEnabled=true
 pylon.material.clippingPlanes=[iron];pedestal.material.clippingPlanes=[stone]
 const section=site.cutStone()
 section.castShadow=section.receiveShadow=true
 section.material.clipShadows=true
 weather(section,stoneTex,.16,.98)
 scene.add(section)
 weather(stand,stoneTex,.24,.88)
 scene.add(sea,mesh,pylon,scaffold,pedestal,fort,island,yard,crates,stand)
 // The shared film pass expects display-like intensities in its color buffer.
 // Lift linear mesh midtones before the pass, leaving water and sky separate.
 if(post){
   const done=new Set()
   scene.traverse(({material:m})=>{
     if(!m||m.isShaderMaterial||done.has(m))return
     done.add(m)
     const customize=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()
     m.customProgramCacheKey=()=>key
     m.onBeforeCompile=(shader,renderer)=>{
       customize(shader,renderer)
       shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
       #include <fog_fragment>
       gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.54));`)
     }
   })
 }
 let width,height,pixelRatio
 function draw(p,intro,angle,cut,zoom=1,match=false,story=true){
   const w=match?match.width:canvas.clientWidth,h=match?(match.height??1024):canvas.clientHeight,portrait=w/h<.9
   const ratio=match?1:Math.min(devicePixelRatio,1.75,1900/w)
   if(w!==width||h!==height||ratio!==pixelRatio){
     width=w;height=h
     if(ratio!==pixelRatio)renderer.setPixelRatio(pixelRatio=ratio)
     renderer.setSize(w,h,false)
     sizeLighting(canvas.width,canvas.height)
   }
   const s=stage(intro?1:p),{i,ny,paris,t}=s
   const inside=!match&&jointStudy(p,story,cut)
   detail.visible=inside
   const base=ny?site.plinth:0
   const isolated=i===1||i===2,seaTrip=i===7
   const hold=seaTrip&&story&&!match&&inHold(p)
   values.wet.value=i===18&&!intro?1:0
   mesh.material.color.setHex(intro?0xcb7848:0xb96940)
   mesh.material.roughness=intro?.48:.57
   mesh.material.metalness=intro?.54:.61
   shop(i===0,s.u*7)
   mesh.visible=isolated||paris||i>=13
   mesh.position.set(0,base,0)
   if(paris)mesh.position.y=.18
   values.skin.value=s.skin
   values.cut.value=cut&&i>=3?1:0
   ornaments.forEach((part,j)=>part.visible=isolated?i===j+1:!cut&&values.skin.value>(j?.75:.94))
   values.openHead.value=Number(i===15)
   if(i===15)ornaments[1].visible=false
   values.part.value=i===1?1:i===2?3:0
   pylon.visible=s.frame>0&&(s.skin<.97||cut)
   span.visible=i===15&&!cut
   pylon.position.y=base
   armature.position.y=mesh.position.y
   iron.constant=base+s.frame*41.5
   pier.visible=brush.visible=ny
   winch.visible=winchCable.visible=i===10
   block.visible=i>=10
   crew.visible=i===10||i===11&&s.u<.63
   bolt(s)
   const interior=story&&!match&&!cut&&insideWork(p)
   tap(interior,p*156)
   const ropes=story&&!match&&!cut&&ropeWork(p)
   dress(ropes,p*156)
   crew.position.y=winch.position.y=site.plinth
   const drop=i===10?3.3*(1-ramp(s.u,.03,stoneSeat)**1.45):0
   block.position.set(.6875,site.plinth-.30+drop,5.5)
   mason(s,drop)
   winchCable.scale.y=6-drop
   winchCable.position.set(.68,site.plinth+3+drop/2,5.5)
   park.visible=i===2
   trees.visible=isolated
   veil.drape(s,base,p*156)
   anchors.visible=i===9
   section.visible=i===9
   apron.visible=ny&&i!==9&&i!==10
   apron.position.y=base*s.base-.12
   for(const part of waiting)part.visible=paris&&t<1882.82
   scene.fog.density=values.wet.value?.00275:i===2?.012:paris||i===1?.0068:.0022
   sun.intensity=values.wet.value?1.6:3.1
   sun.color.setHex(values.wet.value?0xeaf4ff:0xffdfac)
   rim.color.setHex(values.wet.value?0xcce4f5:0xffe6cb)
   scene.fog.color.setHex(values.wet.value?0x979fa4:0xaba5a0)
   scene.backgroundBlurriness=i===18?.15:0
   scaffold.visible=s.scaffold>.01
   scaffold.material.clippingPlanes=[staging];staging.constant=45*s.scaffold
   crane.visible=paris&&t<1882.82
   if(crane.visible)staging.constant=29
   scaffold.scale.set(.86,1,.86)
   trees.rotation.y=0
   fort.visible=island.visible=ny
   pedestal.visible=ny&&i!==9
   stone.constant=s.base*base
   // The schematic shows both levels throughout, ahead of the facing.
   yard.visible=!ny&&!seaTrip&&i>0
   sheds.visible=paris
   yard.rotation.y=0
   sea.visible=ny||seaTrip
   sea.position.y=seaTrip?0:-2.2
   sea.material.uniforms.time.value=p*156
   const wide=i===18&&s.u>=.36&&story&&!intro&&!match
   const onDeck=story&&!match&&!cut&&deckWork(p)
   haul(onDeck,p*156)
   surroundings(s,p*156,intro,wide,portrait,onDeck)
   people.visible=i===1
   fair.visible=i===2
   stand.visible=i===1
   trees.scale.y=i===2?.57:1
   if(isolated){
     mesh.position.set(...(i===2?[0,-21.75,0]:[5.7,-26,-2.7]))
     stand.position.y=1.1
   }
   sea.material.uniforms.sailing.value=Number(seaTrip)
   sea.material.uniforms.rain.value=values.wet.value
   crates.visible=i===6||i===8
   crates.position.set(...(ny?[0,.5,52]:[0,0,11]))
   animateLift(s,base,cut)
   low.visible=intro||(i===11&&s.u>=.83)||i===12||(i===14&&values.bay.value===4)||i===15
   harbor.visible=ny&&!low.visible
   armature.visible=pylon.visible&&values.skin.value>0
   // Leave daylight between the block and the tips of the contour bars.
   const ribTop=i===13?values.course.value.y+.48:46*values.skin.value+1.4
   ribs.constant=mesh.position.y+Math.min(s.frame*41.5,ribTop)
   // Focus point, vertical extent, azimuth and camera elevation relative to focus.
   let shot
   haze.visible=i!==0
   if(intro)shot=[-.6,base+31,0,portrait?53:44,-.33,-6]
   else if(i===0)shot=benchShot(s.u,portrait)
   else if(i===1)shot=[0,10,0,26,-.68+.75*s.u,-5]
   else if(i===2)shot=[.4,6.6,-.8,portrait?21:20.4,.89-.24*s.u,-4.9]
   else if(paris){
     shot=[0,21,0,62,.28-ramp(t,1881,1885)*.7,4]
     if(i===3&&s.u<.54&&!cut)shot=yardShot(s.u,portrait)
     if(i===3&&s.u>=.54)shot=[0,20.5,3,55,.13-s.u*.14,-15]
     if(i===5)shot=[0,22,0,55,-.39+.56*s.u,-13]
     if(i===6)shot=s.u<.54?[0,16,1,47,.15,5]:[0,4,13,17,.32+s.u*.17,4]
     if(i===4)shot=parisShot(s,portrait,onDeck)
   }
   else if(seaTrip)shot=crossingShot(s.u,portrait,hold)
   else if(i===8)shot=[0,12,35-25*s.u,110,.84-.42*s.u,62]
   else if(i===9)shot=[0,36,0,portrait?35:34,.24+s.u*.68,26]
   else if(i===10)shot=[.54,48,4.6,11-5.2*s.u,.68-s.u*.46,3]
   else if(i===11&&s.u>=.63)shot=pylonShot(s.u,base,portrait)
   else if(i===11)shot=[0,49+16*s.u,0,29,-.46+s.u*.78,5]
   else if(i===12)shot=[-3.2,72+8*s.u,1,26,.98-s.u*.55,1]
   else if(inside)shot=jointShot(jointProgress(p),portrait)
   else if((i===13||i===14)&&!cut)shot=liftShot(values.bay.value,s.u,base,portrait)
   else if(i===13)shot=[0,base+6.3,2,23,-.85+s.u*.36,4]
   else if(i===14)shot=s.u<2/3?[0,base+11,2,23,-.54+s.u*.65,6]:[0,base+16,2,28,.42,4]
   else if(interior)shot=interiorShot(base,portrait)
   else if(ropes&&ropeDetail(p))shot=finisherShot(s.u,base,portrait)
   else if(i===15)shot=shoulderShot(s.u,base,portrait)
   else if(i===16&&!cut&&s.u<1/3)shot=[-5,82,3,13,-.6+s.u*.9,-2]
   else if(i===16&&!cut&&s.u<2/3)shot=[-5.47,84.9+s.u*1.65,5.3,portrait?5.4:4.7,.69-s.u*.94,.52]
   else if(i===16)shot=[-2,80.5,1,31,-.63+s.u*.53,-3]
   else if(wide)shot=harborShot(s.u,portrait)
   else if(i===17)shot=[0,78,0,portrait?16:14,.42-s.u*.49,-1]
   else{
     const retreat=ramp(s.u,.32,.98),v=retreat*retreat*(3-2*retreat)
     shot=[0,78-32*v,0,(portrait?17:13)+116*v,-.07-.49*s.u,-1+38*v]
   }
   if(match)shot=match.shot
   const [x,y,z,extent,az,dy,fov=33]=shot

   cam.aspect=w/h
   cam.fov=match?match.lens:fov
   const dist=(portrait&&!intro&&!match?extent*1.44:extent)/(2*Math.tan(cam.fov*Math.PI/360)*zoom)
   const yaw=az+angle
   if(!ny&&!seaTrip)yard.rotation.y=yaw
   trees.rotation.y=yaw
   cam.position.set(x+Math.sin(yaw)*dist,y+dy,z+Math.cos(yaw)*dist)
   cam.lookAt(x,y,z)
   sail(s,p*156,cam,hold)
   rain(cam,p*156,values.wet.value>0)
   cam.setViewOffset(w,h,match?w*match.offset:portrait?0:-w*(wide?.18:inside?.115:seaTrip||i===3&&s.u<.54?.045:.165),match?0:portrait?h*.115:h*.015,w,h)
   cam.updateProjectionMatrix()
   sun.position.set(-42,y+28,26);sun.target.position.set(0,y,0)
   if(i===0)sun.position.set(-4,7,-5)
   const frustum=inside?1.6:i===0?3:i===11&&s.u>=.63&&s.u<.83?5:i===16&&!match&&s.u<2/3?10:42
   sun.shadow.bias=inside?-.000012:i===0?-.000028:-.00024
   if(sun.shadow.camera.top!==frustum){
     Object.assign(sun.shadow.camera,{left:-frustum,right:frustum,top:frustum,bottom:-frustum})
     sun.shadow.camera.updateProjectionMatrix()
     sun.shadow.normalBias=frustum*.00081
   }
   if(frustum<42){
     sun.target.position.set(x,y,z)
     sun.position.x+=x;sun.position.z+=z
   }
   haze.position.copy(cam.position);haze.position.y=-2
   cam.focus=Math.hypot(dist,dy)
   post?.capture(cam,!!match,inside?0:1)
   renderer.render(scene,cam)
   post?.show()
 }
 return draw
}
