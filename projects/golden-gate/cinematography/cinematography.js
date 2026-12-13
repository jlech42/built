// Scores are keyed to the construction calendar. Every move, including those
// riding on a machine, must give the same camera after a reverse seek.
import {mix,clamp,progress,road,cable,span,halfWidth,ease} from '../research/survey.js'
import {arm} from '../construction/span.js'
import {shuttle,pressAt,grade} from '../construction/spinning.js'
import {joint,gathering,approach,replaced,clear} from '../construction/ceremony.js'
import {liftingHeight,pavingAt,reach} from '../construction/floor.js'
import {liftStart,liftEnd,onScreen,duration} from '../construction/timeline.js'
import {dolly,lookFrom as lens} from '../../../engine/cameras/dolly.js'

// Aim x/y, horizontal distance, azimuth, eye y, screen x/y, aim z, vertical FOV.
const wide=[0,114,631,.634,154,.739,.433,0,34]
const north=[-span,112,612,.814,133,.64,.44,0,34]
const deck=[-45,85,259,.464,127,.61,.44,0,34]
const point=[383,43,302,.84,36,.63,.431,-18,33]
const aerial=[-621,87,1924,1.238,612,.486,.443,0,37]
const low=[-12,68,604,.806,8,.669,.477,0,39]
const angles=[null,wide,north,deck,point,aerial,low]

