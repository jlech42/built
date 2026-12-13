import * as T from '../../../engine/renderer/three.js'
import {liftStart,onScreen} from '../construction/timeline.js'
import {centre,seat} from '../lift/motion.js'
import {seeded} from '../lift/fabrication.js'

// Fog is shared by the sky, water, steel and ground. Keep this in display RGB
// like the renderer. The film grade is applied only after all passes resolve.
export const air=/* glsl */`
 uniform vec3 sunlight, opening;
 uniform float weather, elapsed, survey, mayFog, augustFog, storm;
 uniform sampler2D waves, fogNear, fogMiddle, fogFar;
 uniform vec2 fogScale;
 float grain(vec2 p) {
   return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;
 }
 float field(vec2 p) {return texture2D(waves,p).b-.5;}
 float springLight(){return 1.-smoothstep(-.86,-.32,sunlight.z);}
 float warm(vec3 dir){return pow(max(0.,dot(sunlight,dir)),5.);}
 float gap(vec3 dir){return pow(max(0.,dot(opening,dir)),7.);}
 vec3 horizon(vec3 dir){
   float a=warm(dir)+gap(dir)*.53;
   return mix(mix(vec3(.743,.777,.789),vec3(.997,.843,.672),a),vec3(.681,.715,.753),weather*.85);
 }
 // Each RG pair stores accumulated light and opacity to one range. Looking
 // it up at the fragment's actual distance keeps the foreground steel sharp,
 // even when a narrow cable crosses a bright patch of mist on a distant ridge.
 vec3 marineLayer(vec3 c,vec3 dir,float d){
   if(fogScale.x==0.||d<=515.)return c;
   vec2 uv=gl_FragCoord.xy*fogScale;
   vec2 medium;
   if(d<1480.){
     vec4 n=texture2D(fogNear,uv);
     medium=d<985.?n.xy*((d-515.)/470.):mix(n.xy,n.zw,(d-985.)/495.);
   }else if(d<2880.){
     vec4 m=texture2D(fogMiddle,uv);
     medium=d<2110.?mix(texture2D(fogNear,uv).zw,m.xy,(d-1480.)/630.):mix(m.xy,m.zw,(d-2110.)/770.);
   }else{
     vec4 f=texture2D(fogFar,uv);
     medium=d<3940.?mix(texture2D(fogMiddle,uv).zw,f.xy,(d-2880.)/1060.):mix(f.xy,f.zw,min(1.,(d-3940.)/1360.));
   }
   vec3 shade=mix(vec3(.388,.44,.503),vec3(.506,.548,.59),weather);
   vec3 rim=vec3(.995,.903,.763)+vec3(.101,.083,.039)*(gap(dir)+warm(dir));
   rim=mix(rim,vec3(.815,.838,.845),weather);
   return mix(c,shade,medium.y)+(rim-shade)*medium.x;
 }
 vec3 atmosphere(vec3 c,vec3 p){
   vec3 diff=p-cameraPosition;
   float d=length(diff);
   vec3 dir=diff/max(.01,d);
   float h=abs(p.y);
   float low=exp(-h*.007);
   float w=field(p.xz*.000128+elapsed*.0003);
   float strata=.47+w+field(p.xz*.00043-elapsed*.0005)*.53;
   float fog=.000118*d*(1.+low*.34+weather*2.37+max(0.,strata)*.43);
   fog+=smoothstep(1380.,5400.,d)*.29*strata;
   fog+=weather*(.5+strata)*smoothstep(20.,660.,d)*low;
   fog+=augustFog*smoothstep(10.,145.,d)*(.00217+.00117*strata)*d*(.84+low*.16);
   fog*=mix(1.,.34,survey)*(1.-.485*springLight());
   float flare=.27*(warm(dir)+.53*gap(dir));
   vec3 airColor=mix(vec3(.446,.516,.598),horizon(dir),min(1.,smoothstep(0.,6060.,d)*.94+flare));
   airColor=mix(airColor+weather*.067,vec3(.698,.73,.758),augustFog);
   // The pedestrian reel shows a bank of fog around the first portal.
   float veil=mayFog*(1.-.4*smoothstep(236.,540.,p.y))*smoothstep(0.,31.,d);
   fog+=veil*max(0.,d-15.)*(.0087+.0019*strata);
   airColor=mix(airColor,vec3(.769,.797,.833)+.025*w,veil*.94);
   c=mix(c,airColor,clamp(1.-exp(-fog),0.,.993));
   return marineLayer(c,dir,d)+grain(gl_FragCoord.xy)*.013;
 }
`
const skyVS=/* glsl */`
 varying vec3 ray;
 uniform mat4 fromClip;
 void main(){
   ray=(fromClip*vec4(position.xy,.5,1.)).xyz;
   gl_Position=vec4(position.xy,1.,1.);
 }
`
const skyFS=air+/* glsl */`
 varying vec3 ray;
 uniform sampler2D clouds;
 uniform float marineTime;
 void main(){
   vec3 d=normalize(ray);
   // In the lift, local +X is east and +Z is south. Keep the same sky
   // bearing and phase across the transition back to the main timeline.
   vec2 uv=vec2(atan(d.x,-d.z)*.159155+.833,.506+asin(clamp(d.y,0.,1.))*.299);
   vec3 photo=textureLod(clouds,uv+vec2(marineTime*.000086,0.),.39).rgb;
   float gray=dot(photo,vec3(.299,.587,.114));
   vec3 color=mix(vec3(gray),photo,.56)*vec3(.767,.876,.952)+vec3(.064,.083,.089);
   float spring=springLight();
   color=mix(color,mix(vec3(gray),photo,.41)*vec3(.86,.98,1.01)+.069,spring);
   color=mix(color,vec3(.351,.46,.557),smoothstep(.88,.998,d.y));
   float light=gap(d);
   color+=vec3(.332,.231,.139)*warm(d)+vec3(.114,.092,.062)*light;
   color+=vec3(.158,.123,.07)*smoothstep(.576,.969,gray);
   color=mix(horizon(d),color,smoothstep(-.015,.158,d.y));
   color=mix(color,vec3(.747,.772,.798),weather*.65+storm*.18);
   color=marineLayer(color,d,25000.);
   color=mix(color,vec3(.78,.798,.821),mayFog*(.97-.53*smoothstep(.015,.68,d.y)));
   color=mix(color,vec3(.711,.741,.766),augustFog*.99);
   gl_FragColor=vec4(color+grain(gl_FragCoord.xy)*.013,1.);
 }
`

