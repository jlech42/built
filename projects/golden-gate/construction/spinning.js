import {colors as C,sides,span,side,cable,ends,ft,mix,progress} from '../research/survey.js'
const {coal,steel,tar,iron,rope,timber,wood,planks,red,primer}=C

// The running rope carries the trolley. A second wire doubles back on the
// wheel, leaving two nearly parallel lengths down the line of the walk.
// The pass at the control station eight panels from the south tower is slowed.
export function shuttle(t,n=0){
 const start=35.62,end=37.91
 // Keep the working platform in view for the wheel pass. Remap the
 // slowed interval continuously, preserving the trip beyond the cut.
 const slow=t<36.44?mix(start,36.61,progress(t,start,36.44)):
   t<36.86?mix(36.61,36.75,progress(t,36.44,36.86)):mix(36.75,end,progress(t,36.86,end))
 const pass=t<start?3.31+(t-start)*1.29:t<end?mix(3.31,3.337,progress(slow,start,end)):3.337+(t-end)*1.29
 return mix(ends[0]+5,ends[1]-5,.5-.5*Math.cos((pass+n)*Math.PI))
}
export const pressAt=(t,k)=>-span*.5+k*progress(t,40.692,41.91)*(span*.5+side-2)
export const pressDate=x=>40.692+1.218*Math.min(1,Math.abs(x+span*.5)/(span*.5+side-2))
export const grade=x=>(cable(x+.1)-cable(x-.1))*5

// In the close view the press crosses several panel joints. A single
// moving plane through its jaws splits the uncompressed wires from the
// round cable. The two variable-length pieces share exactly one endpoint.
export function compressionChord(x,X,z){
 const y=cable(x),Y=cable(X),angle=Math.atan2(Y-y,X-x)
 const sign=x<-span*.5?-1:1,len=Math.hypot(X-x,Y-y)
 const piece=pressed=>t=>{
   const u=progress(pressAt(t,sign),x,X)
   const stop=pressed===(sign===1)?0:1
   const m=(u+stop)*.5
   return [mix(x,X,m),mix(y,Y,m),z,1,angle,Math.max(.00001,Math.abs(u-stop)*len)]
 }
 return {loose:piece(false),round:piece(true),begin:pressDate(sign>0?x:X),end:pressDate(sign>0?X:x)}
}

// Keep the platform, rail, roller table and people's feet on the same grade.
// The timber frames and equipment positions are representative of the work,
// based on the District photographs of the spinning operation.
export function station(kit,x,y,z,j){
 const {box,beam,line,near,person}=kit
 const slope=grade(x),deck=u=>y-1.715+u*slope
 const run=(c,h,d,w,depth,a=-2.26,b=2.26)=>beam(c,x+a,deck(a)+h,z+d,x+b,deck(b)+h,z+d,w,depth)
 // Put the portal on the uphill bent of the featured station. Keep its
 // bracing outboard of the work area and the suspended wheel path.
 const end=j===1&&Math.abs(x+400*ft)<.01?2.18:0
 const top=y+slope*end
 run(timber,-.22,0,4.91,.30)
 for(let k of sides){
   const v=k*2.22
   run(coal,-.84,v,.2,.4)
   run(timber,-.081,k*2.45,.12,.21)
   box(wood,x+end,top+.79,z+v,.237,5.73,.222)
   for(let u of [-1.86,0,1.86]){
     box(steel,x+u,deck(u)-.474,z+v,.18,.87,.18)
     beam(timber,x+u,deck(u)-.98,z+1.3*k,x+u,deck(u)-.29,z+v,.192)
   }
 }
 box(coal,x+end,top+3.62,z,.39,.27,4.93)
 // Keep the worker reaching for a strand outside the moving wheel's plane.
 for(const [i,u,v,pose] of [[0,-1.55,-1.16,'lean'],[1,-.55,1.04,'tend'],[2,.43,.987,'tend'],[3,1.55,1.36,'brace']]){
   person(x+u,deck(u),z+v*j,i+19,Math.sign(v)*j*Math.PI/2,false,false,pose==='tend'?1:0,pose,slope)
 }
 near(243,()=>{
   for(let i=0;i<17;i++){
     const u=(i-8)*.265
     run(i%4===2?planks:wood,-.046,0,4.767,.09,u-.13,u+.13)
   }
   for(let k of sides){
     const edge=z+k*2.388
     // Chocks, diagonal knees, rope rails and the guide sheaves above.
     for(let u of [-2.18,2.18]){
       box(coal,x+u,deck(u)+.51,edge,.106,1.66,.112)
       const foot=end?.96:u
       if(!end||u<0)beam(wood,x+foot,deck(foot)-.13,z+k*2.22,x+end,top+.52,z+k*2.22,.129,.151)
       if(!end)line(steel,x+u,deck(u)+1.119,edge,x,y+2.92,z+k*2.22,.039)
       else if(u>0)beam(timber,x+end,top+2.44,z+k*2.22,x+end,top+3.56,z+k*1.34,.139)
       box(steel,x+u,deck(u)+.1,edge,.172,.19,.16)
     }
     for(let h of [.51,1.089])run(rope,h,2.388*k,.056,.057)
     box(steel,x+end,top+3.28,z+k*.62,.135,.635,.24)
     line(coal,x+end,top+3.072,z+k*.62-.16,x+end,top+3.072,z+k*.62+.16,.34)
     line(tar,x+end,top+3.072,z+k*.62-.19,x+end,top+3.072,z+k*.62+.19,.115)
     box(coal,x+end,deck(end)+.175,z+k*2.22,.31,.356,.311)
     // Rollers support the developing bundle. Keep their axles below
     // the strand surface and clear of both traveling wheels.
     box(steel,x,deck(0)+.542,z+k*.576,.116,1.061,.102)
     box(iron,x,deck(0)+1.052,z+k*.576,.283,.276,.134)
     for(let u of [-.5,.47]){
       box(coal,x+u,deck(u)+.575,z+k*.413,.07,1.17,.079)
       run(steel,1.19,.413*k,.092,.09,u-.3,u+.3)
     }
     // A coiled hauling line hanging from a post.
     for(let n=0;n<14;n++){
       const pt=a=>[x-.585+.29*Math.sin(a),deck(-.585)+.56+.46*Math.cos(a),edge+.06*k]
       line(rope,...pt(n*Math.PI/7),...pt((n+1)*Math.PI/7),.047)
     }
   }
   line(tar,x,deck(0)+1.038,z-.68,x,deck(0)+1.038,z+.68,.127)
   line(steel,x,deck(0)+1.038,z-.455,x,deck(0)+1.038,z+.455,.296)
 })
}

