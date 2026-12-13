import {momentAt} from './moments.js'
import {studyCamera} from './studies.js'
import {dolly} from '../../../engine/cameras/dolly.js'
import {level,deck,clamp,mix,during} from '../research/survey.js'
import {clock,day,state,opening} from '../construction/timeline.js'
import {load} from '../construction/rigging.js'

// Frames are expressed as [camera, aim, vertical field of view]. A shot is
// sampled in story seconds, so changing direction never launches a tween.
const frame=(eye,target,vertical)=>[...eye,...target,vertical]
const cut=(code,a,b,portrait=1.41,close=false)=>({start:clock.onScreen(day(code)),a,b,portrait,close})
const cuts=[
  cut(317,frame([236,218,-286],[0,27,0],44),frame([101,67,-79],[11,-5,0],39),1.81),
  cut(326,frame([88,29,-48],[31,-2,-4],47),frame([65,22,-41],[27,-5,-4],48),1.39),
  cut(401,frame([37.6,-2.1,-14.8],[27.9,-9.53,-8.6],39),frame([33.6,-5,-13],[27.9,-8.6,-8.6],43),1.46,true),
  cut(407,frame([64,26,-32],[26,-6,-2],44),frame([18,36,-56],[21,-2,-8],50),1.55),
  cut(416,frame([114,70,-54],[5,-4,0],42),frame([139,72,-85],[2,2,0],39),1.95),
  cut(426,frame([126,49,-66],[5,11,0],41),frame([162,71,-119],[3,23,0],35),1.8),
  cut(521,frame([134,56,-114],[1,22,0],35),frame([149,74,-82],[3,37,0],37),1.82),
  cut(609,frame([6,25.47,33.72],[-.53,23.75,27.68],34),frame([1.53,24.44,34.1],[-.48,23.84,27.68],32),1.62,true),
  cut(618,frame([108,64,75],[21,36,4],38),frame([76,63,89],[14,48,1],39),1.58),
  cut(625,frame([154,69,-61],[18,65,0],57),frame([183,87,-76],[7,73,0],51),1.42),
  cut(708,frame([172,144,-157],[0,89,0],38),frame([128,175,-144],[0,124,0],41),1.61),
  cut(724,frame([85,180,-68],[20,146,-17],39),frame([49,173,-44],[25,159,-20],39),1.58,true),
  cut(726,frame([23.2,162.8,-16.82],[27.9,161.57,-20.12],37),frame([24.52,162.22,-16.12],[27.66,161.27,-19.79],39),1.62,true),
  cut(727,frame([126,173,-129],[0,128,0],39),frame([172,166,-143],[0,141,0],39),1.51),
  cut(806,frame([51,10,24],[38,1.57,12.67],36),frame([56,7,26],[38,1.26,12.67],34),1.57,true),
  cut(827,frame([-182,269,-177],[0,209,0],41),frame([-225,320,-134],[0,269,0],38),1.48),
  cut(917,frame([102,368,-83],[0,295,0],43),frame([61,349,-69],[0,313,0],42),1.77),
  cut(919,frame([28,329,-34],[20,323,-12.1],38),frame([24,328,-29],[21,325,-12.2],41),1.53,true),
  cut(920,frame([151,270,-170],[0,266,0],40),frame([164,288,-192],[0,274,0],37),1.44),
  cut(1016,frame([109,22,45],[39,126,0],61),frame([101,14,42],[33,145,0],66),1.21),
  cut(1027,frame([82,18.8,15],[66,16.75,3.78],42),frame([77,21,6],[65.8,19.18,3.41],41),1.42,true),
  cut(1111,frame([101,357,-96],[0,341,0],41),frame([85,371,-101],[0,352,0],41),1.5),
  cut(1119,frame([-112,378,-69],[0,352,0],41),frame([-85,368,-91],[0,352,0],43),1.34),
  cut(1210,frame([75,362,-84],[0,353,0],42),frame([73,360,-91],[0,354,0],41),1.28),
  cut(1216,frame([103,313,-140],[0,355,0],31),frame([113,315,-143],[0,355,0],30),1.87),
  cut(1217,frame([57,392,-63],[0,359,0],41),frame([101,404,-77],[0,348,0],38),1.42),
  cut(305,frame([73,1.85,2.35],[65.65,2.58,0],64),frame([73,1.97,-1],[65.65,7.12,0],78),2.14,true),
  {start:clock.onScreen(opening-4),a:frame([317,368,-388],[0,207,0],56),
    b:frame([448,245,-468],[0,210,0],49),portrait:1.45}
]
const easeFov=(f,m)=>360/Math.PI*Math.atan(Math.tan(f*Math.PI/360)*m)
export function compose(v,aspect,portrait,close=false){
  const narrow=1-during(aspect,.57,1.27)
  const expand=mix(1,portrait,narrow)*Math.max(1,Math.sqrt(.43/aspect))
  return {eye:v.slice(0,3),target:v.slice(3,6),vertical:easeFov(v[6],expand),
    fx:mix(.5,.632,during(aspect,.74,1.36)),fy:mix(.451,.35,narrow),close}
}
export function directed(t,aspect){
  const seconds=clock.onScreen(t)
  const moment=momentAt(seconds)
  if(moment)return studyCamera(moment,aspect)
  const i=Math.max(0,cuts.findLastIndex(c=>c.start<=seconds+1e-7))
  const {start,a,b,portrait,close}=cuts[i]
  const u=clamp((seconds-start)/((cuts[i+1]?.start??clock.duration)-start))
  const v=dolly(a,b,u)
  if(start===clock.onScreen(day(609))){
    const x=-12+(seconds-50)*1.54
    v[0]+=x; v[3]+=x
  }else if(start===clock.onScreen(day(806))){
    const {x,y}=load(t)
    v[1]+=y; v[4]+=y; v[3]+=(x-38.11)*.84
  }else if(start===clock.onScreen(day(1027))){
    // Follow the carved stone up, leaving headroom for the tackle.
    v[4]+=2.28*during(seconds-start,.6,3.12)
  }
  if(start===clock.onScreen(day(305))){
    // Give the doors a beat at eye level before tilting up the piers.
    v[4]=mix(a[4],b[4],during(u,.46,1))
    return {...compose(v,aspect,portrait,true),sun:[.82,1.06,.68],range:26}
  }
  if(start===clock.onScreen(day(726))){
    // Stay on the same side of both men. At seating, cut along the
    // meeting faces for the first bolt before the Hine study takes over.
    const detail=seconds>=98.65
    const shot=detail?frame([25.36,162.45,-17.48],[27.91,161.21,-19.99],35.5):v
    return {...compose(shot,aspect,detail?1.79:portrait,true),range:6,sun:[.41,.9,.84]}
  }
  return compose(v,aspect,portrait,close)
}
export function overview(t,aspect,angle=0,scale=1,near=false){
  const s=state(t)
  const top=level(Math.max(1,s.steel))+s.mast*60.96
  const theta=-.87+angle
  const h=near?Math.max(-4,top-15):Math.max(-3,top*.51)
  const distance=(near?mix(126,85,during(top,80,deck)):Math.max(208,152+1.18*top))*scale
  const v=frame([Math.cos(theta)*distance,h+Math.max(33,.17*distance+46*(1-during(top,0,90))),Math.sin(theta)*distance],
    [0,h,0],near?44:46)
  return compose(v,aspect,near?1.64:mix(1.96,1.49,during(top,52,170)),near)
}
export function cameraFor(t,aspect,mode='story',angle=0,scale=1){
  return mode==='story'?directed(t,aspect):overview(t,aspect,angle,scale,mode==='work')
}