// Tileable, stable in world space. Reversing the clock advects the same
// density volume back across the Marin shoreline toward the Pacific.
function volume(){
 const n=64, data=new Uint8Array(n**3),random=seeded(1935)
 for(let i=0;i<data.length;i++)data[i]=random()*256
 const texture=new T.Data3DTexture(data,n,n,n)
 texture.format=T.RedFormat
 texture.minFilter=texture.magFilter=T.LinearFilter
 texture.wrapS=texture.wrapT=texture.wrapR=T.RepeatWrapping
 texture.needsUpdate=true
 return texture
}

const mistFS=/* glsl */`
 precision highp sampler3D;
 varying vec3 ray;
 uniform sampler3D vapor;
 uniform vec3 eye,sunlight;
 uniform float marineTime,weather;
 uniform vec2 origin;
 layout(location=0) out vec4 low;
 layout(location=1) out vec4 middle;
 layout(location=2) out vec4 high;

 float noiseAt(vec3 v){return texture(vapor,v).r-.5;}
 vec2 bank(vec3 p,float s){
   vec3 here=vec3(origin.x-p.z,p.y-origin.y,p.x);
   vec3 uv=(here-vec3(3.,0.,.68)*marineTime)*vec3(.000092,.000135,.000064);
   float level=noiseAt(uv)+.52*noiseAt(uv*2.45)+.24*noiseAt(uv*6.46);
   float wisps=.125*noiseAt(uv*13.4)+.086*noiseAt(uv*31.);
   float folds=39.*sin(.003*here.x-.0025*here.z)+171.*level;
   float deck=156.+folds;
   float cloud=.82-abs(p.y-deck)/66.+1.49*level+wisps;
   float mist=1.-abs(p.y-69.-56.*level-18.*sin(.006*here.x))/24.;
   float density=smoothstep(.01,1.36,cloud)+smoothstep(.06,1.38,mist+.94*level)*.87;
   // A low outer bank, with broken veils over the headlands and open
   // water to leeward. Density increases toward the ocean in the west.
   float coast=smoothstep(280.,1890.,max(-p.x-820.,p.z));
   float coverage=mix(.32,1.17,coast)+weather*.41;
   float crossing=max(abs(p.x+640.)-694.,abs(p.z)-165.);
   coverage*=mix(.127,1.,smoothstep(0.,490.,crossing));
   float lit=clamp((p.y-.45*folds-26.)/192.+.33*level+.76*wisps,0.,1.);
   float extinction=.00419*smoothstep(530.,2090.,s)*coverage;
   if(sunlight.z<-.5){
     // The close spring inserts see the same bank crossing the headland.
     extinction=.0073*smoothstep(1150.,2070.,s);
     lit=clamp((p.y-33.)/194.+.42*noiseAt(here*.00013),0.,1.);
   }
   return vec2(lit,density*extinction*smoothstep(18.,82.,p.y));
 }
 vec2 integrate(vec2 sum,vec3 dir,float a,float b){
   float stepSize=(b-a)/7.;
   for(int i=0;i<7;i++){
     float s=a+(float(i)+.5)*stepSize;
     vec3 p=eye+dir*s;
     if(p.y>14.&&p.y<381.){
       vec2 v=bank(p,s);
       float depth=v.y*stepSize;
       sum+=(1.-sum.y)*(1.-exp(-depth))*vec2(v.x,1.);
     }
   }
   return sum;
 }
 void main(){
   vec3 dir=normalize(ray);
   low=vec4(0.);middle=vec4(0.);high=vec4(0.);
   float entry=eye.y+515.*dir.y;
   if((dir.y<=0.&&entry<14.)||(dir.y>=0.&&entry>381.))return;
   low.xy=integrate(vec2(0.),dir,515.,985.);
   low.zw=integrate(low.xy,dir,985.,1480.);
   middle.xy=integrate(low.zw,dir,1480.,2110.);
   middle.zw=integrate(middle.xy,dir,2110.,2880.);
   high.xy=integrate(middle.zw,dir,2880.,3940.);
   high.zw=integrate(high.xy,dir,3940.,5300.);
 }
`
export function atmosphere(u){
 const cut=onScreen(liftStart)
 const fog=new T.WebGLMultipleRenderTargets(1,1,3,{depthBuffer:false})
 Object.assign(u,{fogNear:{value:fog.texture[0]},fogMiddle:{value:fog.texture[1]},fogFar:{value:fog.texture[2]},
   fogScale:{value:new T.Vector2()},marineTime:{value:0},opening:{value:new T.Vector3()},eye:{value:new T.Vector3()}})
 const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const plane=new T.PlaneGeometry(2,2)
 function pass(uniforms,fragmentShader,glslVersion=null){
   const mesh=new T.Mesh(plane,new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:skyVS,fragmentShader,glslVersion}))
   mesh.frustumCulled=false
   return mesh
 }
 const sky=pass(u,skyFS)
 const vapor=pass({vapor:{value:volume()},origin:{value:new T.Vector2(centre,seat)},
   marineTime:u.marineTime,eye:u.eye,weather:u.weather,sunlight:u.sunlight,fromClip:u.fromClip},mistFS,T.GLSL3)
 const size=new T.Vector2()
 return {
   dispose(){fog.dispose()},
   update(camera,seconds){
     u.eye.value.copy(camera.position)
     u.marineTime.value=seconds-cut
     const phase=Math.sin(.046*seconds)
     if(u.sunlight.value.z<-.5)u.opening.value.set(-.91,.236,-.529).normalize()
     else u.opening.value.set(-.809+.152*phase,.216+.027*Math.cos(.075*seconds),-.573-.211*phase).normalize()
     u.fogScale.value.set(0,0)
   },
   integrate(renderer){
     // Mirrored geometry does not need a second trip through the fog.
     // The matched archive cameras retain their unobstructed silhouettes.
     if(u.survey.value||u.mayFog.value||u.augustFog.value>.97)return
     const {x,y}=renderer.getDrawingBufferSize(size)
     fog.setSize(Math.ceil(x/3),Math.ceil(y/3))
     renderer.setRenderTarget(fog)
     renderer.render(vapor,ortho)
     u.fogScale.value.set(1/x,1/y)
   },
   sky(renderer){renderer.render(sky,ortho)}
 }
}
