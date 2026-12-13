import * as T from '../../../engine/renderer/three.js'
import {air} from './atmosphere.js'
import {onScreen} from '../construction/timeline.js'
import {discharge as outlet,floor,pours,radius,straight,wall} from '../construction/fender.js'

const discharge=/* glsl */`
 uniform vec2 pumping;
 float pressure(float age){
   return smoothstep(.0,.26,min(pumping.x-age,pumping.y+age-.64));
 }
`

// An overscanned projected grid keeps the nearest wind waves in silhouette
// at eye height. Coordinates are world metres, so changing lenses or winding
// backwards never resets the phase of the swell.
const waves=/* glsl */`
 const float bend=${straight.toFixed(3)},centerline=${radius.toFixed(3)};
 const float outside=${(radius+wall*.5).toFixed(3)},inside=${(radius-wall*.5).toFixed(3)};
 float fenderShape(vec2 p){return length(vec2(p.x,max(0.,abs(p.y)-bend)));}
 const mat2 wind=mat2(.925,.38,-.38,.925);
 vec2 swellUV(vec2 p,float t){return wind*p/327.+vec2(.0029,.0091)*t;}
 vec2 rollUV(vec2 p,float t){return (wind*p).yx/106.+vec2(.0153,-.0014)*t;}
 vec2 chopUV(vec2 p,float t){return wind*p/38.+vec2(-.0037,.0181)*t;}
`
const oceanVS=waves+/* glsl */`
 varying vec3 location;
 varying vec4 screenPosition, sunPoint;
 uniform mat4 sunMatrix,fromClip;
 uniform vec3 eye;
 uniform sampler2D waves;
 uniform float elapsed,storm,drain,basin,fender;
 void main(){
   if(basin>.5)location=vec3(position.x,${(floor-.01).toFixed(3)}*drain,position.z);
   else{
     vec3 lower=(fromClip*vec4(position.x,-1.31-.41*storm,.5,1.)).xyz;
     vec3 upper=(fromClip*vec4(position.x,1.21,.5,1.)).xyz;
     float clipY=clamp((-eye.y/26000.-lower.y)/(upper.y-lower.y),0.,1.);
     vec3 ray=mix(lower,upper,clipY*(.5+.5*position.y));
     float range=eye.y/max(.00001,-ray.y);
     vec2 p=eye.xz+ray.xz*range;
     float h=1.75*(textureLod(waves,swellUV(p,elapsed),1.).b-.5)
            +.721*(textureLod(waves,rollUV(p,elapsed),1.).b-.5)
            +.266*(textureLod(waves,chopUV(p,elapsed),1.).b-.5);
     h*=(1.+1.26*storm)*(1.-smoothstep(228.,785.,range));
     // Pin the outermost rows below the visible frame. In the storm shot,
     // the lens is just three metres above troughs and breaking crests.
     h*=smoothstep(.0,.096,min(1.+position.y,1.115-abs(position.x)));
     h*=1.-smoothstep(.53,1.,fender)*(1.-smoothstep(inside,centerline,fenderShape(p)));
     location=vec3(p.x,h,p.y);
   }
   sunPoint=sunMatrix*vec4(location+vec3(0.,.13,0.),1.);
   gl_Position=projectionMatrix*viewMatrix*vec4(location,1.);
   screenPosition=gl_Position;
 }
`

