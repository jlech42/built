import {wardrobe as streetClothes} from '../../../library/workers/people.js'
import {crewClothes} from './overalls.js'
import {visitors} from './visitors.js'
import {gait} from './crowd.js'
import {onScreen,month,duration} from './timeline.js'
import {halfWidth} from '../research/survey.js'
import {riveter} from './ceremony.js'
import * as T from '../../../engine/renderer/three.js'

export function contactShade(){
 return new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:`
     varying vec2 offset;
     void main(){
       offset=uv*2.-1.;
       gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
     }
   `,
   fragmentShader:`
     varying vec2 offset;
     void main(){
       float spread=max(0.,1.-dot(offset,offset));
       gl_FragColor=vec4(.05,.038,.029,.39*spread*spread);
     }
   `
 })
}

export function wardrobe(){
 const clothes=streetClothes(),opening=visitors()
 for(const g of Object.values(clothes)){
   g.computeBoundingBox()
   g.translate(0,-g.boundingBox.min.y,0)
 }
 function standing(source){
   const g=source.clone(),parts=g.getAttribute('joint')
   for(let i=0;i<parts.count;i++){
     const p=parts.getX(i)
     parts.setXY(i,15,p===1||p===3||p===8?0:p===4?2:1)
   }
   return g
 }
 const audience=Object.fromEntries(['hatband','overcoat','felt','cloche','hair','cap','waves'].map(name=>['guest-'+name,standing(opening[name])]))
 const distant=clothes.distant.getAttribute('joint')
 for(let i=0;i<distant.count;i++)distant.setX(i,6)
 return {...clothes,...crewClothes(),...opening,...audience,passenger:standing(clothes.fedora),
   footprint:new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5)}
}

