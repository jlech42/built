import {colors as C,ft,sides} from '../research/survey.js'
import {cab} from './plant.js'
const {tar,timber,steel,coal,wood,iron,planks,shade,cap,concrete,stone,rope}=C

// Western Construction News, Jan 1935 pp. 4–8. The access rails led to
// a 25 ft timber deck on the 27½ ft thick walls. Eight wells remained in
// the tremie blanket after pumping. Panel spacing, individual placing
// dates, guide lines, pipe routes and locations of the wells are inferred.
export const floor=-35*ft,stage=25*ft,crest=15*ft,wall=27.5*ft
export const radius=(155*ft-wall)*.5,straight=145*ft*.5
export const discharge={x:24.129,y:3.212,z:14.641,offset:.629}
const perimeter=4*straight+Math.PI*2*radius
export function perimeterAt(u,r=radius){
 let d=(u%1)*perimeter
 if(d<straight*2)return [r,-straight+d]
 d-=straight*2
 if(d<Math.PI*radius)return [r*Math.cos(d/radius),straight+r*Math.sin(d/radius)]
 d-=Math.PI*radius
 if(d<straight*2)return [-r,straight-d]
 d-=straight*2
 return [-r*Math.cos(d/radius),-straight-r*Math.sin(d/radius)]
}
// The east opening accommodated the abandoned caisson. Keep eight units
// open in September. The final closure follows the October storm.
export const pours=[18.11,18.11,18.38,18.54,18.82,18.95,19.14,19.25,19.5,
  19.71,19.88,20.08,20.16,20.19,21.33,21.38,21.44,21.49,21.56,21.61,21.68,21.74]

// The two whirleys advanced on steel bents before the concrete emerged.
// Estimate individual dates between the lower courses of April 24 and
// August 16. WCN p.5 and the June 1 / July 16 photographs show the track
// turning onto the wall at the end of the trestle. The eight eastern bents
// were removed October 5 and replaced after the caisson left October 9.
export const bents=[16.23,15.79,15.68,15.96,16.41,16.78,17.14,17.51,17.89,18.27,
  18.68,19.04,19.39,19.51,19.21,18.87,18.47,18.08,17.68,17.31,16.97,16.59]
export const dismount=21.13,returnToSite=21.29

