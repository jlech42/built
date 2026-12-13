import {progress,ease,mix,colors as C,sides,halfWidth} from '../research/survey.js'
import {liftAt,seat,cell,length,boom,centre,perch,jump,duration} from '../lift/motion.js'
import {liftStart,liftEnd,liftTime} from './timeline.js'
import {courseClosed} from './traveler.js'
const {rope,tar,steel,iron,coal,red,primer,lip,timber,wood,planks,dark}=C

const sling=3.33,outer=-centre,reach=7.25
// The close-up uses east, up, south, with its origin on the receiving
// course. At the cut, map that same load and hook back to the bridge axes.
export function eastPick(t){
 const q=liftAt(liftTime(t)??(t<liftStart?0:duration))
 return {x:q.z,z:-(outer+q.x),hook:seat+q.hook,yaw:q.yaw,head:seat+q.head}
}

// Six open 3½ ft cells. Segmented flanges give the edges a readable
// silhouette even when the outer plates are in shadow. The wide model
// carries the same lifting lugs as the close shot, down to the foot angles.
function shopUnit(kit,h,hanging=true){
 const {box,line,near}=kit
 const top=-sling,lo=top-h,y=top-h*.5
 box(dark,0,lo+.22,0,cell*3,.393,cell*2)
 for(let c of [-1.5,-.5,.5,1.5])box(iron,c*cell,y,0,.073,h,cell*2)
 for(let c of [-1,0,1])box(c?primer:iron,0,y,c*cell,cell*3+.072,h,.065)
 for(let j of sides){
   const end=cell*1.5*j
   box(red,end,y,0,.083,h,2*cell+.085)
   box(lip,end+.052*j,y,0,.058,h,.102)
   for(let k of sides){
     const px=j*cell,pz=k*(cell-.019)
     if(hanging)line(rope,0,-.894,0,px,top+.114,pz,.071)
     box(iron,px,top-.164,pz,.236,.743,.102)
     line(steel,px,top+.096,pz-.085,px,top+.096,pz+.085,.139)
     box(iron,end,y,pz,.162,h,.168)
     box(red,.5*cell*j,y,pz+.073*k,.184,h,.063)
     box(dark,end,y,pz-.098*k,.164,h,.058)
   }
   for(let v of [lo+.126,top-.22]){
     box(iron,0,v,(cell+.043)*j,3*cell+.22,.247,.15)
     box(lip,end,v+.096,0,.165,.076,cell*2+.146)
   }
 }
 near(93,()=>{
   for(let k of sides){
     for(let px of [-1.5,-.5,.5,1.5]){
       for(let v of [lo+.103,lo+.269,top-.261]){
         line(iron,px*cell,v,k*(cell+.044),px*cell,v,k*(cell+.158),.079)
       }
     }
     for(let j of sides)box(iron,.883*j,lo+.338,1.134*k,.335,.631,.094)
   }
 })
}

// Lift the signalman above the stiff legs on a separate mast platform.
// Western Construction News, July 1935, pp.184–5. The lights and rails
// are interpreted here. The hoisting engines remained on the pier.
function nest(kit,k,px,pz){
 const {box,beam,person,line,ball,near}=kit
 const level=perch(-k)[1]-jump
 box(tar,px,level-.284,pz,.85,.51,.838)
 box(timber,px,level-.095,pz,1.528,.195,1.436)
 person(px,level,pz,k===1?9:7,-k*1.571,false,false,0,'signal')
 for(let n of sides){
   box(steel,px,level+1.11,pz+n*.682,1.436,.072,.065)
   box(rope,px+n*.704,level+.976,pz,.061,.065,1.347)
   for(let j of sides){
     box(coal,px+n*.704,level+.54,pz+j*.683,.074,1.194,.079)
     beam(coal,px+n*.668,level-.172,pz+j*.662,px,level-1.393,pz,.133)
   }
 }
 near(148,()=>{
   box(coal,px+.658,level+.734,pz+k*.608,.208,.511,.186)
   for(let i=0;i<3;i++)ball([0xbb4d27,0xe6b155,0xd6cd9e][i],px+.766,level+.869-i*.132,pz+k*.608,.092)
   for(let i=0;i<7;i++)box(i%3?wood:planks,px+.204*(i-3),level,pz,.192,.03,1.368)
   line(rope,px+.597,level+.562,pz+k*.601,px+.513,level-1.419,pz+k*.34,.063)
 })
}

