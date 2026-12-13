import {optics} from '../../../engine/renderer/optics.js'
import {grove} from './grove.js'
import {weather,curtain,rig} from './finish.js'
import {wardrobe} from '../../../library/workers/people.js'
import * as T from '../../../engine/renderer/three.js'
import * as site from './site.js'
import {surface} from './surface.js'
import {stage,ramp,stoneSeat} from '../construction/sequence.js'

export async function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const post=renderer.capabilities.isWebGL2?optics(renderer,{film:true}):null
 const paper=new T.Color(0x465361)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.16,1800)
 const [buf,sky,stoneTex,grain,grass]=await Promise.all([
   fetch('statue-of-liberty/copper.bin').then(r=>r.arrayBuffer()),
   new T.TextureLoader().loadAsync('bay/clouds.jpg'),
   ...['concrete','timber','scrub'].map(async name=>{
     const map=await new T.TextureLoader().loadAsync('bay/'+name+'.jpg')
     map.wrapS=map.wrapT=T.RepeatWrapping
     return map
   })
 ])
 sky.colorSpace=T.SRGBColorSpace
 sky.mapping=T.EquirectangularReflectionMapping
 scene.background=scene.environment=sky
 scene.fog=new T.FogExp2(0xaba5a0,.0022)
 const sun=new T.DirectionalLight(0xffdfac,3.1)
 scene.add(sun,sun.target,new T.HemisphereLight(0xfff5e6,0x9f724e,.99))
 const rim=new T.DirectionalLight(0xffe6cb,3)
 rim.position.set(18,9,-28);scene.add(rim)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:42,bottom:-42,near:1,far:164})
 sun.shadow.normalBias=.035
 sun.shadow.bias=-.00024
 const clothes=wardrobe()
 const people=site.visitors(clothes.coat)
 const animateLift=rig(scene,clothes.coat)
 const trees=grove(),brush=grove(true),park=site.exhibition(),pier=site.pier(),anchors=site.anchors(),veil=curtain()
 const crane=site.traveler()
 scene.add(brush,trees,park,pier,anchors,veil,crane)
 const apron=new T.Mesh(new T.BoxGeometry(11.9,.26,11.9),new T.MeshStandardMaterial({color:0x978673}))
 scene.add(apron)
 const winch=site.capstan()
 const block=new T.Mesh(new T.BoxGeometry(1.36,.60,.99),new T.MeshStandardMaterial({color:0xc1b29c}))
 const winchCable=new T.Mesh(new T.CylinderGeometry(.04,.04,1,8),new T.MeshStandardMaterial({color:0x302c29}))
 const crew=new T.InstancedMesh(clothes.coat,new T.MeshStandardMaterial({vertexColors:true}),5)
 const posture=new T.Object3D()
 for(let k=0;k<5;k++){
   posture.position.set(k%2?1.55:-1.7,.1,4.75-k*1.8)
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
 const harbor=site.harbor()
 scene.add(harbor)
 const {mesh,values}=surface(buf)
 const surfaceProgram=mesh.material.onBeforeCompile
 const waiting=[1,2].map(part=>{
   const spare=new T.Mesh(mesh.geometry,mesh.material.clone())
   spare.material.onBeforeCompile=shader=>{
     surfaceProgram(shader)
     shader.uniforms.part={value:part}
   }
   spare.material.customProgramCacheKey=()=> 'spare'
   scene.add(spare);return spare
 })
 const pylon=site.pylon(),scaffold=site.scaffold(),pedestal=site.pedestal(),fort=site.fort(),yard=site.yard(),ship=site.ship(),crates=site.crates()
 for(const m of [yard,fort,scaffold,ship,pedestal,crates,pylon])m.castShadow=m.receiveShadow=true
 mesh.receiveShadow=true
 const island=new T.Mesh(new T.CylinderGeometry(78,84,5,55),new T.MeshStandardMaterial({color:0x716846}))
 island.scale.z=.8; island.position.y=-2.4
 island.receiveShadow=true
 weather(island,grass,.042,1.2)
 for(const obj of [pedestal,fort,yard,apron,park])weather(obj,stoneTex,.16,.98)
 for(const obj of [sheds,pier,crates,ship,scaffold])weather(obj,grain,.25,.88)
 for(const m of [pedestal,pylon,scaffold])m.material.clipShadows=true
 // Atmospheric horizon joins the water to the sky panorama.
 const haze=new T.Mesh(new T.SphereGeometry(980,40,20),new T.ShaderMaterial({
   transparent:true,side:T.BackSide,depthWrite:false,
   vertexShader:`varying float h;void main(){h=position.y/980.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying float h;void main(){gl_FragColor=vec4(.67,.66,.65,1.-smoothstep(0.,.18,h));}`
 }))
 scene.add(haze)
 const sea=new T.Mesh(new T.PlaneGeometry(2600,2600),new T.ShaderMaterial({
 uniforms:{time:{value:0},sunset:{value:sky}},
 vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec3 p;uniform float time;uniform sampler2D sunset;
 float noise(vec2 p){return fract(sin(dot(p,vec2(43.32,121.12)))*1513.3);}
 float n(vec2 p){vec2 i=floor(p),f=smoothstep(0.,1.,fract(p));return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),mix(noise(i+vec2(0,1)),noise(i+1.),f.x),f.y);}
 void main(){
 vec3 v=normalize(cameraPosition-p);float d=distance(p,cameraPosition);
 vec2 q=p.xz*vec2(.42,2.4);
 float a=n(q+time*.35)*.64+n(q*.28-time*.19)*.36;
 float b=n(q*3.+time)*.25+a;
 float spark=pow(max(0.,1.-abs(v.x-.32)*1.4),9.)*smoothstep(.65,1.,b);
 vec3 c=mix(vec3(.11,.21,.245),vec3(.51,.61,.63),a*.67+.24*(1.-v.y))+spark*vec3(1.,.78,.45);
 vec2 uv=vec2(.5+atan(-v.z,-v.x)*.15915,.5+asin(clamp(v.y,0.,1.))*.3183);
 vec3 reflection=texture2D(sunset,uv+vec2(a-.5,b-.625)*.045).rgb;
 c=mix(c,reflection,.25+.23*pow(1.-v.y,3.));
 c+=vec3(.91,.69,.43)*smoothstep(.78,.95,b)*exp(-abs(v.x-.05)*7.);
 gl_FragColor=vec4(mix(c,vec3(.67,.66,.65),smoothstep(90.,700.,d)),1.);}`
 }))
 sea.rotation.x=-Math.PI/2
 const stand=new T.Mesh(new T.CylinderGeometry(5,5.4,2,32),new T.MeshStandardMaterial({color:0x967b62}))
 const iron=new T.Plane(new T.Vector3(0,-1,0),0),stone=iron.clone(),staging=iron.clone()
 renderer.localClippingEnabled=true
 pylon.material.clippingPlanes=[iron];pedestal.material.clippingPlanes=[stone]
 const section=new T.Plane(new T.Vector3(0,0,-1),-2.65)
 scene.add(sea,mesh,pylon,scaffold,pedestal,fort,island,yard,ship,crates,stand)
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
 let width,height
 function draw(p,intro,angle,cut,zoom=1,match=false){
   const w=match?match.width:canvas.clientWidth,h=match?1024:canvas.clientHeight,portrait=w/h<.9
   if(w!==width||h!==height){
     width=w;height=h;renderer.setPixelRatio(match?1:Math.min(devicePixelRatio,1.75,1900/w));renderer.setSize(w,h,false)
   }
   const s=stage(intro?1:p),{i,ny,paris,t}=s
   const base=ny?site.plinth:0
   const isolated=i===1||i===2,seaTrip=i===7
   mesh.visible=i===0||isolated||paris||i>=13
   mesh.position.set(0,base,0)
   if(paris)mesh.position.y=.18
   values.skin.value=i===0?1:s.skin
   values.cut.value=cut&&i>=3?1:0
   values.part.value=i===1?1:i===2?2:0
   pylon.visible=s.frame>0&&(s.skin<.97||cut)
   pylon.position.y=base
   iron.constant=base+s.frame*41.5
   pier.visible=brush.visible=ny
   winch.visible=winchCable.visible=i===10
   block.visible=i>=10
   crew.visible=i===10||i===11
   crew.position.y=winch.position.y=site.plinth
   const drop=i===10?3.3*(1-ramp(s.u,.03,stoneSeat))**2:0
   block.position.set(.6875,site.plinth-.30+drop,5.5)
   winchCable.scale.y=6-drop
   winchCable.position.set(.68,site.plinth+3+drop/2,5.5)
   park.visible=trees.visible=i===2
   veil.visible=s.veil>0
   veil.position.y=base+34.5-3.4*s.veil
   veil.scale.y=s.veil
   anchors.visible=i===9
   pedestal.material.clippingPlanes=i===9?[stone,section]:[stone]
   apron.visible=ny&&i!==9&&i!==10
   apron.position.y=base*s.base-.12
   for(const part of waiting)part.visible=paris&&t<1882.82
   waiting[0].rotation.z=.1
   waiting[0].position.set(1.5,-26.4,11)
   waiting[1].position.set(-5,-28.5,14)
   waiting[1].rotation.y=.8
   scene.fog.density=i===18?.0031:i===2?.012:paris||i===1?.0045:.0018
   sun.intensity=i===18?1.26:3.1
   scene.backgroundBlurriness=i===18?.15:0
   scaffold.visible=s.scaffold>.01
   scaffold.material.clippingPlanes=[staging];staging.constant=45*s.scaffold
   crane.visible=paris&&t<1882.82
   if(crane.visible)staging.constant=29
   scaffold.scale.set(.86,1,.86)
   trees.rotation.y=0
   pedestal.visible=fort.visible=island.visible=ny
   stone.constant=s.base*base
   anchors.material.clippingPlanes=[stone]
   yard.visible=!ny&&!seaTrip&&i>0
   sheds.visible=paris
   yard.rotation.y=0
   harbor.visible=ny
   sea.visible=ny||seaTrip
   sea.position.y=seaTrip?0:-2.2
   sea.material.uniforms.time.value=p*156
   harbor.rotation.y=p*.38
   people.visible=stand.visible=isolated
   if(isolated){
     mesh.position.set(...(i===2?[0,-26.85,0]:[5.7,-26,-2.7]))
     stand.position.y=1.1
   }
   ship.visible=seaTrip||i===8
   ship.position.set(seaTrip?0:-93,sea.position.y,seaTrip?0:-22)
   crates.visible=seaTrip||i===6||i===8
   crates.position.set(...(seaTrip?[0,3.1,1]:ny?[0,.2,52]:[0,0,11]))
   animateLift(s,base)
   // Focus point, vertical extent, azimuth and camera elevation relative to focus.
   let shot
   scene.background=i===0?paper:sky
   haze.visible=i!==0
   mesh.material.color.setHex(i===0?0xe5dabf:0xd78854)
   mesh.material.metalness=i===0?.05:.51
   if(intro)shot=[-.4,base+31,0,portrait?56:45,-.33,-6]
   else if(i===0)shot=[0,23,0,62,-.26+ramp(t,1875,1876.5)*.58,-1]
   else if(i===1)shot=[0,10,0,28,-.58+p*4,1]
   else if(i===2)shot=[0,5,0,portrait?19:14,-.45+ramp(t,1878.45,1881)*.68,0]
   else if(paris){
     shot=[0,21,0,62,.28-ramp(t,1881,1885)*.7,4]
     if(i===6)shot=[0,14,0,51,.15,4]
     if(i===4)shot=[0,24,0,55,-.43+ramp(t,1883,1884.51)*.43,6]
   }
   else if(seaTrip)shot=[0,8,0,portrait?90:55,.48-ramp(t,1885.37,1885.458)*.9,9]
   else if(i===8)shot=[0,18,0,84,.6-ramp(t,1885.458,1886.28)*.37,36]
   else if(i===9)shot=[0,32,0,45,-.26+s.u*.42,4]
   else if(i===10)shot=[0,47,2,17,.58-s.u*.46,6]
   else if(i===11)shot=[0,49+16*s.u,0,29,-.46+s.u*.78,5]
   else if(i===12)shot=[-3.2,72+8*s.u,1,26,.98-s.u*.55,1]
   else if(i===13)shot=[0,50+43*s.skin,3,37,-.85+s.u*.36,2]
   else if(i===14)shot=[0,54+43*s.skin,2,44,-.46+s.u*.92,7]
   else if(i===15)shot=[-1,53+39*s.skin,1,39,.49-s.u*.75,4]
   else if(i===16)shot=[-4.3,85,3,24,-.63+s.u*.53,-3]
   else if(i===17)shot=[0,78,0,21,.42-s.u*.49,-1]
   else{
     const retreat=ramp(s.u,.28,.96),v=retreat*retreat*(3-2*retreat)
     shot=[0,78-32*v,0,21+116*v,-.07-.37*s.u,-1+12*v]
   }
   if(match)shot=match.shot
   const [x,y,z,extent,az,dy]=shot

   cam.aspect=w/h
   cam.fov=match?match.lens:33
   const dist=(portrait&&!intro&&!match?extent*1.44:extent)/(2*Math.tan(cam.fov*Math.PI/360)*zoom)
   const yaw=az+angle
   if(!ny&&!seaTrip)yard.rotation.y=yaw
   trees.rotation.y=yaw
   cam.position.set(x+Math.sin(yaw)*dist,y+dy,z+Math.cos(yaw)*dist)
   cam.lookAt(x,y,z)
   cam.setViewOffset(w,h,match?w*match.offset:portrait?0:-w*.165,match?0:portrait?h*.115:h*.015,w,h)
   cam.updateProjectionMatrix()
   sun.position.set(-42,y+28,26);sun.target.position.set(0,y,0)
   haze.position.copy(cam.position);haze.position.y=-2
   cam.focus=Math.hypot(dist,dy)
   post?.capture(cam,!!match)
   renderer.render(scene,cam)
   post?.show()
 }
 return draw
}