// Radiating jaws bear against a pair of transverse frames. The carriage
// pitches with the same profile as the cable and the working footbridge.
export function compressor(kit,k,z){
 const {phase,box,line,beam,near,person}=kit
 phase(40.692,41.91,t=>{
   const x=pressAt(t,k)
   return [x,cable(x),z,1,Math.atan(grade(x))]
 })
 box(timber,0,-2.47,0,6.59,.22,5.29)
 for(let s of sides){
   const x=s*.72
   box(coal,x,-2.17,0,.228,.27,5.08)
   for(let b of sides){
     beam(steel,x,-2.09,b*1.36,x,-.28,b*.88,.171)
     box(tar,x,-2.02,b*1.36,.36,.19,.49)
   }
   const point=(a,r)=>[x,r*Math.sin(a),r*Math.cos(a)]
   for(let i=0;i<12;i++){
     const a=i*Math.PI/6
     beam(primer,...point(a,1.026),...point(a+Math.PI/6,1.026),.269,.249)
     line(coal,...point(a+.257,.57),...point(a+.257,.964),.211)
     line(steel,...point(a+.257,.509),...point(a+.257,.729),.131)
     near(138,()=>line(steel,...point(a,1.026),x+.18*s,1.026*Math.sin(a),1.026*Math.cos(a),.105))
   }
   box(steel,0,-1.84,s*2.55,6.44,.061,.068)
   for(let u of [-3,-1,1,3])box(coal,u,-1.832,s*2.55,.079,1.081,.083)
   box(steel,0,-1.316,s*2.55,6.44,.061,.068)
 }
 // Timber packers below the two bearing frames, stepping inwards.
 for(let s of sides){
   for(let i=0;i<4;i++)box(i%2?wood:timber,s*.72,-1.923+i*.211,0,.57,.21,2.19-i*.23)
   box(steel,s*.72,-1.128,0,.47,.136,1.37)
 }
 // Six sprockets and their common drive are visible on the District
 // photograph of the press (Spinning the Main Cables, image 029).
 for(let i=0;i<6;i++){
   const a=i*Math.PI/3,y=.808*Math.sin(a),v=.808*Math.cos(a)
   line(coal,-.75,y,v,.75,y,v,.177)
   for(let end of sides){
     line(steel,.76*end,y,v,.921*end,y,v,.438)
     line(coal,.91*end,y,v,.975*end,y,v,.17)
     line(tar,.973*end,y,v,1.02*end,y,v,.094)
     near(91,()=>{
       for(let i=0;i<14;i++){
         const b=i*Math.PI/7
         box(coal,.887*end,y+.194*Math.sin(b),v+.194*Math.cos(b),.077,.063,.058)
       }
       // Join the pitch circles along the common tangent, then
       // wrap through sixty degrees to reach the next straight run.
       const offset=(u,b)=>[.976*end,.808*Math.sin(u)+.232*Math.sin(b),.808*Math.cos(u)+.232*Math.cos(b)]
       const corner=a+Math.PI/6
       const left=offset(a,corner),right=offset(a+Math.PI/3,corner)
       const link=(p,q)=>{
         beam(0x514639,...p,...q,.073,.061)
         line(0xaf9874,p[0]-.053,p[1],p[2],p[0]+.053,p[1],p[2],.046)
       }
       const run=n=>left.map((v,j)=>mix(v,right[j],n/9))
       for(let n=0;n<9;n++)link(run(n),run(n+1))
       for(let n=0;n<3;n++)link(offset(a,corner-(3-n)*Math.PI/9),offset(a,corner-(2-n)*Math.PI/9))
     })
   }
 }
 // Leave the control in view and the uphill worker clear of the bearer.
 const crew=[[-2.04,1.76],[-1.09,-1.78],[-.34,1.91],[1.38,-1.18],[-2.82,2.12]]
 crew.forEach(([u,v],i)=>{
   person(u,-2.36,v,i,Math.sign(v)*Math.PI/2,false,false,0,i===2?'level':i%2?'brace':'lean')
 })
 line(steel,-.65,-1.205,1.42,-.03,-1.205,1.42,.054)
 line(coal,-.34,-1.205,1.42,-.34,-1.823,1.03,.075)
 box(tar,-.34,-1.9,1.03,.43,.64,.298)
}

