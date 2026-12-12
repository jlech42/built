import {progress,ease,mix,colors as C,sides,halfWidth} from '../research/survey.js'
const {rope,tar,steel,iron,coal,red,primer,lip,timber}=C
// A pair of 90 ft booms on the tower traveler. The horizontal reach, hook
// elevation, pendants and the length of hoist line all share one solution.
// The visible picks are examples within the time lapse, one in three courses.
export function liftingGang(kit,job){
 const {phase,box,beam,line,pipe,person}=kit
 const {x,k,begin,clear,date,breaks,traveler}=job
 const pivotX=x+k*.96,foot=4.32,L=27.432
 const pickZ=24.27,landing=halfWidth
 const bed=x<0?14.62:6.45
 const cycle=[]
 for(let i=k===1?1:2;i<breaks.length-1;i+=3){
   const start=cycle.at(-1)?.end||begin,end=date(breaks[i])+(k===1?.114:0)
   const height=breaks[i+1]-breaks[i]
   cycle.push({start,end,height,level:breaks[i],last:cycle.at(-1),grab:mix(start,end,.245)})
 }
 phase(begin,clear)
 // A short receiving stage sits beyond the moving riveting platforms.
 box(timber,x,bed-.15,k*pickZ,6.1,.32,4.72)
 for(let j of sides){
   box(steel,x+2.48*j,bed-.41,k*(pickZ-2.51),.292,.418,10.421)
   beam(coal,x+2.48*j,bed-.41,k*(pickZ+1.82),x+2.48*j,bed-5.43,k*(pickZ-4.42),.272)
   person(x+j*2.22,bed+.01,k*pickZ,j+3,j===1?3.05:.27)
 }
 let lastTime,values
 function rig(t){
   if(t===lastTime)return values
   lastTime=t
   const lift=traveler(t)[1]
   const base=lift+1.43
   const turn=cycle.find(v=>v.end>t)
   let z=landing,hook=lift+17.49
   if(turn){
     const {start,end,height,level,last}=turn
     const u=progress(t,start,end)
     const release=last?last.level+last.height+3.06:base+4
     const onDeck=bed+height+3.06,seat=level+height+3.06
     const high=seat+2.39
     z=mix(landing,pickZ,ease(progress(u,.005,.117))*(1-ease(progress(u,.749,.935))))
     if(u<.245)hook=mix(release,onDeck,ease(progress(u,.112,.245)))
     else if(u<.749)hook=mix(onDeck,high,ease(progress(u,.245,.749)))
     else hook=mix(high,seat,ease(progress(u,.928,.999)))
   }else{
     let u=progress(t,cycle.at(-1).end,clear)
     z=mix(landing,18.41,ease(progress(u,0,.45)))
     hook=mix(breaks.at(-1)+3.06,lift+7.14,ease(progress(u,.53,.94)))
   }
   const pitch=Math.acos((z-foot)/L),head=base+L*Math.sin(pitch)
   hook=Math.min(head-1.24,hook)
   return values={lift,base,z,hook,head,pitch}
 }
 const yaw=-k*Math.PI/2
 // Counterweight, mast, winch drums and stiff legs.
 phase(begin,clear,traveler)
 box(coal,.96*k,.58,k*2.12,3.31,.71,6.91)
 box(steel,.96*k,1.08,k*1.42,2.95,.36,3.98)
 for(let n of sides){
   const a=.96*k+n*1.43
   beam(coal,a,1.07,k*4.36,k*.96,11.41,k*.96,.26)
   beam(coal,a,1.06,k*(-1.08),k*.96,11.41,k*.96,.26)
   line(steel,k*.96-1.13,1.58,k*2.38+n*.59,k*.96+1.13,1.58,k*2.38+n*.59,1.012)
 }
 box(tar,k*.96,11.44,k*.96,.96,.69,.96)
 phase(begin,clear,t=>{
   let {base,pitch}=rig(t)
   return [pivotX,base,k*foot,1,pitch,1,yaw]
 })
 const at=(i,j,n)=>{const r=.307+.445*Math.sin(i*Math.PI/18);return [L*i/18,r*j,r*n]}
 for(let i=0;i<18;i++){
   const d=i%2===0?-1:1
   for(let n of sides){
     for(let j of sides)beam(coal,...at(i,n,j),...at(i+1,n,j),.137)
     beam(steel,...at(i,n,d),...at(i+1,n,-d),.089)
     beam(steel,...at(i,d,n),...at(i+1,-d,n),.083)
     if(i%2===0)beam(coal,...at(i,n,-1),...at(i,n,1),.108)
   }
 }
 box(tar,L,0,0,.711,.728,1.174)
 // Pendants and reeved hoist.
 phase(begin,clear,t=>{
   let {lift,z,head}=rig(t)
   const v=head-lift-11.44,u=z-.96
   return [pivotX,lift+11.44,k*.96,1,Math.atan2(v,u),Math.hypot(u,v),yaw]
 })
 for(let n of sides)box(rope,.5,0,.198*n,1,.078,.085)
 phase(begin,clear,t=>{
   const {head,hook,z}=rig(t)
   return [pivotX,(head+hook)/2,k*z,head-hook]
 })
 for(let j of sides)box(tar,.141*j,0,0,.073,1,.078)
 const moving=t=>{const {hook,z}=rig(t);return [pivotX,hook,k*z]}
 phase(begin,clear,moving)
 box(tar,0,0,0,.589,.89,.586)
 pipe(steel,0,-.54,0,.401,.35)
 line(iron,0,-.523,0,.1,-.907,0,.173)
 for(let {grab,end,height:h} of cycle){
   phase(grab,end,moving)
   // A riveted cellular column section hanging from a two-point sling.
   const head=-3.06,y=head-h*.5
   box(primer,0,y,0,3.195,h,1.057)
   for(let j of sides){
     line(rope,0,-.84,0,j*1.201,head,0,.094)
     box(iron,1.548*j,y,0,.157,h,1.133)
     box(red,0,y,.535*j,3.38,h,.087)
     for(let d of sides)box(iron,.534*d,y,.595*j,.106,h,.083)
     for(let d of [-1,0,1])box(tar,d*1.067,head+.011,0,.92,.031,.95)
     box(iron,0,head-.21,.581*j,3.31,.419,.068)
     box(lip,0,head-h+.052,.597*j,3.31,.112,.077)
   }
 }
}