function director(t,portrait){
 const glide=(lo,hi,a,b)=>dolly(a,b,progress(t,lo,hi))
 // A crossing at water level. Track the outbound ferry, then leave it to
 // discover the trestle advancing out of the yard on the opposite shore.
 if(t<2.12){
   const run=onScreen(t)*33*55/duration
   const x=-221+run*Math.cos(1.84),z=-74-run*Math.sin(1.84)
   return glide(.13,2.12,[x,9,151,.59,10,.626,.527,z,30],[x,12,206,.20,34,.65,.493,z,31])
 }
 if(t<3.96)return glide(2.12,3.96,[357,20,264,1.375,53,.593,.458,-53,35],[259,17,296,1.07,95,.59,.443,-64,36])
 if(t<6){
   const x=342-67.27*(t-2.08),z=-84+13.14*(t-2.08)
   return glide(3.96,6,[x+4,13.2,47,2.12,18.5,.636,.466,z-1.3,42],[x+4,11.1,29,2.51,9.2,.655,.442,z-1.3,42])
 }
 // Portrait follows the signal crew. The wide view includes the barge.
 if(portrait&&t<7){
   const run=Math.min(50,(t-2.08)/.096)*335.28/51
   const x=342-Math.cos(.193)*run,z=-84+Math.sin(.193)*run
   return glide(6,7,lens([x-9,11,z+8],[x+2,9.81,z+2.7],39,.59,.44),
     lens([x-5.6,9.96,z+6.4],[x+2,9.61,z+2.81],38,.59,.44))
 }
 if(t<7.42)return glide(portrait?7:6,7.42,[62,11,181,1.363,56,.543,.449,-29,33],[26,10,119,1.186,30,.643,.458,-23,34])
 if(t<7.82)return glide(7.42,7.82,lens([107,13,-67],[135.53,5.6,-43.65],36,.612,.445),lens([116,8.5,-63],[134.2,5,-43.6],39,.627,.445))
 if(t<9.96)return glide(7.82,9.96,[61,11,160,1.37,53,.644,.428,-31,36],[27,13,122,1.1,38,.641,.442,-24,37])
 if(t<10.2)return glide(9.96,10.2,lens([134,4.1,2],[185,5.9,-53],33,.623,.426),lens([144,3.2,-13],[184,5.6,-53],34,.637,.446))

 // Two shores. The Marin steel is climbing while work on the south side
 // remains below the waterline.
 if(t<11.39)return glide(10.2,11.39,[-span,27,166,.77,24,.66,.458,0,36],[-span,44,181,.49,33,.651,.425,0,35])
 if(t<14.22)return glide(11.39,14.22,[-span,50,193,1.06,94,.63,.458,0,36],[-span,85,264,.74,158,.656,.411,0,37])
 if(t<15.05)return glide(14.22,15.05,[6,10,101,1.96,19,.639,.436,-18,34],[6,12,87,1.726,14,.631,.432,-18,34])
 if(t<16.22){
   const h=mix(150,187,progress(t,15.05,16.22))
   return glide(15.05,16.22,lens([-1235,h+27,53],[-span,h+3,11],39,.606,.434),lens([-1248,h+7,29],[-span,h+3,8],42,.63,.433))
 }
 // Hold the fort corner, excavation and pylon crowns in the same
 // sightline before the cut above the headland (HABS CAL,38-SANFRA,4-1).
 if(t<17.005)return glide(16.22,17.005,
   lens([492,8.9,36.6],[365,17,-25.6],49,.57,.456),
   lens([482,6.64,31.9],[365,16,-27.1],49,.567,.456))
 if(t<17.87)return glide(17.005,17.87,[357,36,245,.548,53,.634,.436,-16,34],[349,51,219,.282,61,.657,.424,-12,35])
 if(t<18.11)return glide(17.87,18.11,[-span,106,477,.986,27,.654,.464,0,36],[-span,118,525,.736,53,.662,.455,0,34])
 if(t<19.89)return glide(18.11,19.89,lens([67,14,-61],[17,7.6,-17],37,.655,.421),lens([53,16,-26],[18,6.2,4],40,.629,.432))
 if(t<21.74)return glide(19.89,21.74,[1,5,128,.892,93,.579,.436,1,34],[0,5,94,.047,121,.608,.441,0,36])
 if(t<22.84)return glide(21.74,22.84,[0,1,76,.281,83,.609,.421,0,37],[0,-2,49,.016,58,.625,.406,0,38])
 if(t<24.22)return glide(22.84,24.22,[0,4,113,.665,49,.608,.417,0,34],[0,9,121,.374,26,.601,.449,0,35])
 if(t<26.2)return glide(24.22,26.2,[0,21,168,.928,9,.624,.47,0,35],[0,59,239,.469,34,.655,.44,0,36])

 // Rise past the outside ladder looking up at the two booms. The
 // foreground stage stays large while the steel clears the far leg.
 if(t<liftStart){
   if(portrait)return glide(26.2,liftStart,lens([166,121,-145],[0,97,-6],36,.648,.462),lens([135,162,-72],[0,143,-4],37,.619,.463))
   const frame=glide(26.2,liftStart,lens([50,64,-7],[0,95,-3],76,.61,.391),lens([81,148,-34],[0,139,-4],60,.62,.412))
   frame[4]+=13*Math.sin(Math.PI*progress(t,26.2,liftStart))
   return frame
 }
 if(t<liftEnd)return lens([116,171,-62],[0,147,-4],37,.614,.442)
 if(t<29.74)return glide(liftEnd,29.74,lens([48,155,-49],[0,140,-11],42,.64,.436),lens([180,221,-133],[0,188,0],38,.657,.426))
 if(t<31.04)return glide(29.74,31.04,[0,112,547,.704,115,.692,.449,0,35],wide)

 // Crossing the strait. On the footwalk stay inside the two rope rails,
 // then pace a single spinning wheel as it passes the adjusting station.
 if(t<32.84)return glide(31.04,32.84,[-640,104,1468,.742,257,.475,.43,0,36],[-640,99,1387,.59,209,.492,.411,0,36])
 if(t<33){
   const x=mix(-546,-549,progress(t,32.84,33))
   return lens([x,cable(x)-.59,halfWidth-.57],[x-8,cable(x-8)-(portrait?1.68:.68),halfWidth+.55],
     portrait?51:53,.549,portrait?.438:.465)
 }
 if(t<35.62)return glide(33,35.62,[0,158,371,.673,226,.696,.422,0,33],[-31,189,182,.42,231,.697,.431,4,37])
 if(t<36.44){
   const x=shuttle(t),y=cable(x)
   return glide(35.62,36.44,[x,y,41,1.68,y+14.6,.643,.435,halfWidth,38],[x,y,24,2.01,y+6.1,.62,.415,halfWidth,37])
 }
 if(t<36.86){
   // Pace the axle. The loop trails to screen right, with open water
   // behind it and the adjusting crew passing through the lower frame.
   const x=mix(-121.92,shuttle(t),.735),y=cable(x)+.87,z=halfWidth
   return glide(36.44,36.86,lens([x-1.8,y+2.27,z+10.17],[x,y,z],43,.63,.418),
     lens([x-2.41,y+2.49,z+10.22],[x,y,z],42,.58,.422))
 }
 if(t<38.58)return glide(36.86,38.58,[-1267,143,430,2.56,224,.535,.451,0,34],[-1211,137,514,2.78,262,.548,.427,0,34])
 if(t<39.42)return glide(38.58,39.42,lens([-1878,92,-145],[-1745,49,0],36,.598,.433),lens([-1838,73,-115],[-1747,47,0],37,.62,.418))
 if(t<40.68){
   const x=-121.92,y=cable(x)
   return glide(39.42,40.68,lens([x-6.41,y+.57,16.67],[x-.09,y-.36,14.96],36,.631,.401),lens([x-3.03,y+.12,16.35],[x-.19,y-.32,14.96],42,.648,.392))
 }
 if(t<41.264)return glide(40.68,41.264,[-279,126,404,.754,185,.64,.411,0,35],[-232,136,352,.661,158,.651,.429,3,36])
 if(t<41.307){
   const x=pressAt(t,1),y=cable(x),z=halfWidth
   return glide(41.264,41.307,lens([x+7.9,y+7.9*grade(x)-1.12,z+5],[x,y-.54,z+.24],36,.607,.42),
     lens([x+6.7,y+6.7*grade(x)-.96,z+3.25],[x,y-.54,z+.24],42,.591,.417))
 }
 if(t<41.812){
   const x=-152.4,y=cable(x),z=halfWidth
   return glide(41.307,41.812,lens([x-2.6,y+1.63,z+3.32],[x,y+.04,z],43,.614,.43),
     lens([x-1.78,y+.31,z+3.5],[x,y-.24,z],45,.596,.446))
 }

 // The derricks work from the towers toward midspan. Stay close to the
 // barge and keep the incoming beam in view as it clears the water.
 if(t<42.802){
   const x=-arm(t),y=liftingHeight(t,41.812,41.812,42.802,x)
   return glide(41.812,42.802,[x,y+4.8,77,2.35,11.7,.637,.47,0,39],[x,y+1.9,61,2.884,90,.619,.417,0,38])
 }
 if(t<43.97){
   const x=-arm(t)+reach,y=road(x)
   return glide(42.802,43.97,[x,y+4,98,2.08,121,.636,.427,0,34],[x,y+3,69,2.57,94,.62,.41,0,36])
 }
 if(t<44.7){
   const x=-arm(t)+64,y=road(x)
   return glide(43.97,44.7,[x,y-8,93,.536,40,.611,.404,2,36],[x,y-9,68,.319,51,.62,.43,4,41])
 }
 if(t<45.65)return glide(44.7,45.65,[0,108,601,.619,181,.742,.405,0,34],[-74,111,616,.46,210,.691,.416,0,35])
 if(t<46)return [-640,83,487,1.576,221,.549,.404,0,33]
 if(t<46.34)return glide(46,46.34,[-640,83,336,1.576,147,.549,.404,0,33],[-640,83,245,1.461,128,.597,.418,0,34])
 // Look between the truss ends. Separate the two lines of sockets
 // and keep each outer tread above its own free ends.
 if(t<46.458)return glide(46.34,46.458,
   lens([-596,122,140],[-640,55,0],50,.579,.449),
   lens([-613,115,123],[-640,53,0],56,.584,.463))
 if(t<46.534){
   const x=-span/2,y=liftingHeight(t,46.34,46.458,46.568,x)
   return glide(46.458,46.534,[x,y+4,56,1.994,13,.585,.455,0,39],[x,y+9.2,58,2.151,51,.609,.422,0,43])
 }
 if(t<46.57){
   const x=-span/2,y=liftingHeight(t,46.34,46.458,46.568,x)
   return glide(46.534,46.57,lens([-664,y+5.44,44],[x,y+1,0],37,.582,.446),lens([-652,y+2.6,31],[x,y+.14,0],36,.579,.423))
 }
 if(t<47.42)return glide(46.57,47.42,lens([-615,93,24],[-640,83,0],34,.625,.452),lens([-625,87,17],[-640,83,0],37,.668,.451))
 if(t<48.58)return glide(47.42,48.58,[-438,90,728,.862,332,.637,.446,0,35],[-291,85,742,.613,285,.653,.449,0,35])
 if(t<49.52)return glide(48.58,49.52,[381,43,288,.875,36,.62,.462,-12,31],[391,43,231,1.213,15,.64,.435,-18,32])
 if(t<50.48)return glide(49.52,50.48,[-173,77,292,2.854,19,.646,.453,1,34],[-177,77,297,2.923,13,.636,.448,1,34])
 if(t<50.516){
   const x=pavingAt(t),y=road(x)
   return glide(50.48,50.516,lens([x+13.8,y+9.2,8.6],[x+.38,y+.58,.81],36,.595,.44),lens([x+8.6,y+5.72,7.6],[x+.74,y+.55,1.7],36,.603,.432))
 }
 if(t<51.58)return glide(50.516,51.58,[12,83,437,1.419,296,.561,.414,0,35],[74,86,437,1.053,269,.602,.43,0,36])
 if(t<51.84)return glide(51.58,51.84,[0,78,604,.806,13,.669,.446,0,39],[0,87,565,.708,23,.663,.469,0,38])
 if(t<clear){
   const [x,y,z]=joint
   if(t<approach)return glide(gathering,approach,lens([x+23,y+9.8,-10],[x,y,7.7],36,.611,.397),lens([x+13,y+4.9,-5],[x,y,9.1],39,.643,.389))
   if(t<52.332)return glide(approach,52.332,
     lens([x+2.23,y+.651,12.399],[x,y+.111,12.123],35,.665,.46),
     lens([x+1.724,y+.507,12.583],[x,y+.082,12.137],34,.643,.445))
   if(t<replaced)return glide(52.332,replaced,lens([x+.43,y+.121,z-.437],[x,y-.013,z-.058],35,.614,.411),lens([x+.202,y+.041,z-.237],[x,y-.006,z-.004],28,.623,.416))
   return glide(replaced,clear,lens([x+.202,y+.041,z-.237],[x,y-.006,z-.004],28,.623,.416),lens([x+.281,y+.068,z-.308],[x,y-.024,z],32,.625,.403))
 }
 if(t<52.87){
   const x=mix(106.7,110.1,progress(t,52.84,52.87))
   return lens([x,road(x)+2.12,.12],[16,road(16)+3.9,.17],41,.527,.366)
 }
 if(t<52.889){
   const x=mix(113,110,progress(t,52.87,52.889))
   return lens([x,road(x)+1.66,9.48],[59,road(59)+2.9,2],38,.606,.37)
 }
 return glide(52.889,52.91,[0,106,524,.453,141,.743,.43,0,34],wide)
}
const closeLenses=[[3.96,6],[7.42,7.82],[9.96,10.2],[15.05,16.22],[18.11,19.89],
 [6,7],[21.74,22.84],[liftEnd,29.74],[32.84,33],[35.62,36.86],[39.42,40.68],
 [41.264,44.7],[46.458,47.42],[50.48,50.516],[gathering,52.889]]