// Each rope in a pair runs over a groove in the band to a pair of
// sockets on a floor beam. Render the doubling
// over the crown at close range, retaining the silhouette in wide views.
// District design and construction stats give 250 pairs, 2 11/16 in rope.
export const ropeDiameter=(2+11/16)*ft/12
export function suspender(kit,x,y,z,Y,a){
 const {phase,line,box,near,beam}=kit
 const incline=grade(x)
 const at=(offset,b=0)=>[x+offset,y+offset*incline+b,z]
 phase(a)
 line(iron,...at(-.59),...at(.59),1.104,'paint')
 near(395,()=>{
   for(let l of [-.583,-.373,.309,.516])line(primer,...at(l),...at(l+.064),1.204,'paint')
 })
 near(89,()=>{
   for(let k of sides){
     beam(iron,x-.57,y-.57*incline-.065,z+.51*k,x+.57,y+.57*incline-.065,z+.51*k,.261,.156)
     for(let u of [-.45,-.121,.121,.45]){
       const h=y+u*incline,v=z+.574*k
       box(red,x+u,h-.02,v,.138,.271,.151)
       if(Math.abs(x+152.4)<.01){
         line(steel,x+u,h-.233,v,x+u,h+.194,v,.061)
         for(let j of sides)line(coal,x+u,h+.133*j,v,x+u,h+.184*j,v,.105)
       }
     }
   }
 })
 // The first floor beams in the side spans go in at 41.55. The press
 // must have passed and both loops must be in place by then.
 phase(a+.025)
 for(let k of sides){
   const u=k*.255,h=y+u*incline,detail=Math.abs(x+152.4)<.01
   // Resolve both sides of the loop so the ropes meet the cable band,
   // including the short connections on either side of the center point.
   for(let b of sides){
     const v=z+.616*b
     line(primer,x+u,h+.026,v,x+u,Y-1.26,z+.135*b,ropeDiameter)
     if(detail)near(48,()=>{
       const drop=2.27/(h+.026-Y+1.26)
       line(0xb4a387,x+u,h+.026,v,x+u,h-2.244,v-.481*b*drop,ropeDiameter+.004,'cable')
     })
     near(201,()=>line(iron,x+u,Y-.67,z+.135*b,x+u,Y-1.639,z+.135*b,.177))
   }
   near(221,()=>{
     for(let i=0;i<7;i++){
       const p=n=>[x+u,h+.026+.607*Math.sin(n*Math.PI/7),z+.616*Math.cos(n*Math.PI/7)]
       line(detail?0xb4a387:primer,...p(i),...p(i+1),ropeDiameter,detail?'cable':'paint')
     }
     box(iron,x+u,Y-1.54,z,.274,.285,.564)
     box(primer,x+u,Y-1.384,z,.298,.108,.62)
   })
 }
}