// The same function runs in the color pass and directional shadow pass.
// Feet stay in the coordinate system of the moving barge, walk or staging.
const cue=t=>onScreen(t).toFixed(6)
const movement=`
 uniform float walkTime;
 uniform float stroke;
 attribute vec4 textile;
 attribute vec2 joint;
 mat2 turn(float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c);
 }
 vec3 workPose(vec3 p,inout vec3 n,float seed){
   float role=joint.x;
   if(joint.y==0.)return p;
   float t=walkTime+seed;
   float setback=abs(instanceMatrix[3].z)-${halfWidth};
   bool onCable=role==14.&&abs(setback-1.)<.09&&abs(instanceMatrix[2].x)>.81;
   float lean=.05+.025*sin(1.7*t);
   if(role==11.)lean=.41+.117*sin(1.14*t);
   if(role==12.)lean=.02+.041*cos(1.54*t);
   if(role==15.)lean=.018*sin(t);
   if(role==14.)lean=.186+.067*cos(2.31*t);
   if(role>=18.)lean=(role==18.?.29:.62)+.09*sin(2.3*t+instanceMatrix[3].z*2.);
   if(role==16.)lean=.188+stroke*.54;
   if(role==17.)lean=(.487+.016*cos(t))*smoothstep(.75,1.17,p.y);
   float twist=.047*sin(1.41*t);
   if(joint.y==2.){
     float gaze=.17*sin(.97*t)+.08*cos(2.1*t);
     float pitch=(role==13.?.41:role==14.?-.06:.025)+.056*sin(1.735*t);
     if(onCable){
       float glance=smoothstep(${cue(39.5)},${cue(40.04)},walkTime)*(1.-smoothstep(${cue(40.21)},${cue(40.63)},walkTime));
       gaze-=(instanceMatrix[3].x< -122.?.91:.42)*glance;
       pitch+=.212*glance;
     }
     if(role>=18.)pitch=-.16;
     if(role==15.)gaze+=.48*sin(seed*4.13)+.18*cos(t*.79);
     if(role==16.){gaze*=.11;pitch=-.087;}
     if(role==17.){gaze*=.07;pitch=.412;}
     mat2 look=turn(gaze),tilt=turn(pitch);
     p.xz=look*p.xz;
     p.xy=tilt*(p.xy-vec2(.024,1.495))+vec2(.024,1.495);
     n.xz=look*n.xz;n.xy=tilt*n.xy;
   }else if(abs(joint.y)>=3.){
     if(role==13.&&joint.y>0.){
       // The elbow folds first, then the whole arm comes up in a long signal.
       float lift=smoothstep(-.81,.49,sin(t*1.54));
       if(joint.y==4.){
         mat2 flex=turn(-.58+.51*lift+.24*sin(t*3.12));
         p.xy=flex*(p.xy-vec2(.236,1.629))+vec2(.236,1.629);
         n.xy=flex*n.xy;
       }
       mat2 raise=turn(-.63+.91*lift+.061*cos(t*3.12));
       p.xy=raise*(p.xy-vec2(0.,1.404))+vec2(0.,1.404);
       n.xy=raise*n.xy;
     }else if(role>=18.){
       float fixedHand=smoothstep(.18,role==18.?.4:.47,p.x);
       lean*=1.-fixedHand;twist*=1.-fixedHand;
       p.y+=fixedHand*dot(p.xz,vec2(instanceMatrix[0].y,instanceMatrix[2].y));
     }else if(role==16.){
       float grip=smoothstep(.176,.446,p.x);
       p.x+=stroke*grip;
       lean*=1.-grip;twist*=1.-grip;
     }else if(role==17.){
       lean*=1.-smoothstep(.063,.326,p.x);twist=0.;
     }else if(onCable){
       // Follow the growing bundle. As a hand slides along a strand its
       // height tracks that strand's grade, independent of shoulder motion.
       float grip=smoothstep(.211,.418,p.x);
       float early=1.-smoothstep(${cue(34.69)},${cue(39.42)},walkTime);
       float reach=(p.x+setback-.971+early*.142)/length(instanceMatrix[0].xyz);
       float slide=.063*sin(t*2.17+sign(joint.y)*1.57);
       p.x=mix(p.x,reach,grip);p.z+=slide*grip;
       p.y+=mix(.027*sin(t*3.69+sign(joint.y)),p.z*instanceMatrix[2].y,grip);
       lean*=1.-grip;twist*=1.-grip;
     }else if(role==14.){
       float hold=1.-smoothstep(.203,.423,p.x);
       p.x=mix((p.x+.019)/length(instanceMatrix[0].xyz),p.x,hold);
       lean*=hold;twist*=hold;
     }else if(role<12.){
       mat2 sway=turn(.07*sin(t*1.46+joint.y));
       p.xy=sway*(p.xy-vec2(0.,1.404))+vec2(0.,1.404);
       n.xy=sway*n.xy;
     }
   }
   mat2 bend=turn(-lean),shift=turn(twist);
   p.xy=bend*(p.xy-vec2(0.,.981))+vec2(0.,.981);
   p.xz=shift*p.xz;
   n.xy=bend*n.xy;n.xz=shift*n.xz;
   return p;
 }
 vec3 dressPose(vec3 p,inout vec3 n){
   float width=length(instanceMatrix[0].xyz);
   float height=length(instanceMatrix[1].xyz);
   float seed=fract(height*183.6+width*59.1);
   if(joint.x>=10.){
     p=workPose(p,n,seed*7.);
     // Boots sit flush on a sloped station. The knees absorb the rise so
     // the torso remains level and the worker keeps both feet planted.
     float grade=dot(p.xz,vec2(instanceMatrix[0].y,instanceMatrix[2].y));
     p.y-=grade*smoothstep(.145,.819,p.y)/height;
     return p;
   }
   if(joint.x==6.)return p;
   float seconds=walkTime-${cue(52.84)};
   float rate=${gait.pace}+${gait.variation}*sin(width*${gait.frequency}.);
   float stepLength=1.22+.136*sin(seed*24.);
   float cycle=fract(seconds*rate/stepLength+seed);
   float phase=cycle*6.283185;
   float u=fract(cycle+(joint.y>0.?.5:0.));
   float back=clamp((u-.54)/.46,0.,1.);
   float rise=sin(3.141593*back);
   float stepX=stepLength*(u<.54?.27-u:-.27*cos(3.141593*back));
   float h=p.y;
   p.y+=.019*cos(2.*phase+3.141593)*smoothstep(.1,.88,h);
   if(joint.x==1.||joint.x==8.){
     float foot=clamp((.853-h)/.719,0.,1.);
     float shin=joint.x==8.?1.-.53*smoothstep(.14,.453,h):1.;
     p.x+=shin*(stepX*foot+.113*rise*pow(max(0.,sin(3.141593*foot)),1.6));
     p.y+=.133*rise*foot;
   }else if(joint.x==2.){
     mat2 swing=turn(-stepX*1.05);
     p.xy=swing*(p.xy-vec2(0.,1.408))+vec2(0.,1.408);
     n.xy=swing*n.xy;
   }else if(joint.x==3.){
     float drape=1.-smoothstep(.38,1.04,h);
     p.x+=(.024*cos(phase*2.)-.42*stepX*clamp(p.z/.127,-1.,1.))*drape;
   }else if(joint.x==4.){
     float gaze=.44*sin(seconds*.84+seed*31.)+.17*sin(seed*13.)+.067*cos(phase);
     if(joint.y!=0.){
       // The two children notice the raised camera as they pass.
       float closer=smoothstep(.6,5.2,seconds);
       mat2 tilt=turn(.066+.226*closer);
       p.xy=tilt*(p.xy-vec2(.03,1.496))+vec2(.03,1.496);
       n.xy=tilt*n.xy;
       gaze=mix(gaze,-joint.y*(.097+.076*closer),.47+.51*closer);
     }
     mat2 head=turn(gaze);
     p.xz=head*p.xz;n.xz=head*n.xz;
   }else if(joint.x==5.){
     mat2 greet=turn(.227*sin(seconds*5.14)+.084*cos(seconds*2.23));
     p.yz=greet*(p.yz-vec2(1.205,.317))+vec2(1.205,.317);
     n.yz=greet*n.yz;
   }
   p.z+=.021*sin(phase)*smoothstep(.15,1.42,h);
   return p;
 }
`