const closeShot=t=>closeLenses.some(([a,b])=>t>=a&&t<b)
// An introductory pass over the late-summer works. The timeline itself
// always opens on the January 1933 ferry, even after returning to the title.
export const titleStart=44.36,titleEnd=45.47
function title(t,aspect){
 const u=progress(t,titleStart,titleEnd)
 const a=dolly(lens([442,144,303],[0,112,0],34,.758,.504),lens([401,126,375],[0,114,0],33,.752,.507),u)
 // Leave both towers clear of the title's letterforms. Solve the
 // horizontal angle from their projected separation on a wide screen.
 const k=(a[5]-mix(.482,.439,u))*aspect*2*Math.tan(a[8]*Math.PI/360)
 a[3]=Math.atan(k)+Math.asin(clamp(k*a[2]/(span*Math.hypot(1,k))))
 const b=dolly(lens([784,216,257],[-29,121,0],39,.691,.308),lens([767,185,278],[-29,122,0],40,.706,.311),u)
 return dolly(a,b,clamp((1.15-aspect)/.35))
}
export function compose(t,mode,aspect){
 if(mode==='title')return title(t,aspect)
 let [x,y,d,theta,h,sx,sy,z,fov]=angles[mode]||director(t,aspect<1)
 const narrow=clamp((1.39-aspect)*1.32)
 // Portrait compositions in which a simple crop loses one of the two
 // endpoints. Frame the tramway down its axis and look along the final gap.
 if(!mode&&narrow){
   let portrait
   if(t<2.12){
     portrait=[x,11,294,.424,h+9,.558,.346,z,36]
   }else if(t>=16.22&&t<17.005){
     portrait=dolly(lens([494,9.4,34.7],[368,18,-9],66,.533,.364),
       lens([485,7.64,31.9],[368,16,-9],66,.533,.365),progress(t,16.22,17.005))
   }else if(t>=31.04&&t<32.84){
     portrait=dolly(lens([821,267,289],[-483,110,0],39,.405,.347),lens([754,218,256],[-498,114,0],39,.408,.343),progress(t,31.04,32.84))
   }else if(t>=36.86&&t<38.58){
     portrait=dolly([-1267,143,558,2.937,232,.314,.348,0,43],
       [-1211,137,650,2.991,249,.372,.339,0,45],progress(t,36.86,38.58))
   }else if(t>=45.65&&t<46.458){
     portrait=t<46?lens([-96,319,334],[-640,84,0],48,.483,.368):
       t<46.34?lens([-312,208,167],[-640,84,0],45,.493,.344):
       dolly(lens([-513,132,144],[-640,56,0],56,.423,.354),lens([-564,122,132],[-640,53,0],63,.501,.359),progress(t,46.34,46.458))
   }
   if(portrait)return dolly([x,y,d,theta,h,sx,sy,z,fov],portrait,narrow)
 }
 const close=!mode&&closeShot(t)
 sx=mix(sx,close?.502:.558,narrow);sy=mix(sy,close?.349:.337,narrow)
 if(close){
   // Keep the eye out of girders and lamp posts. Widen the lens rather
   // than blindly backing through objects when the device is upright.
   fov*=1+narrow*.53
   if(t<gathering&&(t<32.84||t>=33)){
     d*=1+narrow*.226
     h+=(h-y)*narrow*.226
   }
 }else{
   d*=1+narrow*.461
   if(narrow&&Math.abs(x)<36&&d>724){theta-=narrow*.385;sx+=narrow*.127}
   if(narrow&&mode===5){theta-=narrow*.55;d*=1+.34*narrow}
 }
 return [x,y,d,theta,h,sx,sy,z,fov]
}
