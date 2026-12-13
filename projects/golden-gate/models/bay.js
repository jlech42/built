// Light, terrain and ocean. All distances, including texture scales, are in metres.
import * as T from '../../../engine/renderer/three.js'
import {modelData} from '../../../model-data.js'
import {air,atmosphere} from './atmosphere.js'
import {ocean} from './ocean.js'
import {surfaces} from './surfaces.js'
import {optics} from '../../../engine/renderer/optics.js'
export const daylight=new T.Vector3(.28,.38,.89).normalize()

const earthVS=/* glsl */`
 varying vec3 location, slope;
 attribute vec2 exposure;
 varying vec2 light;
 varying vec4 sunPoint;
 uniform mat4 sunMatrix;
 void main(){
   location=position; slope=normal;light=exposure;
   sunPoint=sunMatrix*vec4(position+normal*.48,1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }
`
const shadow=/* glsl */`
 uniform sampler2D sunMap;
 uniform vec4 shadowBounds;
 varying vec4 sunPoint;
 #include <packing>
 float shadowAt(vec2 xy,float z){
   return step(z-.00017,unpackRGBAToDepth(texture2D(sunMap,xy)));
 }
 float shade(vec3 p){
   if (min(sunPoint.x,sunPoint.y)<.001||max(sunPoint.x,sunPoint.y)>.999||sunPoint.z>1.||sunPoint.z<=0.) return 1.;
   vec2 uv=sunPoint.xy;
   // At the mast the shadow camera sees only a narrow slice of the
   // structure. Fade distant receivers in world space too, or that slice
   // can project as a detached rectangle hundreds of metres out at sea.
   float range=distance(p,shadowBounds.xyz)*shadowBounds.w;
   vec2 s=vec2(.00021+.00062*min(1.,range)*(1.-survey));
   float visibility=.25*(shadowAt(uv+s,sunPoint.z)+shadowAt(uv-s,sunPoint.z)+shadowAt(uv+vec2(-s.x,s.y),sunPoint.z)+shadowAt(uv+vec2(s.x,-s.y),sunPoint.z));
   vec2 edge=min(uv,1.-uv);
   float border=min(edge.x,edge.y);
   float falloff=smoothstep(.025,.23,border)*(1.-smoothstep(.47,1.198,range));
   return mix(1.,visibility,mix(falloff,smoothstep(.003,.086,border),survey));
 }
`
const earthFS=air+shadow+/* glsl */`
 varying vec3 location,slope;
 varying vec2 light;
 uniform sampler2D scrub,outcrop,coast,rocks,bluff,strata;
 uniform float yard;
 vec3 mountainTexture(sampler2D source,vec3 p,vec3 weight){
   return texture2D(source,p.zy).rgb*weight.x+texture2D(source,p.xz).rgb*weight.y+texture2D(source,p.xy).rgb*weight.z;
 }
 void main(){
   vec3 p=location;
   if(p.y<-.03)discard;
   // Temporary excavation seen in the May 1934 Fort Point photograph.
   if(yard>.5){
     vec2 local=mat2(.453596,.891207,-.891207,.453596)*(p.xz-vec2(462.64,23.98));
     if(abs(local.x)<5.3&&abs(local.y)<3.68)discard;
   }
   vec3 n=normalize(slope);
   vec2 uv=p.xz;
   vec3 slopeWeight=pow(abs(n),vec3(4.));
   slopeWeight/=dot(slopeWeight,vec3(1.));
   float rough=field(uv*.000248);
   float hill=field(uv*.0012);
   float small=field(uv*.0039);
   vec3 detail=p/31.+.045*vec3(hill,rough,small);
   vec3 cliff=mountainTexture(coast,detail,slopeWeight);
   vec3 stone=mountainTexture(outcrop,p/69.+.145*rough,slopeWeight);
   vec3 grass=mountainTexture(scrub,p/54.+rough*.197,slopeWeight);
   vec3 nr=mountainTexture(rocks,detail,slopeWeight)*2.-1.;
   float noon=smoothstep(.6,.95,sunlight.y);
   // Keep low thickets separate from the bleached grass of the shoulders.
   // Exposure and slope determine the larger shapes, leaf texture the edges.
   vec2 meadow=(uv*.72+vec2(.48,-.65)*p.y)/217.;
   float brush=texture2D(scrub,meadow).g+field(meadow*.048)*.31+field(uv*.00084)*.29;
   float heath=smoothstep(.366,.594,brush)*smoothstep(.52,.89,n.y);
   float dry=smoothstep(-.46,.59,rough*.66+hill*.5+small*.23+n.z*.34+n.x*.354+grass.g-.403);
   vec3 chaparral=mix(vec3(.189,.219,.123),vec3(.609,.482,.291),dry);
   chaparral*=.237+2.11*grass.g+hill*.31;
   chaparral=mix(chaparral,vec3(.141,.175,.123)*(.51+1.35*grass.g+small),heath*.89);
   chaparral*=.96+.59*field(meadow*.119);
   float beach=1.-smoothstep(.8,6.5,p.y+hill*4.);
   float vein=field(vec2(p.z+p.y*.49+p.x*.12,p.y*.24)/114.);
   float streak=smoothstep(-.29,.21,vein+.65*small+.48*hill-.11);
   vec3 rock=mix(stone*vec3(.93,.967,1.),cliff*vec3(1.22,1.31,1.634),.53+small*.86);
   rock*=.75+.63*streak;
   rock*=.92+rough*.52;
   float wall=1.-smoothstep(.61,.924,n.y+hill*.37+small*.51+rough*.25);
   float weight=max(wall,beach);
   // Exposed, folded cliffs at Lime Point, projected along their bedding.
   float fault=field(uv*.00068)*.85;
   vec2 cliffUV=vec2(.61*p.x+p.z-.24*p.y,p.y*.87+.35*p.z-.13*p.x);
   vec2 seam=cliffUV/42.+vec2(.084,.132)*fault;
   vec3 face=texture2D(bluff,seam).rgb;
   vec2 bedding=texture2D(strata,seam).xy*2.-1.;
   float block=texture2D(bluff,cliffUV/111.+.087*rough).g;
   float steep=(1.-smoothstep(.46,.917,n.y+fault*.41))*(1.-smoothstep(139.,290.,p.y));
   float lime=(1.-smoothstep(-1310.,-1098.,p.x))*smoothstep(-2050.,-1670.,p.x)*smoothstep(-117.,12.,p.z);
   float exposed=steep*.345+lime*.649*(1.-smoothstep(96.,157.,p.y+fault*35.));
   float fold=field(cliffUV*vec2(.0016,.00047)+.011*hill);
   float split=1.-smoothstep(.0,.056,abs(fold+.14*small+.041*rough));
   vec3 shale=mix(vec3(.297,.301,.298),vec3(.544,.499,.414),clamp(.476+rough*1.43+hill*.595,0.,1.));
   shale*=clamp(.873+2.81*(face.g-.267)+1.66*(block-.258)+.61*(cliff.g-.24)+.35*fold,.267,1.753);
   shale*=1.-.226*split*clamp(1.-rough,.33,1.);
   vec3 c=mix(mix(chaparral,rock,weight),shale,exposed);
   // The January 1934 aerial shows a narrow band of pale beach between
   // the projecting rocks west of the new Marin footings.
   float cove=smoothstep(64.,95.,p.z)*(1.-smoothstep(194.,243.,p.z))*lime;
   float beachFace=cove*smoothstep(.51,.824,n.y)*(1.-smoothstep(2.87,4.71,p.y+small));
   float wet=1.-smoothstep(.41,2.15,p.y+small*.74);
   c*=1.-.43*wet;
   vec3 surfaceNormal=normalize(cross(dFdx(p),dFdy(p)));
   n=normalize(mix(n,surfaceNormal,.065+.144*exposed));
   vec3 tangent=normalize(cross(abs(n.y)>.97?vec3(.0,.0,1.):vec3(.0,1.,.0),n));
   vec3 across=cross(n,tangent);
   vec2 bump=mix(nr.xy,bedding+nr.xy*.38,exposed);
   vec3 faceN=normalize(n+(bump.x*tangent+bump.y*across)*(.28+weight*.679+exposed*.447));
   float diffuse=max(dot(faceN,sunlight),0.);
   float sunbreak=field(uv*.000127+vec2(elapsed*.00008,.17))+.33*field(uv*.00055);
   float cloud=mix(.389,1.,smoothstep(-.193,.096,sunbreak));
   // DEM self-shadow was baked for low western light. Its occlusion term
   // remains valid in the eastern spring light and high survey sun.
   float west=smoothstep(.02,.75,sunlight.z);
   float sunVisible=(1.-light.y*.918*west)*shade(location);
   vec3 indirect=vec3(.33,.383,.437)*(.489+.618*light.x)*(.864+.151*n.y);
   indirect+=vec3(.110,.117,.119)*noon+vec3(.087,.071,.054)*exposed;
   indirect*=1.-.11*springLight();
   vec3 direct=mix(vec3(1.136,.961,.744),vec3(1.096,.961,.841),exposed);
   direct*=diffuse*cloud*sunVisible*(1.-weather*.716)*(1.-.345*noon);
   c*=(indirect+direct)*mix(.759,1.069,smoothstep(.45,.94,light.x));
   c+=vec3(.009,.017,.03);
   vec3 sand=vec3(.611,.559,.466)*(.655+stone.g*.66+small*.32)*(1.-.48*wet);
   c=mix(c,sand*(.86+.27*diffuse),beachFace);
   float apron=1.-smoothstep(1.,8.,abs(p.y-3.88));
   apron*=smoothstep(312.,341.,p.x)*(1.-smoothstep(465.,524.,p.x))*(1.-smoothstep(32.,45.,p.z))*smoothstep(-118.,-90.,p.z);
   if(apron>.01){
     vec3 dirt=texture2D(outcrop,uv/5.8).rgb;
     float gravel=texture2D(coast,uv/2.71).g;
     float tire=1.-smoothstep(.088,.19,abs(abs(uv.x*.434+uv.y*.901-207.24)-.71));
     vec3 crushed=vec3(.63,.54,.439)*(.571+dirt.r*.72+gravel*.644+hill*.31+small*.38-tire*.105);
     c=mix(c,crushed*(.71+vec3(.43,.38,.311)*diffuse*shade(location)),apron*(.52+.427*yard));
   }
   float lum=dot(c,vec3(.25,.60,.15));
   c/=1.+(.29+.62*noon)*max(0.,lum-.39);
   gl_FragColor=vec4(atmosphere(c,p),1.);
 }
`
function ground(buffer){
 const [nx,nz]=new Uint16Array(buffer,0,2),n=nx*nz
 const xs=new Int16Array(buffer,4,nx),zs=new Int16Array(buffer,4+2*nx,nz)
 const off=4+2*(nx+nz),hs=new Int16Array(buffer,off,n)
 const ao=new Uint8Array(buffer,off+n*2,n),shade=new Uint8Array(buffer,off+n*3,n)
 const pos=new Float32Array(n*3),exposure=new Uint8Array(n*2),indices=[]
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const k=j*nx+i
   pos[3*k]=xs[i];pos[3*k+1]=hs[k]/32;pos[3*k+2]=zs[j]
   exposure[2*k]=ao[k];exposure[2*k+1]=shade[k]
   if(i<nx-1&&j<nz-1&&Math.max(hs[k],hs[k+1],hs[k+nx],hs[k+nx+1])>-2){
     const a=k,b=k+nx,c=b+1,d=k+1
     if(Math.abs(hs[a]-hs[c])<Math.abs(hs[b]-hs[d]))indices.push(a,b,c,a,c,d)
     else indices.push(a,b,d,b,c,d)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3))
 g.setAttribute('exposure',new T.BufferAttribute(exposure,2,true))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function landscape(scene,renderer,light,refresh){
 const keyLight=light.intensity
 const loader=new T.TextureLoader(),pending=[]
 const textures={}
 function map(id,wrap=T.RepeatWrapping){
   let done
   pending.push(new Promise(res=>done=res))
   const t=loader.load('bay/'+id+'.webp',()=>{done();refresh()},()=>{},()=>{done()})
   t.wrapS=t.wrapT=wrap;t.anisotropy=4
   textures[id]={value:t}
 }
 // The main bridge has no stills mode. Retry the checked original if the
 // compressed transfer fails, before constructing any mesh or texture.
 async function binary(name){
   const path='bay/'+name+'.bin'
   if(typeof DecompressionStream!=='function')return modelData(path,false)
   try{return await modelData(path)}
   catch{return modelData(path,false)}
 }
 function dataset(id,file,x,y,format){
   let holder=textures[id]={value:null}
   return binary(file).then(b=>{
     let t=new T.DataTexture(new Uint8Array(b),x,y,format)
     t.wrapS=t.wrapT=id==='waves'?T.RepeatWrapping:T.ClampToEdgeWrapping
     t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
     t.needsUpdate=true;holder.value=t;refresh()
   })
 }
 // Hold the DEM only until the lift samples its own coordinate grid.
 let terrain
 const coast=binary('ridges').then(buffer=>{
   const mesh=new T.Mesh(ground(buffer),new T.ShaderMaterial({uniforms:u,vertexShader:earthVS,fragmentShader:earthFS}))
   terrain=buffer
   // Three allocates the shadow map immediately before drawing the first
   // reflection. Bind at draw time so a fresh archive view and a reverse
   // seek see the same shadowed cliff, including its reflection in the bay.
   mesh.onBeforeRender=()=>{u.sunMap.value=light.shadow.map?.texture||null}
   scene.add(mesh);refresh()
 })
 pending.push(coast,dataset('waves','swell',512,512,T.RGBAFormat),dataset('shore','shore',1200,960,T.RedFormat))
 for(let id of ['clouds','scrub','coast','outcrop','rocks','bluff','strata','steel','concrete','timber'])map(id)
 const target=new T.WebGLRenderTarget(300,200,{depthBuffer:true})
 const u={...textures,
   sunlight:{value:daylight},survey:{value:0},weather:{value:0},storm:{value:0},yard:{value:0},augustFog:{value:0},mayFog:{value:0},elapsed:{value:0},reflection:{value:target.texture},
   fromClip:{value:new T.Matrix4()},sunMatrix:{value:light.shadow.matrix},sunMap:{value:null},shadowBounds:{value:new T.Vector4()},
   wake:{value:Array.from({length:6},()=>new T.Vector4(0,0,0,1))}
 }
 const airPass=atmosphere(u)
 renderer.domElement.addEventListener('webglcontextlost',()=>{
   target.dispose()
   airPass.dispose()
 })
 const water=ocean(scene,u,shadow)
 const mirror=new T.PerspectiveCamera(),bottom=new T.Matrix4().makeScale(1,-1,1)
 mirror.matrixAutoUpdate=false
 const post=optics(renderer,{film:true})
 const plume=exhaust(scene,u)
 const walk={value:0}, finish=surfaces(u,walk,air)
 function view(camera,t,seconds,boats,match,steam){
   u.survey.value=match?1:0
   walk.value=seconds
   u.elapsed.value=seconds
   u.weather.value=.045+.86*Math.exp(-(((t-7.5)*1.07)**2))+.34*Math.exp(-(((t-26)*.47)**2))+.23*Math.exp(-(((t-34)*.28)**2))
   u.augustFog.value=Math.exp(-(((t-7.45)*2.22)**2))
   u.storm.value=Math.exp(-(((t-10.061)*5.6)**2))+.84*Math.exp(-(((t-11.43)*2.28)**2))
   u.weather.value=Math.max(u.weather.value,.774*u.storm.value)
   u.mayFog.value=t>=52.84&&t<52.87&&!match?1:0
   u.weather.value+=.611*u.mayFog.value
   light.intensity=keyLight*(1.-u.weather.value*.738)
   plume(t,seconds,steam,!!match)
   u.yard.value=t>=6.44&&t<17.27?1:0
   u.shadowBounds.value.copy(light.target.position).setW(1/Math.max(1,light.shadow.camera.right))
   water.update(t)
   u.wake.value.forEach((v,i)=>{const b=boats[i];if(match||!b||b.start>t||b.end<=t)v.z=0
     else v.set(b.motion.v[0],b.motion.v[2],b.scale,b.direction)})
   u.fromClip.value.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse)
   airPass.update(camera,seconds)
   // Mirror the complete camera, including its lens shift, in the tidal plane.
   mirror.matrix.copy(bottom).multiply(camera.matrixWorld).multiply(bottom)
   mirror.projectionMatrix.copy(bottom).multiply(camera.projectionMatrix).multiply(bottom)
   mirror.matrixWorldNeedsUpdate=true
   water.sea.visible=false
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
   renderer.render(scene,mirror)
   if(light.shadow.map)u.sunMap.value=light.shadow.map.texture
   water.sea.visible=true
   airPass.integrate(renderer)
   post.capture(camera,match)
   airPass.sky(renderer);renderer.render(scene,camera)
   post.show()
 }
 function takeRidges(){
   const buffer=terrain
   terrain=null
   return buffer
 }
 return {finish,view,walk,takeRidges,uniforms:u,resize:(w,h)=>target.setSize(Math.round(w),Math.round(h)),ready:Promise.all(pending)}
}