const oceanFS=waves+discharge+/* glsl */`
 varying vec3 location;
 varying vec4 screenPosition;
 uniform sampler2D reflection,shore;
 uniform vec4 wake[6];
 uniform float fender,drain,basin,marin;
 // Along the concrete centerline, first up the straight run at +X,
 // then around the west end. Match the construction model's pour order.
 float section(vec2 p){
   float halfRun=2.*bend+3.141593*centerline;
   float d;
   if(p.y>bend)d=2.*bend+centerline*atan(p.y-bend,p.x);
   else if(p.y< -bend)d=halfRun+2.*bend+centerline*atan(-bend-p.y,-p.x);
   else d=p.x>0.?p.y+bend:halfRun+bend-p.y;
   return d/(2.*halfRun);
 }
 // Rotate into hull space, in the same convention used by traffic.js.
 // Scale is relative to a 42-metre tug. Larger hulls carry a longer train.
 vec2 trail(vec2 p,vec4 boat,float chop){
   vec2 q=(p-boat.xy)/boat.z;
   float sn=sin(boat.w),cs=cos(boat.w);
   q=mat2(cs,sn,-sn,cs)*q;
   float s=21.-q.x;
   if(s< -2.||s>248.||abs(q.y)>62.)return vec2(0.);
   float axis=abs(q.y+chop*min(4.3,.036*abs(s)));
   float crest=axis-4.7-max(0.,s-7.5)*.192;
   float wake=exp(-abs(crest)*.72)+.56*exp(-abs(crest+3.4)*.55)+.28*exp(-abs(crest+6.7)*.48);
   float wash=exp(-axis*.108)*smoothstep(36.,45.,s)*(1.-smoothstep(53.,221.,s));
   float bow=exp(-.96*abs(length(vec2((s-8.)*.62,axis))-5.25))*(1.-smoothstep(8.,19.,s));
   float head=smoothstep(-2.,2.,s)*(1.-smoothstep(32.,247.,s));
   float hull=1.-smoothstep(0.,3.8,max(abs(q.x)-18.6,axis-4.78));
   return vec2(head*(1.118*wake+1.297*wash+1.28*bow),hull);
 }
 void main(){
   vec2 p=location.xz;
   float caisson=fenderShape(p);
   if(basin>.5){if(caisson>inside+.74)discard;}
   else if(caisson<inside+.74&&drain>0.)discard;
   vec3 dir=normalize(location-cameraPosition);
   vec2 s=screenPosition.xy/screenPosition.w*.5+.5;
   float dist=distance(location,cameraPosition);
   float t=elapsed;
   vec4 a=texture2D(waves,swellUV(p,t))-.5;
   vec4 b=texture2D(waves,rollUV(p,t))-.5;
   vec4 c=texture2D(waves,chopUV(p,t))-.5;
   vec4 d=texture2D(waves,p/17.+t*vec2(.011,.032))-.5;
   vec4 e=texture2D(waves,wind*p/8.+t*vec2(-.006,.039))-.5;
   // Keep a small amount of unresolved wave energy at grazing angles. A
   // fully mip-filtered normal otherwise flattens the distant strait to glass.
   float level=clamp(log2(dist/302.),0.,4.);
   vec4 chop=textureLod(waves,p.yx/127.+vec2(.0135,.0054)*t,level)-.5;
   vec4 gust=textureLod(waves,p/79.+vec2(-.003,.012)*t,level+.61)-.5;
   vec2 slope=-(a.xy*.339+b.yx*.482+c.xy*.498+e.xy*.208)*wind;
   slope-=d.xy*.274+chop.yx*.183+gust.xy*.17;
   float broad=(field(p*.000234)+field(p*.000711)*.54)*(1.-survey*.43);
   float current=field(vec2(p.x+.29*p.y+a.z*29.,p.y*.43+t)*.000508);
   slope*=(.96+.57*current+.54*storm)*(1.-basin*.78);
   vec3 N=normalize(vec3(slope.x,1.,slope.y));
   vec3 R=reflect(dir,N);
   float face=clamp(-dot(dir,N),0.,1.);
   float graze=pow(1.-face,4.);
   float light=shade(location);
   float diffuse=clamp(dot(N,sunlight),0.,1.);
   float cloud=1.-.223*smoothstep(.051,.339,field(p*.00021+vec2(.1,.05))+.16*b.z);
   vec3 body=mix(vec3(.054,.161,.179),vec3(.157,.32,.343),clamp(.47+broad*.97+a.z*.31,0.,1.));
   body+=vec3(.021,.042,.017)*springLight();
   body*=.97+.352*current+.71*(a.z*.32+b.z*.33+c.z*.49);
   body=mix(body,vec3(.105,.196,.214)+body*.266,survey*.43);
   body*=(.756+diffuse*.938)*(.583+.417*light)*cloud;
   vec3 reflectedAir=mix(horizon(R)*.743,vec3(.145,.302,.4),smoothstep(.073,.73,R.y));
   reflectedAir+=vec3(.129,.087,.053)*(warm(R)+.51*gap(R));
   vec3 water=mix(body,reflectedAir,.085+.514*graze);
   // True planar reflection. Tilt the sample along the camera's right and
   // forward axes instead of leaving the disturbance fixed to the screen.
   vec3 tilt=mat3(viewMatrix)*vec3(slope.x,0.,slope.y);
   vec2 warp=vec2(tilt.x,tilt.z)*vec2(.108,.276)*min(1.,.25+9.*abs(dir.y));
   vec2 uv=vec2(s.x,1.-s.y)+warp;
   vec4 refl=texture2D(reflection,uv);
   float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   float reflectance=(.211+.521*graze)*(1.-.66*smoothstep(1940.,5200.,dist));
   reflectance*=smoothstep(.0,.024,edge)*(1.-basin);
   water+=(refl.rgb*.868-water*refl.a)*reflectance;
   vec2 boats=vec2(0.);
   for(int i=0;i<6;i++)if(wake[i].z>.01)boats+=trail(p,wake[i],a.z+b.z);
   water*=1.-.54*min(1.,boats.y);
   float ridge=b.a+.71*c.a+.57*a.a+.417*d.a;
   float breaker=ridge+.15*broad+.78*chop.a+.42*gust.x+.07*current;
   float caps=smoothstep(.21,.51,breaker)*.56;
   if(storm>.012){
     // A band of spindrift rides ahead of each breaking crest. Smaller
     // bubbles stretch downwind into the dark water behind it.
     vec2 run=wind*p+vec2(1.02,3.04)*t;
     vec3 lace=texture2D(waves,run/vec2(16.,23.)+a.xy*.057).rgb-.5;
     float bubbles=field(p/6.27+vec2(.23,.32)*t+.053*lace.xy);
     float crown=smoothstep(.029,.292,.611*a.z+.373*b.z+.131*c.z+.164*chop.a);
     float froth=clamp(.42+lace.z*1.74+bubbles*.91+.92*gust.g,.041,1.);
     float spray=smoothstep(.0,.43,breaker+.11*lace.g+.13*bubbles);
     float spume=crown*(.18+.66*froth)+spray*(.168+.44*froth);
     caps=mix(caps,spume,storm);
     water*=1.-storm*(.132-.34*a.z-.24*b.z);
   }
   vec2 shoreUV=(p+vec2(2140.,1200.))/vec2(3000.,2400.);
   float shoreRange=texture2D(shore,clamp(shoreUV,.001,.999)).r;
   float surveyed=step(.001,min(shoreUV.x,shoreUV.y))*step(max(shoreUV.x,shoreUV.y),.998);
   float rocks=clamp(.72-(shoreRange-.25)*4.89+b.z+a.z*.873,0.,1.)*surveyed;
   float wash=(1.-smoothstep(0.,.218,abs(shoreRange-.264)))*surveyed;
   float pier=max(abs(p.x+1280.)-11.93,abs(p.y)-21.87);
   float wall=abs(pier)+21.*(1.-marin);
   if(abs(caisson-outside)<8.&&fender>0.){
     float end=fender<1.?smoothstep(-.009,.012,section(p)-fender):0.;
     wall=min(wall,abs(caisson-outside)+8.*end);
   }
   float surf=clamp(.97-.202*wall+.9*b.z+.36*a.z,0.,1.);
   float churn=smoothstep(.12,1.34,.82+ridge+b.b+.6*c.y+d.z+.53*gust.g);
   // Sheltered pebble cove at Lime Point. The winter aerial shows a
   // narrow break slightly offshore and wet, darker sand on the strand.
   float cove=smoothstep(65.,102.,p.y)*(1.-smoothstep(204.,256.,p.y))*step(p.x,-1300.);
   float comb=1.-smoothstep(.011,.067,abs(shoreRange-.341-a.z*.037-b.z*.044));
   rocks=mix(rocks,.99*comb+.15*rocks,cove);
   float foam=wash*(.222+.219*chop.z)+caps+(boats.x+rocks+surf)*churn;
   if(pumping.x>0.&&pumping.y>0.){
     vec2 rel=abs(p)-vec2(${outlet.x},${outlet.z});
     float r=length(vec2(abs(rel.y)-${outlet.offset},rel.x))+.16*gust.y+.36*c.z;
     float splash=1.-smoothstep(.16,1.14,r);
     float rings=(.51+.49*cos(8.4*r-11.*t))*(1.-smoothstep(.45,2.61,r));
     foam+=pressure(.6)*(splash+.45*rings)*(.9+.74*churn);
   }
   water=mix(water,vec3(.843,.898,.876)*(.641+.359*light),clamp(foam,0.,1.));
   // Sun and the lower break in the clouds share their azimuths with the sky.
   float sunDot=max(0.,dot(R,sunlight));
   float flash=max(0.,dot(R,opening));
   float glint=.154*pow(sunDot,35.)+.7*pow(sunDot,188.)+2.35*pow(sunDot,990.);
   glint*=smoothstep(-.95,-.28,sunlight.z);
   glint+=.095*pow(flash,39.)+.39*pow(flash,212.)+1.27*pow(flash,1180.);
   glint+=.139*smoothstep(.18,.38,-slope.y-.34*slope.x)*smoothstep(.17,.68,flash);
   glint*=mix(.35,1.,light)*cloud*(1.-weather*.883)*(1.-storm*.95)*(1.-survey*.86)*(1.-refl.a*.732);
   water+=vec3(1.,.874,.697)*glint;
   water*=mix(1.,.46,(1.-light)*smoothstep(.76,.93,sunlight.y));
   if(caisson<inside+.74&&fender>.53){
     float cavity=smoothstep(0.,3.,inside-caisson);
     vec3 pool=mix(body,reflectedAir,.12+.19*graze)*(.69+.31*cavity)*(1.-.47*drain);
     water=mix(water,pool,smoothstep(.53,1.,fender));
   }
   water=mix(water,horizon(dir),smoothstep(3270.,13800.,dist));
   gl_FragColor=vec4(atmosphere(water,location),1.);
 }
`

