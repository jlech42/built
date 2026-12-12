// Light, terrain and ocean. All distances, including texture scales, are in metres.
import * as T from '../../../engine/renderer/three.js'
import {reflectPaint} from '../../../library/vehicles/cars.js'
import {walking} from '../../../library/workers/people.js'
import {optics} from '../../../engine/renderer/optics.js'
export const daylight=new T.Vector3(.28,.38,.89).normalize()

const air=/* glsl */`
 uniform vec3 sunlight;
 uniform float weather, elapsed, survey, mayFog, augustFog, storm;
 uniform sampler2D waves;
 float grain(vec2 p) {
   return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;
 }
 float field(vec2 p) {return texture2D(waves,p).b-.5;}
 float warm(vec3 dir){return pow(max(0.,dot(sunlight,dir)),4.);}
 vec3 horizon(vec3 dir){
   float a=warm(dir);
   return mix(mix(vec3(.716,.705,.723),vec3(1.,.805,.603),a),vec3(.693,.706,.724),weather*.85);
 }
 // A low bank of ocean fog clips the outer ridges to the west. Integrate
 // density at the entrance to the layer so it has parallax across shots.
 vec3 marineLayer(vec3 c,vec3 dir,float d){
   if(survey>.5||weather>.85||mayFog>.5)return c;
   if(dir.x>-.23||cameraPosition.x< -1500.)return c;
   float t=(-1760.-cameraPosition.x)/dir.x;
   if(t<85.||t>d+366.)return c;
   vec3 q=cameraPosition+dir*t;
   if(q.y<61.||q.y>455.||q.z< -420.)return c;
   vec2 p=vec2(q.z+elapsed*.72,q.y);
   float drift=field(p*vec2(.000075,.00034)+vec2(.03,-.228));
   float cloud=field(p*vec2(.000233,.00042)+vec2(.26,.14))*1.23+field(p*vec2(.00054,.00071))*.72+field(p*.00192)*.32+field(p*.0044)*.17;
   float height=(q.y-208.-drift*177.)/108.;
   float amount=1.-smoothstep(.03,1.05,abs(height)*.92-cloud*.99);
   float depth=smoothstep(t-385.,t+104.,d)*smoothstep(-390.,380.,q.z)*smoothstep(61.,149.,q.y);
   vec3 fog=mix(vec3(.326,.352,.424),vec3(1.,.807,.698),clamp(.385+height*.59+cloud*.52,0.,1.));
   return mix(c,fog,amount*depth*.95);
 }
 vec3 atmosphere(vec3 c,vec3 p){
   vec3 diff=p-cameraPosition;
   float d=length(diff);
   vec3 dir=diff/max(.01,d);
   float h=abs(p.y);
   float mist=.000118*d;
   float low=exp(-h*.007);
   float marine=exp(-.000071*pow(abs(h-115.),2.));
   float w=field(p.xz*.000128+elapsed*.0003);
   float strata=.47+w+field(p.xz*.00043-elapsed*.0005)*.53;
   float fog=mist*(1.+low*.38+weather*2.7+max(0.,strata)*marine*.76);
   fog+=smoothstep(1380.,5400.,d)*(.16+marine*.43)*strata;
   fog+=weather*(.55+strata)*smoothstep(20.,660.,d)*low;
   fog+=augustFog*smoothstep(10.,145.,d)*(.00193+.00117*strata)*d*(.84+low*.16);
   fog*=mix(1.,.32,survey);
   vec3 airColor=mix(vec3(.454,.496,.579),horizon(dir),smoothstep(0.,6700.,d)*.96+.30*warm(dir));
   airColor=mix(airColor+weather*.055,vec3(.721,.725,.743),augustFog);
   // The pedestrian reel shows a bank of fog around the first portal.
   // Density falls away at the top of the layer and in the foreground.
   float veil=mayFog*(1.-.4*smoothstep(236.,540.,p.y))*smoothstep(0.,31.,d);
   fog+=veil*max(0.,d-15.)*(.0087+.0019*strata);
   airColor=mix(airColor,vec3(.769,.797,.833)+.025*w,veil*.94);
   c=mix(c,airColor,clamp(1.-exp(-fog),0.,.993));
   c=marineLayer(c,dir,d);
   return c+grain(gl_FragCoord.xy)*.017;
 }
`
const skyVS=/* glsl */`
 varying vec3 ray;
 uniform mat4 fromClip;
 void main(){
   vec4 pos=fromClip*vec4(position.xy,.5,1.);
   ray=pos.xyz;
   gl_Position=vec4(position.xy,1.,1.);
 }
`
const skyFS=air+/* glsl */`
 varying vec3 ray;
 uniform sampler2D clouds;
 void main(){
   vec3 d=normalize(ray);
   vec2 uv=vec2(atan(d.z,d.x)*.159155+.4185,.504+asin(clamp(max(d.y,0.),0.,1.))*.363);
   vec3 photo=textureLod(clouds,uv+vec2(elapsed*.000042,0.),.54).rgb;
   float gray=dot(photo,vec3(.299,.58,.121));
   vec3 color=mix(vec3(gray),photo,.75);
   color=color*vec3(.97,.873,.916)+vec3(.061,.047,.058);
   float border=smoothstep(-.002,.097,d.y);
   color=mix(horizon(d),color,border);
   color+=vec3(1.,.6,.27)*warm(d)*.207;
   color+=vec3(.146,.076,.05)*smoothstep(.54,.99,gray);
   color=marineLayer(color,d,25000.);
   color=mix(color,vec3(.78,.798,.821),mayFog*(.97-.53*smoothstep(.015,.68,d.y)));
   color=mix(color,vec3(.728,.744,.763),max(weather*.86,augustFog*.96));
   gl_FragColor=vec4(color+grain(gl_FragCoord.xy)*.013,1.);
 }
`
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
 varying vec4 sunPoint;
 #include <packing>
 float shadowAt(vec2 xy,float z){
   return step(z-.00031,unpackRGBAToDepth(texture2D(sunMap,xy)));
 }
 float shade(){
   if (min(sunPoint.x,sunPoint.y)<.001||max(sunPoint.x,sunPoint.y)>.999||sunPoint.z>1.||sunPoint.z<=0.) return 1.;
   vec2 uv=sunPoint.xy;
   vec2 s=vec2(.00018);
   float visibility=.25*(shadowAt(uv+s,sunPoint.z)+shadowAt(uv-s,sunPoint.z)+shadowAt(uv+vec2(-s.x,s.y),sunPoint.z)+shadowAt(uv+vec2(s.x,-s.y),sunPoint.z));
   vec2 edge=min(uv,1.-uv);
   return mix(1.,visibility,smoothstep(.003,.096,min(edge.x,edge.y)));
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
   float d=distance(p,cameraPosition);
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
   float dry=smoothstep(-.43,.46,rough*.62+hill*.42+small*.32+n.z*.48+n.x*.335+grass.g-.38);
   vec3 chaparral=mix(vec3(.179,.245,.145),vec3(.716,.523,.294),dry);
   chaparral*=.42+1.69*grass.g+hill*.39;
   // Short, drier grass between the thickets. Preserve the reading of the
   // folds of the hills instead of clipping the sun-facing slopes to white.
   chaparral=mix(chaparral,vec3(.46,.388,.274)*(.31+grass.g*1.5+small*.75),noon*.52);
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
   vec2 seam=cliffUV/52.+vec2(.072,.16)*fault;
   vec3 face=texture2D(bluff,seam).rgb;
   vec3 strataNormal=texture2D(strata,seam).xyz*2.-1.;
   vec3 block=texture2D(bluff,cliffUV/125.+.14*rough).rgb;
   float riverRock=mix(face.g,block.g,.54);
   float steep=(1.-smoothstep(.39,.918,n.y+fault*.41))*(1.-smoothstep(139.,290.,p.y));
   float nearCliff=(1.-smoothstep(-1310.,-1098.,p.x))*smoothstep(-2470.,-1780.,p.x)*smoothstep(-117.,12.,p.z);
   float exposed=steep*.41+nearCliff*.57*(1.-smoothstep(96.,145.,p.y+fault*52.));
   vec3 shale=mix(vec3(.667,.695,.76),vec3(1.37,1.12,.86),clamp(.47+rough*1.75+hill*.718,0.,1.));
   shale*=vec3(.45,.434,.468)*(.976+4.33*(riverRock-.292)+.67*(cliff.g-.229));
   vec3 c=mix(chaparral,rock,weight);
   c=mix(c,shale,exposed);
   nr=mix(nr,strataNormal,exposed*.93);
   float wet=1.-smoothstep(.36,2.6,p.y+small*1.4);
   c*=1.-.36*wet;
   vec3 surfaceNormal=normalize(cross(dFdx(p),dFdy(p)));
   n=normalize(mix(n,surfaceNormal,.073+.146*exposed));
   n=normalize(n+vec3(nr.x,small*.48+nr.y*exposed,nr.y)*(.31+weight*.51));
   float diffuse=max(dot(n,sunlight),0.);
   float strataes=clamp(.99+1.27*field(uv*.000059+vec2(elapsed*.0001,.17)),.42,1.);
   vec3 indirect=vec3(.357,.406,.523)*(.51+light.x*.61)*(.88+n.y*.13);
   vec3 direct=vec3(1.25,.974,.699)*diffuse*strataes*(1.-light.y*(.90-.69*noon))*(1.-weather*.78)*shade();
   direct*=1.-.33*noon;
   c*=mix(indirect+direct,vec3(.764,.722,.729)+direct*.29,exposed*.67);
   c*=mix(.775,1.06,smoothstep(.45,.94,light.x));
   c+=vec3(.009,.017,.03);
   float apron=1.-smoothstep(1.,8.,abs(p.y-3.88));
   apron*=smoothstep(312.,341.,p.x)*(1.-smoothstep(465.,524.,p.x))*(1.-smoothstep(32.,45.,p.z))*smoothstep(-118.,-90.,p.z);
   if(apron>.01){
     vec3 dirt=texture2D(outcrop,uv/5.8).rgb;
     float gravel=texture2D(coast,uv/2.71).g;
     float tire=1.-smoothstep(.088,.19,abs(abs(uv.x*.434+uv.y*.901-207.24)-.71));
     vec3 crushed=vec3(.63,.54,.439)*(.571+dirt.r*.72+gravel*.644+hill*.31+small*.38-tire*.105);
     c=mix(c,crushed*(.71+vec3(.43,.38,.311)*diffuse*shade()),apron*(.52+.427*yard));
   }
   float lum=dot(c,vec3(.25,.60,.15));
   c/=1.+(.29+.62*noon)*max(0.,lum-.39);
   gl_FragColor=vec4(atmosphere(c,p),1.);
 }