// Wind-bent exhaust. The age of every wisp is a function of the playhead,
// so pausing and winding backwards also freezes and rewinds the air.
function exhaust(scene,uniforms){
 const batch=37,max=batch*8
 const base=new T.PlaneGeometry(1,1)
 const g=new T.InstancedBufferGeometry().copy(base)
 const pos=new T.InstancedBufferAttribute(new Float32Array(4*max),4).setUsage(T.DynamicDrawUsage)
 const life=new T.InstancedBufferAttribute(new Float32Array(3*max),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('plume',pos);g.setAttribute('age',life)
 const mesh=new T.Mesh(g,new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms,
   vertexShader:`
     attribute vec4 plume;attribute vec3 age;
     varying vec2 vUv;
     varying vec3 site,life;
     void main(){
       vUv=uv-.5;life=age;site=plume.xyz;
       vec4 p=viewMatrix*vec4(plume.xyz,1.);
       p.xy+=position.xy*plume.w;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:air+`
     varying vec2 vUv;
     varying vec3 site,life;
     void main(){
       vec2 uv=vUv*.147+vec2(life.y,life.x*.112);
       float f=field(uv)+.54*field(uv*2.67)+.26*field(uv*5.4);
       float skirt=1.-smoothstep(.028,.469,length(vUv)+f*.287);
       float alpha=skirt*clamp(.215+f*.297,.028,.36)*(1.-smoothstep(.019,.967,life.x));
       vec3 ash=mix(vec3(.116,.112,.108),vec3(.352,.368,.374),smoothstep(.0,.89,life.x));
       vec3 c=mix(ash,vec3(.673,.679,.674),life.z);
       gl_FragColor=vec4(atmosphere(c+f*.147,site),alpha);
     }`
 }))
 mesh.frustumCulled=false;scene.add(mesh)
 return (t,time,emitters,survey)=>{
   let n=0
   for(let i=0;i<emitters.length;i++){
     const {motion,x,y,z,s,start,end}=emitters[i]
     if(t<start||t>=end||survey&&motion?.vessel)continue
     const m=motion?.v||[0,0,0]
     const [vx,vz]=motion?.rate||[0,0]
     for(let j=0;j<batch;j++){
       // Emit in the vessel's wake, then let the westerly wind carry the
       // exhaust. The eddy field is keyed to the original emission time.
       const cycle=6.45
       const a=j===0?0:((j+time*(batch-1)/cycle+i*8.17)%(batch-1))/(batch-1)
       const age=cycle*a,phase=1.78*(time-age)+i*4.31
       const eddy=Math.sin(phase)+.57*Math.sin(phase*2.41)
       const width=s*(2.45+21.5*a)*(1.+.152*eddy)
       pos.setXYZW(n,x+m[0]+age*(-.92-vx)+eddy*s*a*2.4,
         y+m[1]+s*(.21+12.88*(1.-Math.exp(-a*3.34))+a*(eddy*2.58+2.7)),
         z+m[2]-age*(vz+2.75)+Math.cos(phase*.76)*a*s*1.81,width)
       life.setXYZ(n,a,j*.071+i*.126,motion?.vessel?0:1);n++
     }
   }
   g.instanceCount=n
   pos.needsUpdate=life.needsUpdate=true;mesh.visible=n>0
 }
}