// Water leaves each pipe vertically. Free fall speeds up the four jets and
// narrows their cross-section. Flow and release velocity are illustrative.
function outlets(scene,u){
 const geo=new T.CylinderGeometry(1,1,4.5,10,22,true).translate(0,-2.25,0)
 const material=new T.ShaderMaterial({uniforms:u,
   vertexShader:discharge+`
     uniform float elapsed;
     varying vec3 point;
     varying float froth;
     void main(){
       float fall=-position.y;
       float speed=sqrt(2.2*2.2+19.62*fall);
       float age=(speed-2.2)/9.81;
       vec3 origin=instanceMatrix[3].xyz;
       float phase=(elapsed-age)*31.+origin.z*14.;
       float jet=.157*sqrt(2.2/speed)*pressure(age);
       vec2 spray=vec2(sin(phase),cos(phase*1.41))*.016*fall;
       vec2 radius=position.xz*jet*(1.+.073*fall*sin(phase*1.79));
       point=origin+vec3(radius.x+spray.x,-fall,radius.y+spray.y);
       froth=.24+.227*fall+.26*cos(phase)+.127*normal.z;
       gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
     }`,
   fragmentShader:air+`
     varying vec3 point;
     varying float froth;
     void main(){
       vec3 c=mix(vec3(.348,.463,.481),vec3(.878,.925,.934),clamp(froth,0.,1.));
       gl_FragColor=vec4(atmosphere(c,point),1.);
     }`})
 const jets=new T.InstancedMesh(geo,material,4)
 let index=0
 for(const s of [-1,1])for(const k of [-1,1]){
   const m=new T.Matrix4().makeTranslation(s*outlet.x,outlet.y,s*outlet.z+k*outlet.offset)
   jets.setMatrixAt(index++,m)
 }
 scene.add(jets)
 return jets
}