`
const oceanVS=/* glsl */`
 varying vec3 location;
 varying vec4 screenPosition, sunPoint;
 uniform mat4 sunMatrix;
 void main(){
   location=position;
   sunPoint=sunMatrix*vec4(location+vec3(0.,.13,0.),1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(location,1.);
   screenPosition=gl_Position;
 }
`
const oceanFS=air+shadow+/* glsl */`
 varying vec3 location;
 varying vec4 screenPosition;
 uniform sampler2D reflection,shore;
 uniform vec4 wake[6];
 uniform float fender,drain;
 float wakeFoam(vec2 p,vec4 boat){
   vec2 q=(p-boat.xy)/max(.05,boat.z);
   q=mat2(cos(boat.w),sin(boat.w),-sin(boat.w),cos(boat.w))*q; float t=-q.x;
   float dist=abs(q.y)-5.-max(0.,t)*.216;
   float a=smoothstep(-21.,14.,t)*(1.-smoothstep(19.,130.,t));
   float l=abs(dist);
   return a*(exp(-l*.41)+.69*exp(-abs(dist+6.6)*.42))+.97*smoothstep(13.,25.,t)*(1.-smoothstep(25.,135.,t))*exp(-abs(q.y)*.067)+.85*exp(-abs(length(vec2((q.x-12.)*.53,q.y))-5.)*1.28)*smoothstep(0.,16.,q.x);
 }
 void main(){
   vec3 dir=normalize(location-cameraPosition);
   vec2 uv=location.xz;
   vec2 s=screenPosition.xy/screenPosition.w*.5+.5;
   float dist=distance(location,cameraPosition);
   float t=elapsed;
   vec4 a=texture2D(waves,uv/116.+vec2(t*.002,t*.012))-.5;
   vec4 b=texture2D(waves,uv.yx/42.+vec2(t*.011,t*.013))-.5;
   vec4 c=texture2D(waves,uv/21.+vec2(-t*.009,t*.022))-.5;
   vec4 e=texture2D(waves,uv/397.+vec2(t*.0007,t*.0035))-.5;
   vec4 ripples=texture2D(waves,uv.yx/9.+vec2(.016*t,-.037*t))-.5;
   vec2 slope=a.xy*.412+b.yx*.309+c.xy*.29+e.xy*.271+ripples.xy*.154;
   slope*=1.+.73*storm;
   vec3 N=normalize(vec3(slope.x,1.,slope.y));
   vec3 R=reflect(dir,N);
   float face=max(0.,dot(-dir,N));
   float glancing=pow(1.-min(1.,face),3.8);
   float light=shade();
   float diffuse=clamp(dot(N,sunlight),0.,1.);
   float sky=clamp(R.y*1.6,0.,1.);
   float sunDot=max(0.,dot(R,sunlight));
   float shine=(.095*pow(sunDot,9.)+.34*pow(sunDot,58.)+2.9*pow(sunDot,540.))*light*(1.-weather*.83);
   float strata=field(uv*.000055+vec2(.02,t*.0003))+.63*field(uv*.00034);
   float tide=field(vec2(uv.x*1.87+.2*uv.y+e.b*31.,uv.y*.52+t)*.000273);
   float current=1.+.57*strata+.61*tide+.27*(a.z+e.z+b.z);
   vec3 body=vec3(.049,.182,.203)*(.50+diffuse*1.12)*current*(.63+.37*light);
   vec3 airColor=mix(vec3(.692,.665,.651),vec3(.211,.348,.466),sky);
   airColor+=warm(R)*vec3(.41,.204,.063);
   vec3 water=mix(body,airColor,.104+.62*glancing);
   vec2 ripple=vec2(slope.x+slope.y*.45,slope.y-slope.x*.4);
   vec2 offset=ripple*vec2(.193,.385)*min(1.,.23+18.*abs(dir.y));
   vec4 refl=texture2D(reflection,vec2(s.x,1.-s.y)+offset);
   float reflectionWeight=.188+.42*glancing;
   reflectionWeight*=1.-.63*smoothstep(1960.,5200.,dist);
   water=mix(water,refl.rgb*.873,refl.a*reflectionWeight*(.81+.55*a.b));
   water+=vec3(.096,.079,.062)*(.48+strata+e.b*.45)*pow(glancing,.7);
   water+=vec3(1.,.804,.57)*shine;
   float sunStripe=exp(-pow(abs((uv.x+.18*uv.y+820.)*.00323),2.));
   float sparkles=smoothstep(.18,.45,slope.y+slope.x*.39+e.y*.27+c.x*.18);
   water+=vec3(.78,.676,.542)*sparkles*(.22+sunStripe*.95)*light*(1.-weather*.77)*(1.-.84*storm);
   water+=vec3(.077,.065,.051)*sunStripe*glancing;
   float ridges=a.a+.59*b.a+.38*c.a+.33*e.b;
   float foam=.98*smoothstep(.234-.165*storm,.49-.22*storm,ridges)*(.74+.67*e.b);
   vec2 shoreUV=(uv+vec2(2140.,1200.))/vec2(3000.,2400.);
   float beach=texture2D(shore,clamp(shoreUV,.001,.999)).r;
   float edge=clamp(.8-(beach-.251)*4.29+a.z+e.z*.55,0.,1.);
   edge*=step(.001,min(shoreUV.x,shoreUV.y))*step(max(shoreUV.x,shoreUV.y),.998);
   float wall=length(vec2(uv.x,max(0.,abs(uv.y)-22.1)))-23.58;
   if(wall< -8.2 && drain>.5)discard; edge=max(edge,fender*clamp(.8-abs(wall)*.22+a.z,0.,1.));
   float boats=0.;
   for(int i=0;i<6;i++){if(wake[i].z>.01)boats+=wakeFoam(uv,wake[i]);}
   float breakers=ridges*.61+a.b*.52+b.g*.34+.75+e.x*.38;
   foam+=min(1.,(boats*.92+edge)*smoothstep(.21,1.18,breakers));
   water=mix(water,vec3(.823,.881,.868)*(.59+.41*light),min(1.,foam));
   water*=mix(1.,.46,(1.-light)*smoothstep(.76,.93,sunlight.y));
   float haze=smoothstep(2650.,11800.,dist);
   vec3 tone=atmosphere(water,location);
   gl_FragColor=vec4(mix(tone,horizon(dir),haze),1.);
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
 const loader=new T.TextureLoader(),pending=[]
 const textures={}
 function map(id,wrap=T.RepeatWrapping){
   let done
   pending.push(new Promise(res=>done=res))
   const t=loader.load('bay/'+id+'.jpg',()=>{done();refresh()},()=>{},()=>{done()})
   t.wrapS=t.wrapT=wrap;t.anisotropy=4
   textures[id]={value:t}
 }
 function dataset(id,file,x,y,format){
   let holder=textures[id]={value:null}
   return fetch('bay/'+file+'.bin').then(r=>r.arrayBuffer()).then(b=>{
     let t=new T.DataTexture(new Uint8Array(b),x,y,format)
     t.wrapS=t.wrapT=id==='waves'?T.RepeatWrapping:T.ClampToEdgeWrapping
     t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
     t.needsUpdate=true;holder.value=t;refresh()
   })
 }
 const coast=fetch('bay/ridges.bin').then(r=>r.arrayBuffer()).then(buffer=>{
   const mesh=new T.Mesh(ground(buffer),new T.ShaderMaterial({uniforms:u,vertexShader:earthVS,fragmentShader:earthFS}))
   scene.add(mesh);refresh()
 })
 pending.push(coast,dataset('waves','swell',512,512,T.RGBAFormat),dataset('shore','shore',1200,960,T.RedFormat))
 for(let id of ['clouds','scrub','coast','outcrop','rocks','bluff','strata','steel','concrete','timber'])map(id)
 const target=new T.WebGLRenderTarget(300,200,{depthBuffer:true})
 const u={...textures,
   sunlight:{value:daylight},survey:{value:0},weather:{value:0},storm:{value:0},yard:{value:0},augustFog:{value:0},mayFog:{value:0},elapsed:{value:0},reflection:{value:target.texture},
   fromClip:{value:new T.Matrix4()},sunMatrix:{value:light.shadow.matrix},sunMap:{value:null},
   wake:{value:Array.from({length:6},()=>new T.Vector4(0,0,0,1))},fender:{value:0},drain:{value:0}
 }
 const sky=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const photoSky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:skyVS,fragmentShader:skyFS}))
 sky.add(photoSky)
 const ocean=new T.Mesh(new T.PlaneGeometry(57000,57000).rotateX(-Math.PI*.5),new T.ShaderMaterial({uniforms:u,vertexShader:oceanVS,fragmentShader:oceanFS}))
 ocean.frustumCulled=false;ocean.renderOrder=5;scene.add(ocean)
 const mirror=new T.PerspectiveCamera(),bottom=new T.Matrix4().makeScale(1,-1,1)
 mirror.matrixAutoUpdate=false
 const post=optics(renderer)
 const plume=exhaust(scene,u)
 const materials=new Map(),walk={value:0}
 function finish(kind){
   if(materials.has(kind))return materials.get(kind)
   const plastic=kind==='net'
   const m=new T.MeshStandardMaterial({
     roughness:kind==='paint'?.61:kind==='cable'?.54:.81,
     metalness:kind==='paint'?.12:kind==='cable'?.36:.022,
     transparent:plastic,depthWrite:!plastic,side:plastic?T.DoubleSide:T.FrontSide
   })
   m.customProgramCacheKey=()=>kind
   m.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,u)
     if(kind==='visitor')walking(shader,walk,true)
     if(kind==='enamel')reflectPaint(shader)
     shader.vertexShader='varying vec3 site; varying vec3 axis;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       site=(instanceMatrix*vec4(transformed,1.)).xyz;
       axis=normalize(mat3(instanceMatrix)*normal);
     `)
     shader.fragmentShader=air+'\nvarying vec3 site;varying vec3 axis;uniform sampler2D steel,concrete,timber,outcrop,bluff;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec3 vN=abs(axis);
       vec2 uv=(vN.y>.66?site.xz:(vN.z>vN.x?site.xy:site.zy));
       float d=distance(cameraPosition,site);
       float f=field(uv*.023);
       float contact=smoothstep(-1.,3.3,site.y);
       diffuseColor.rgb*=mix(vec3(.43,.47,.48),vec3(1.),contact);
       ${kind==='paint'?`
       vec3 patina=texture2D(steel,uv/vec2(6.,11.)).rgb;
       float run=texture2D(steel,uv/vec2(3.,16.)).g;
       float micro=field(uv*.21);
       diffuseColor.rgb*=.58+.49*patina.g+.19*run+micro*.18+f*.21;
       if(vN.y<.68){
         vec2 grid=uv/vec2(1.067,4.35);
         vec2 joint=abs(fract(grid+.5)-.5)*vec2(1.067,4.35);
         float lod=1.-smoothstep(48.,309.,d);
         float seam=(1.-smoothstep(.006,.039,min(joint.x,joint.y)))*lod;
         float head=length(vec2(abs(joint.x-.043),fract(uv.y*6.4)*.156-.078));
         float rivet=(1.-smoothstep(.013,.033,head))*lod*lod;
         diffuseColor.rgb*=1.-.26*seam+.47*rivet;
         float streak=field(uv*vec2(.082,.006))+.43*field(uv*vec2(.471,.044));
         diffuseColor.rgb*=1.01+.32*streak;
       }
       `:kind==='concrete'?`
       float wall=texture2D(concrete,uv*.088).r;
       float wear=texture2D(steel,uv*vec2(.091,.023)).g;
       float waterline=smoothstep(.1,2.72,site.y+f*.55);
       if(vN.y<.61){
         vec2 course=uv/vec2(2.45,1.245);
         float stain=field(uv*vec2(.058,.0084))+.36*field(uv*vec2(.40,.030));
         float seam=min(abs(fract(course.x+.5)-.5)*1.96,abs(fract(course.y+.5)-.5));
         float groove=(1.-smoothstep(.003,.018,seam))*(1.-smoothstep(67.,385.,d));
         diffuseColor.rgb*=.96+stain*.36-groove*.29;
       }
       diffuseColor.rgb*=(.145+1.32*wall+.24*wear+f*.32)*(.372+.628*waterline);
       `:kind==='deck'?`
       diffuseColor.rgb*=.36+.81*texture2D(timber,uv/7.).g+f*.19;
       `:kind==='brick'?`
       vec2 coursing=uv/vec2(.327,.087);
       coursing.x+=mod(floor(coursing.y),2.)*.5;
       float mortar=1.-smoothstep(.034,.11,min(fract(coursing.y),fract(coursing.x)*3.68));
       float age=texture2D(concrete,uv*.08).r;
       float bond=field(floor(coursing)/126.);
       float level=1.-smoothstep(35.,148.,d);
       diffuseColor.rgb*=.237+1.44*age+.32*f+(mortar*.44+bond*.21)*level;
       diffuseColor.rgb*=.727+.39*smoothstep(3.8,6.2,site.y);
       `:kind==='earth'?`
       diffuseColor.rgb*=.75+.44*texture2D(concrete,site.xz/17.).r+f*.35;
       `:kind==='leaf'?`
       diffuseColor.rgb*=.91+f*.56+.74*field(uv/19.);
       `:kind==='spoil'?`
       float mass=texture2D(outcrop,uv/1.71).g+.77*texture2D(bluff,uv/2.74).g;
       diffuseColor.rgb*=.22+mass*1.34+f*.604;
       `:kind==='rock'?`
       diffuseColor.rgb*=.41+texture2D(concrete,uv*.135).r+.54*f;
       `:kind==='net'?`
       vec2 mesh=abs(fract(uv*3.3)-.5);
       diffuseColor.a=.18+.32*smoothstep(.35,.49,max(mesh.x,mesh.y))*(1.-smoothstep(45.,195.,d));
       `:`diffuseColor.rgb*=.96+.19*f;`}
     `).replace('#include <colorspace_fragment>',`
      vec3 encoded=sRGBTransferOETF(gl_FragColor).rgb;
      gl_FragColor.rgb=atmosphere(encoded,site);
     `)
   }
   materials.set(kind,m)
   return m
 }
 function view(camera,t,seconds,boats,match,steam){
   u.survey.value=match?1:0
   walk.value=(t-52.84)*153
   u.elapsed.value=seconds
   u.weather.value=.045+.86*Math.exp(-(((t-7.5)*1.07)**2))+.34*Math.exp(-(((t-26)*.47)**2))+.23*Math.exp(-(((t-34)*.28)**2))
   u.augustFog.value=Math.exp(-(((t-7.45)*2.22)**2))
   u.storm.value=Math.exp(-(((t-10.061)*5.6)**2))
   u.weather.value=Math.max(u.weather.value,.774*u.storm.value)
   u.mayFog.value=t>=52.84&&t<52.87&&!match?1:0
   u.weather.value+=.611*u.mayFog.value
   light.intensity=4.01-u.weather.value*2.96
   plume(t,seconds,steam,!!match)
   u.yard.value=t>=6.44&&t<17.27?1:0
   u.drain.value=t>22.84?1:0;u.fender.value=Math.min(1,Math.max(0,(t-18.12)/2.9))
   u.wake.value.forEach((v,i)=>{const b=boats[i];if(match||!b||b.start>t||b.end<=t)v.z=0
     else v.set(b.motion.v[0],b.motion.v[2],b.scale,b.direction)})
   u.fromClip.value.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse)
   // Mirror the complete camera, including its lens shift, in the tidal plane.
   mirror.matrix.copy(bottom).multiply(camera.matrixWorld).multiply(bottom)
   mirror.projectionMatrix.copy(bottom).multiply(camera.projectionMatrix).multiply(bottom)
   mirror.matrixWorldNeedsUpdate=true
   ocean.visible=false
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.clear()
   renderer.render(scene,mirror)
   if(light.shadow.map)u.sunMap.value=light.shadow.map.texture
   ocean.visible=true
   post.capture(camera,match)
   renderer.render(sky,ortho);renderer.render(scene,camera)
   post.show()
 }
 return {finish,view,walk,uniforms:u,resize:(w,h)=>target.setSize(Math.round(w),Math.round(h)),ready:Promise.allSettled(pending)}
}