export function fender(kit){
 const {phase,box,beam,line,pipe,near,derrick,person,random,hut,steam}=kit
 const shore=wall*.5
 // Segments are joined on the outside edge so each joint on the curve
 // has a slight overlap. Keep deck and rails concentric through the bends.
 for(let n=0;n<22;n++){
   const a=pours[n],frame=n>=14?returnToSite+(a-pours[14])*.65:a-.632
   for(let i=0;i<3;i++){
     const u=(n+i/3)/22,v=u+1/66
     const [x,z]=perimeterAt(u),[X,Z]=perimeterAt(v)
     const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
     const curve=Math.abs(dx)>.001?.397:0
     const run=(c,y,w,h)=>beam(c,x-curve*dx/len,y,z-curve*dz/len,X+curve*dx/len,y,Z+curve*dz/len,w,h)
     const edge=(c,r,y,w,h=w)=>{const [p,q]=perimeterAt(u,radius+r),[P,Q]=perimeterAt(v,radius+r);beam(c,p,y,q,P,y,Q,w,h)}
     phase(a)
     run(n%3?concrete:stone,(crest+floor)/2,wall,crest-floor)
     run(cap,crest-.1,wall+.092,.201)
     edge(shade,shore-.026,.395,.364,1.171)
     edge(stone,shore-.039,2.383,.262,2.64)
     edge(shade,-shore+.056,(floor+crest)/2,.305,crest-floor-.37)
     if(!i){
       for(let s of sides){
         const [bx,bz]=perimeterAt(u,radius+s*shore)
         box(shade,bx,2.63,bz,.195,3.36,.203)
       }
     }

     phase(frame,a+.253)
     for(let s of sides){
       const r=radius+s*4.342
       const [p,q]=perimeterAt(u,r),[P,Q]=perimeterAt(v,r)
       edge(timber,s*4.339,1.762,.217,5.772)
       edge(planks,s*4.39,4.561,.23,.303)
       box(steel,p,2.77,q,.261,7.39,.243)
       beam(coal,p,4.48,q,P,-.63,Q,.185)
       near(274,()=>{
         for(let h of [.938,2.867,4.11])edge(wood,s*4.486,h,.184,.194)
         for(let m=1;m<4;m++){
           const [f,g]=perimeterAt(u+(v-u)*m/4,r+s*.191)
           box(wood,f,2.186,g,.191,4.96,.188)
         }
       })
     }
     // The lower struts extend below the tide until enclosed by concrete.
     const decks=n<14?[[bents[n],24.22]]:[[bents[n],dismount],[frame,24.22]]
     for(const [start,finish] of decks){
       phase(start,finish)
       run(i===1?timber:wood,stage-.178,wall,.352)
       beam(coal,x-3.965*dz/len,stage-.481,z+3.965*dx/len,x+3.965*dz/len,stage-.481,z-3.965*dx/len,.319,.371)
       for(let s of sides){
         const [p,q]=perimeterAt(u,radius+2.786*s),[P,Q]=perimeterAt(v,radius+2.786*s)
         box(coal,p,5.424,q,.326,3.528,.338)
         edge(coal,2.786*s,stage-.427,.315,.519)
         edge(steel,2.786*s,stage+.081,.123,.163)
         beam(steel,p,crest,q,P,stage-.657,Q,.132)
         near(257,()=>{
           edge(timber,3.925*s,stage+.048,.183,.19)
           const [m,r]=perimeterAt(u,radius+4.093*s)
           box(wood,m,stage+.551,r,.113,1.129,.119)
           edge(rope,4.093*s,stage+1.062,.073)
         })
       }
       phase(start,Math.min(a,finish))
       for(let s of sides){
         const [p,q]=perimeterAt(u,radius+2.786*s),[P,Q]=perimeterAt(v,radius+2.786*s)
         box(steel,p,1.35,q,.326,5.81,.338)
         edge(coal,2.786*s,3.75,.265,.344)
         beam(steel,p,-1.3,q,P,3.794,Q,.187)
       }
     }
   }
 }

 // The first removable outside and inside panels are followed by the
 // working deck. A chute feeds a 12 inch tremie from a raised hopper.
 for(const [x,z,from,to,angle,pour] of [
   [radius,-16.39,bents[0],18.129,1.57,false],
   [radius,18.95,bents[4],20.157,-1.59,false],
   [radius,-11.9,18.129,22.218,-1.51,true],
   [-radius,8.1,20.157,24.13,1.52,true]
 ]){
   phase(from,to)
   for(let k of sides){
     box(coal,x+2.786*k,stage+.375,z,.626,.42,4.491)
     box(steel,x,stage+.572,z+k*1.57,6.562,.311,.363)
   }
   derrick(x,stage+.702,z,angle,.831,.936,coal,-5.521)
   cab(kit,x,stage+.702,z,angle,.831,.936)
   if(!pour)continue
   const t=z+Math.sign(x)*3.881,v=x-Math.sign(x)*3.602
   pipe(steel,v,2.373,t,ft,13.781)
   pipe(coal,v,8.932,t,1.173,.914,1.174,'bow')
   for(let k of sides){
     box(coal,v+k*.651,8.199,t,.139,1.229,.134)
     box(steel,v,8.721,t+.425*k,1.452,.154,.138)
   }
   beam(timber,v,9.279,t,v+.296,10.392,t+2.994,.731,.162)
   for(let i of sides)beam(wood,v+i*.365,9.445,t,v+i*.365+.296,10.559,t+2.994,.145,.447)
   beam(coal,v+.286,10.317,t+2.864,v+.286,stage,t+2.864,.151)
 }

 phase(21.74)
 const clear=radius-shore
 box(shade,0,floor-.375,0,clear*2+.76,.751,straight*2)
 for(let s of sides)pipe(shade,0,floor-.375,straight*s,clear*2+.76,.751,clear*2+.76,'ring')
 phase(21.74,22.84)
 for(let x of [-6.7,6.7])for(let z of [-15,-5,5,15]){
   pipe(coal,x,floor+.422,z,.912,.926)
   pipe(steel,x,floor+.869,z,1.106,.148)
   pipe(tar,x,floor+.937,z,.831,.047)
   // Project the lining above the collar. Keep the bore dark and open.
   for(let n=0;n<12;n++){
     const at=i=>[x+.409*Math.cos(i*Math.PI/6),floor+1.31,z+.409*Math.sin(i*Math.PI/6)]
     beam(n%3?steel:coal,...at(n),...at(n+1),.057,.799)
     beam(tar,...at(n),...at(n+1),.098,.089)
   }
 }
 // Sounding stage on the inside wall.
 box(wood,13.47,.83,2.52,2.52,.25,3.69)
 for(let v of [1.06,3.92]){
   beam(coal,12.3,.705,v,15.19,-1.92,v,.241)
   box(timber,13.68,.643,v,2.98,.204,.224)
 }
 box(0xcaba93,12.59,.955,2.38,1,1,1,Math.PI,'visitor','level')
 line(steel,12.1,2.11,2.05,12.1,2.11,2.71,.054)
 line(rope,12.1,2.11,2.38,12.1,floor+.31,2.38,.04)
 pipe(coal,12.1,floor+.21,2.38,.159,.389)
 for(let v of [-8.4,8.4]){
   for(let h of [-2.46,-6.7]){
     box(timber,14.38,h,v,1.355,.179,8.415)
     for(let k of [-1,0,1])beam(steel,13.8,h-.09,v+4.2*k,15.14,h-1.47,v+4.2*k,.137)
   }
 }
 // Interior framing stands on the drained bed. Connect stakes, walers
 // and line shafts visibly, so falling water reveals a complete enclosure.
 phase(21.74,24.132)
 for(let s of sides){
   const x=s*13.861
   for(let k=0;k<=10;k++){
     const z=-21+k*4.2
     box(timber,x,(floor+8.61)*.5,z,.37,8.61-floor,.391)
     if(k<10){
       beam(wood,x,1.88,z,x,6.461,z+4.2,.238)
       beam(coal,x,-6.93,z,x,-2.78,z+4.2,.194)
       box(planks,x,stage-.179,z+2.1,2.872,.338,4.215)
     }
     box(coal,x,stage+.518,z,.127,1.078,.13)
     beam(steel,x,stage-.612,z,s*14.896,crest,z,.151)
   }
   for(const y of [stage+1.016,stage-.514,2.21,-2.739,-6.973])box(wood,x,y,0,.183,.177,42.383)
 }
 phase(21.74,22.84)
 for(let s of sides){
   const z=s*discharge.z
   for(let k of sides){
     const v=z+discharge.offset*k
     line(coal,s*12.439,floor+.293,v,s*12.439,8.947,v,.331)
     line(steel,s*12.439,8.947,v,s*13.221,9.421,v,.331)
     line(coal,s*13.221,9.421,v,s*23.438,9.421,v,.331)
     line(steel,s*23.438,9.421,v,s*discharge.x,8.531,v,.331)
     line(tar,s*discharge.x,8.531,v,s*discharge.x,discharge.y,v,.334)
     for(let m of [13.59,17.98,21.865]){
       box(timber,s*m,8.398,v,.241,1.581,.243)
       line(steel,s*(m-.106),9.421,v,s*(m+.113),9.421,v,.467)
     }
   }
 }

 // After the elevated whirley runs are removed, low landing stages and
 // the temporary workshop sit on the finished wall, through deck erection.
 phase(24.22,47.94)
 for(let s of sides){
   box(timber,s*19.431,5.399,0,7.928,.498,42.583)
   box(wood,0,5.399,s*40.521,16.811,.498,7.183)
   for(let i=-3;i<=3;i++){
     for(let k of sides){
       box(coal,s*19.431+k*2.852,4.95,i*6.581,.288,1.011,.273)
       box(steel,i*2.541,4.95,s*40.521+k*2.481,.273,1.011,.28)
     }
   }
 }
 hut(0,5.648,40.51,15.91,4.65,6.819,timber)
 hut(-19.41,5.648,4.92,6.64,3.47,10.611,planks)
 hut(.22,5.648,-40.4,13.5,3.2,6.692,wood)
 pipe(tar,-4.16,12.16,40.71,.96,13.1)
 pipe(iron,-4.16,18.25,40.71,1.13,.78)
 steam.push({x:-4.16,z:40.71,y:18.7,s:.55,start:24.22,end:47.94})

 // Keep each gang on completed boards, between the machinery, treadways
 // and discharge pipes, then lower it with the removal of the high deck.
 const level=t=>[0,t<24.22?stage:5.648,0]
 for(let i=0;i<32;i++){
   const east=i<20
   const x=(east?1:-1)*(18.346+2.123*(i%2)+random()*.659)
   const z=(east?-5.82+Math.floor(i/2)*1.896:i<28?-10.816+Math.floor((i-20)/2)*2.23:12.571+Math.floor((i-28)/2)*2.468)+random()*.531
   const facing=random()*6
   phase(east?(i<6?18.31:18.823):21.74,47.94,level)
   near(433,()=>person(x,0,z,i,facing,false,false,0,i%4?'stand':'brace'))
 }
}