export function ocean(scene,u,shadow){
 Object.assign(u,{marin:{value:0},drain:{value:0},fender:{value:0},pumping:{value:new T.Vector2()}})
 const jets=outlets(scene,u)
 const start=pours.at(-1),end=22.81
 const begin=onScreen(start),stop=onScreen(end)
 const water=basin=>new T.ShaderMaterial({
   uniforms:{...u,basin:{value:basin}},vertexShader:oceanVS,fragmentShader:air+shadow+oceanFS
 })
 const sea=new T.Mesh(new T.PlaneGeometry(2.23,2.,214,131),water(0))
 const pool=new T.Mesh(new T.PlaneGeometry(34.,78.).rotateX(-Math.PI*.5),water(1))
 sea.frustumCulled=false;sea.renderOrder=pool.renderOrder=5
 sea.add(pool);scene.add(sea)
 return {sea,update(t){
   const next=pours.findIndex(date=>date>t)
   u.fender.value=next<0?1:next/pours.length
   u.marin.value=Math.min(1,Math.max(0,(t-.14)*6))
   // The fender contains its own water after closure. Draw it down to the
   // floor at elevation -35 ft before building the permanent pier.
   const a=Math.min(1,Math.max(0,(t-start)/(end-start)))
   u.drain.value=a*a*(3-2*a)
   u.pumping.value.set(u.elapsed.value-begin,stop-u.elapsed.value)
   jets.visible=pool.visible=a>0&&a<1
 }}
}