// Wind-bent exhaust. The age of every wisp is a function of the playhead,
// so pausing and winding backwards also freezes and rewinds the air.
function exhaust(scene,uniforms){
 const batch=37,max=batch*8
 const base=new T.PlaneGeometry(1,1)
 const g=new T.InstancedBufferGeometry().copy(base)
 const pos=new T.InstancedBufferAttribute(new Float32Array(4*max),4).setUsage(T.DynamicDrawUsage)
 const life=new T.InstancedBufferAttribute(new Float32Array(2*max),2).setUsage(T.DynamicDrawUsage)
 g.setAttribute('plume',pos);g.setAttribute('age',life)
 const mesh=new T.Mesh(g,new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms,
   vertexShader:`
     attribute vec4 plume;attribute vec2 age;
     varying vec2 vUv,life;
     varying vec3 site;
     void main(){
       vUv=uv-.5;life=age;site=plume.xyz;
       vec4 p=viewMatrix*vec4(plume.xyz,1.);
       p.xy+=position.xy*plume.w;
       gl_Position=projectionMatrix*p;
     }`,
   fragmentShader:air+`
     varying vec2 vUv,life;
     varying vec3 site;
     void main(){
       vec2 uv=vUv*.14+vec2(life.y,life.x*.077);
       float f=field(uv)+.54*field(uv*2.67);
       float opacity=1.-smoothstep(.03,.47,length(vUv)+f*.246);
       float alpha=opacity*(.234+f*.19)*(1.-smoothstep(.064,.997,life.x));
       vec3 c=mix(vec3(.226,.209,.195),vec3(.836,.784,.71),smoothstep(0.,.74,life.x));
       gl_FragColor=vec4(atmosphere(c+f*.24,site),alpha);
     }`
 }))
 mesh.frustumCulled=false;scene.add(mesh)
 return (t,time,emitters,survey)=>{
   let n=0
   for(let {motion,x,y,z,s,start,end} of emitters){
     if(t<start||t>=end||survey&&motion?.vessel)continue
     const m=motion?.v||[0,0,0]
     const [vx,vz]=motion?.rate||[0,0]
     for(let j=0;j<batch;j++){
       let a=((j+time*6.9)%batch)/batch,wind=4.12*a
       let u=a*11-time*1.83
       const w=s*(4.26+22*a+Math.sin(u*3.1)*a*2.7)
       pos.setXYZW(n,x+m[0]-wind*(vx+2.05)+Math.sin(u)*s*a*2.2,
         y+m[1]+s*(.86+22.7*(1-Math.exp(-a*2.2))+Math.cos(u)*a*2.28),
         z+m[2]-wind*(vz+4.45)+Math.sin(2*u)*a*2.1,w)
       life.setXY(n,a,j*.071);n++
     }
   }
   g.instanceCount=n
   pos.needsUpdate=life.needsUpdate=true;mesh.visible=n>0
 }
}