// A pair of 90 ft booms on the tower traveler. The horizontal reach, hook
// elevation, pendants and the length of hoist line all share one solution.
// The visible picks are examples within the time lapse, one in three courses.
export function liftingGang(kit,job){
 const {phase,box,beam,line,pipe,person,near}=kit
 const {x,k,begin,clear,date,breaks,traveler}=job
 const later=(x<0?k:-k)===1,east=x===0&&k===-1
 const foot=4.6,pickZ=east?outer+reach:24.27
 const bed=x<0?14.62:6.45
 const cycle=[]
 for(let i=later?1:2;i<breaks.length-1;i+=3){
   const study=east&&breaks[i]===seat
   const start=cycle.at(-1)?.end||begin,end=study?liftEnd:date(breaks[i])+(later?.114:0)
   const height=study?length:breaks[i+1]-breaks[i]
   cycle.push({start,end,height,level:breaks[i],last:cycle.at(-1),grab:mix(start,end,.245),study})
 }
 phase(begin,clear)
 // A short receiving stage sits beyond the moving riveting platforms.
 box(timber,x,bed-.15,k*pickZ,6.1,.32,4.72)
 for(let j of sides){
   box(steel,x+2.48*j,bed-.41,k*(pickZ-2.51),.292,.418,10.421)
   beam(coal,x+2.48*j,bed-.41,k*(pickZ+1.82),x+2.48*j,bed-5.43,k*(pickZ-4.42),.272)
   person(x+j*2.22,bed+.01,k*pickZ,j+3,j===1?3.05:.27,false,false,0,j===1?'brace':'lean')
 }
 let lastTime,values
 function rig(t){
   if(t===lastTime)return values
   lastTime=t
   const lift=traveler(t)[1],base=lift+1.42,turn=cycle.find(v=>v.end>t)
   let z=halfWidth,hook=lift+17.49,dx=0,angle=0
   if(turn){
     const {start,end,height,level,last,study}=turn
     const u=progress(t,start,end)
     const release=last?last.level+last.height+sling:base+4
     const onDeck=bed+height+sling,seatHeight=level+height+sling
     const high=seatHeight+2.39
     z=mix(last?.study?outer:halfWidth,pickZ,ease(progress(u,.005,.117)))
     if(!study)z=mix(z,halfWidth,ease(progress(u,.749,.935)))
     if(u<.245)hook=mix(release,onDeck,ease(progress(u,.112,.245)))
     else if(study){
       if(t<liftStart)hook=mix(onDeck,eastPick(liftStart).hook,ease(progress(t,turn.grab,liftStart)))
       else{
         const q=eastPick(t)
         z=-q.z;hook=q.hook;dx=q.x;angle=q.yaw
       }
     }else if(u<.749)hook=mix(onDeck,high,ease(progress(u,.245,.749)))
     else hook=mix(high,seatHeight,ease(progress(u,.928,.999)))
   }else{
     let u=progress(t,cycle.at(-1).end,clear)
     z=mix(halfWidth,18.41,ease(progress(u,0,.45)))
     hook=mix(breaks.at(-1)+sling,lift+7.14,ease(progress(u,.53,.94)))
   }
   const pitch=Math.acos((z-foot)/boom),head=base+boom*Math.sin(pitch)
   hook=Math.min(head-1.24,hook)
   return values={lift,base,z,hook,head,pitch,dx,angle}
 }
 const yaw=-k*Math.PI/2
 const [ex,,mx]=perch(-k),mz=centre-ex
 phase(begin,clear,traveler)
 // Stiff legs, heel pin, line drums, turning sheaves and mast station.
 box(coal,0,.58,k*2.698,3.297,.71,4.683)
 box(steel,0,1.08,k*2.59,2.95,.36,3.98)
 for(let n of sides){
   const a=n*1.426
   beam(coal,a,1.07,k*4.36,mx,11.41,mz,.236)
   beam(coal,a,1.06,k*.389,mx,11.41,mz,.25)
   const z=k*(2.38+n*.61)
   line(steel,-1.13,1.58,z,1.13,1.58,z,.91)
   line(coal,-.85,1.58,z,.85,1.58,z,1.028)
   box(iron,n*.66,1.284,k*foot,.162,.741,.863)
   near(142,()=>{
     for(let c of sides)line(tar,c*.771,1.58,z,c*.867,1.58,z,1.144)
     line(rope,0,1.79,z,mx+n*.135,11.082,mz,.074)
   })
 }
 line(steel,-.926,1.42,k*foot,.926,1.42,k*foot,.34)
 nest(kit,k,mx,mz)
 phase(begin,clear,t=>{
   let {base,pitch}=rig(t)
   return [x,base,k*foot,1,pitch,1,yaw]
 })
 const at=(i,j,n)=>{const r=.307+.445*Math.sin(i*Math.PI/18);return [boom*i/18,r*j,r*n]}
 for(let i=0;i<18;i++){
   const d=i%2===0?-1:1
   for(let n of sides){
     for(let j of sides)beam(coal,...at(i,n,j),...at(i+1,n,j),.137)
     beam(steel,...at(i,n,d),...at(i+1,n,-d),.089)
     beam(steel,...at(i,d,n),...at(i+1,-d,n),.083)
     if(i%2===0)beam(coal,...at(i,n,-1),...at(i,n,1),.108)
   }
 }
 box(tar,boom,0,0,.711,.728,1.174)
 line(steel,boom,0,-.689,boom,0,.689,.438)
 line(tar,boom,0,-.772,boom,0,.772,.159)
 // Independently solve the angle of the pendants from the mast head.
 phase(begin,clear,t=>{
   const {lift,z,head}=rig(t)
   const dy=head-lift-10.98,dz=k*z-mz,l=Math.hypot(dz,mx)
   return [x+mx,lift+10.98,mz,1,Math.atan2(dy,l),Math.hypot(l,dy),Math.atan2(-dz,-mx)]
 })
 for(let n of sides)box(rope,.5,0,.198*n,1,.078,.085)
 phase(begin,clear,t=>{
   const {head,hook,z,dx}=rig(t)
   return [x+dx/2,(head+hook)/2,k*z,Math.hypot(dx,head-hook),Math.atan2(dx,head-hook)]
 })
 for(let j of sides)for(let n of sides)box(tar,.141*j,0,n*.12,.054,1,.064)
 const moving=t=>{const {hook,z,dx,angle}=rig(t);return [x+dx,hook,k*z,1,0,1,angle]}
 phase(begin,clear,moving)
 box(tar,0,0,0,.589,.69,.473)
 for(let j of sides)box(iron,0,-.04,.252*j,.496,.816,.081)
 line(steel,0,-.041,-.314,0,-.041,.314,.257)
 pipe(steel,0,-.54,0,.371,.348)
 line(iron,0,-.523,0,.1,-.907,0,.173)
 line(tar,.1,-.907,0,-.089,-.914,0,.167)
 for(let {grab,end,height:h,study} of cycle){
   phase(grab,end,moving)
   shopUnit(kit,h)
   if(study){
     // Keep the same section in place when the slings come off. The
     // adjacent plates close out the course only after the return shot.
     phase(end,courseClosed)
     kit.place(0,seat+h+sling,-outer,0,()=>shopUnit(kit,h,false))
   }
 }
}