export function walking(shader,clock,color){
 shader.uniforms.walkTime=clock
 // Pull the gloves back with the tool, including a reverse seek.
 shader.uniforms.stroke={get value(){return riveter(month(clock.value/duration))}}
 shader.vertexShader=movement+shader.vertexShader
 if(color){
   shader.vertexShader='varying vec4 weave;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     vec3 posed=dressPose(position,objectNormal);
   `).replace('#include <begin_vertex>','vec3 transformed=posed;')
   .replace('#include <color_vertex>',`
     #include <color_vertex>
     weave=vec4(position,textile.a);
     float seed=fract(length(instanceMatrix[0].xyz)*107.);
     if(textile.a< -1.5){
       vec3 tint=seed<.24?vec3(.142,.126,.11):seed<.58?vec3(.44,.36,.31):vec3(1.);
       vColor.rgb=textile.rgb*tint;
     }else if(textile.a<0.){
       vec3 complexion=mix(vec3(.42,.32,.29),vec3(1.06,1.14,1.18),sqrt(fract(seed*7.)));
       vColor.rgb=textile.rgb*complexion;
     }else vColor.rgb=textile.rgb*mix(vec3(1.),vColor.rgb,textile.a);
   `)
   shader.fragmentShader='varying vec4 weave;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     // Keep wear fixed to the garment while a sleeve or shoulder flexes.
     float nearby=1.-smoothstep(4.,18.,length(vViewPosition));
     if(nearby>0.){
       vec2 warp=weave.xy+weave.z*vec2(.773,.308);
       float wear=field(warp*.7)+.54*field(warp*.163);
       float grain=field(warp*1.81);
       float dyeStrength=weave.w<-.5&&weave.w> -1.5?.076:.196;
       diffuseColor.rgb*=1.+nearby*dyeStrength*(1.54*wear+grain);
     }
   `)
 }else shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 dummyNormal=vec3(0.);
   vec3 transformed=dressPose(position,dummyNormal);
 `)
}
