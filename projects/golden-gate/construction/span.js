import {colors as C,piers,ends,sides,mix,clamp,ease,progress,top,halfWidth,span,side,road,cable,ft} from '../research/survey.js'
const {iron,red,lip,primer,dark,rope,tar,coal,wood,planks,timber,cream,steel,concrete,shade}=C
const panel=50*ft
// Both directions from both towers. Reaching the middle and finishing
// the floor system were distinct milestones in November and December.
export function arm(t,inside=true){
 let a=progress(t,41.55,46.568)
 const hold=.127*progress(t,43.43,44.27)
 const u=clamp((a-hold)/.873)
 return Math.min(inside?span*.5:side,u*span*.5-14.2*Math.sin(Math.PI*progress(t,46.08,46.568)))
}
function rolled(x,inside){
 let low=41.55,hi=46.568
 for(let n=0;n<16;n++){const at=(low+hi)*.5;if(arm(at,inside)<x)low=at;else hi=at}
 return hi
}
// Keep the walkway and its users outside the widest tower plates. Interpolate
// on the same 50-foot chords used for the rail and supporting steel.
export function bypassOffset(x){
 const d=Math.min(Math.abs(x),Math.abs(x+span))/panel
 return d<1?mix(10.84,6.55,d):d<2?mix(6.55,0,d-1):0
}
// The work barges track the outstanding floor beam. They stay clear of the
// fenders and leave the middle of the strait before the last connection.
export const bargeAt=t=>Math.max(39.5,arm(t))
export function street(kit,x,X,ay,by,when,index,detour=false){
 const {phase,box,beam,pipe,ball,near,line}=kit
 const carriage=30*ft
 const a=x,b=X,y=ay,Y=by
 phase(when)
 beam(0x827d73,a,y-.19,0,b,Y-.19,0,2*carriage,.378,'concrete')
 for(let s of sides){
   let outer=12.81,inner=9.54
   let z=s*11.19
   if(detour){
     const q=bypassOffset(x),Q=bypassOffset(X)
     beam(shade,x,y-.023,s*(11.27+q),X,Y-.023,s*(11.27+Q),4.37,.78)
     beam(iron,x,y-.63,s*(11.27+q),X,Y-.63,s*(11.27+Q),4.46,.67)
     for(let m=0;m<4;m++){
       let u=m/4,bx=mix(x,X,u),by=mix(y,Y,u),bz=s*(13.19+mix(q,Q,u))
       beam(iron,bx,by-.94,13.12*s,bx,by-.94,bz,.35,.43)
       beam(iron,bx,by-4.6,13.12*s,bx,by-.94,bz,.294,.32)
     }
     for(let n of [-1,1])for(let k of [.872,1.61])beam(red,a,y+k,s*(11.24+q+n*2.01),b,Y+k,s*(11.24+Q+n*2.01),.119,.13)
     for(let j=0;j<10;j++)for(let n of [-1,1])box(iron,mix(x,X,j/10),mix(y,Y,j/10)+.879,s*(11.24+mix(q,Q,j/10)+2*n),.104,1.485,.103)
   }else{
     beam(stonePaving,a,y+.113,z,b,Y+.113,z,3.48,.51,'concrete')
     for(let k of [.57,1.61])beam(red,a,y+k,s*outer,b,Y+k,s*outer,.154,.124)
     for(let n=0;n<7;n++)box(iron,mix(x,X,n/7),mix(y,Y,n/7)+.986,s*outer,.121,1.315,.117)
     near(364,()=>{
       for(let n=0;n<42;n++)if(n%6!==0)box(red,mix(x,X,n/42),mix(y,Y,n/42)+1.09,s*outer,.047,1.077,.064)
     })
   }
   beam(concrete,a,y+.141,s*9.377,b,Y+.141,s*9.377,.47,.49)
   beam(red,a,y+.705,inner*s,b,Y+.705,inner*s,.204,.135)
   beam(iron,a,y+.442,inner*s,b,Y+.442,inner*s,.21,.102)
   for(let n=0;n<6;n++)box(primer,mix(x,X,n/6),mix(y,Y,n/6)+.47,s*inner,.134,.59,.154)
   phase(Math.max(when,51.62))
   near(650,()=>{
     for(let i=0;i<2;i++){
       let aa=i*.5+.01,bb=aa+.29
       for(let stripe of [3.048,6.096])beam(0xe4deca,mix(x,X,aa),mix(y,Y,aa)+.018,s*stripe,mix(x,X,bb),mix(y,Y,bb)+.018,s*stripe,.131,.027)
     }
   })
   phase(when)
 }
 phase(Math.max(when,51.58))
 beam(0xe8e4d6,x,y+.021,0,X,Y+.021,0,.187,.036)
 if((index+1)%3===0&&!detour)for(let k of sides){
   const z=k*9.51
   phase(Math.max(when,50.12)+.04*Math.cos(index))
   box(iron,x,y+.94,z,.54,1.87,.58)
   pipe(iron,x,y+4.22,z,.272,7.46,.272,'taper')
   pipe(red,x,y+1.76,z,.451,.28)
   for(let i=0;i<7;i++){
     let a=i*Math.PI/14,b=(i+1)*Math.PI/14
     const point=(a,r=1.46)=>[x,y+7.87+Math.sin(a)*r,z-k*(1-Math.cos(a))*r]
     line(primer,...point(a),...point(b),.187)
     line(iron,...point(a,1.174),...point(b,1.174),.109)
   }
   line(iron,x,y+9.044,z-k*1.174,x,y+9.33,z-k*1.88,.106)
   line(iron,x,y+9.33,z-k*1.46,x,y+9.33,z-k*2.46,.197)
   pipe(iron,x,y+9.129,z-k*2.464,.147,.58)
   pipe(dark,x,y+8.914,z-k*2.464,.73,.24)
   ball(0xffedc8,x,y+8.7,z-k*2.464,.69,.47,.69,'lamp')
 }
}
const stonePaving=0xb7aa97

export function suspend(kit){
 const {phase,box,pipe,beam,ball,line,near,person,place,derrick,random,stock}=kit
 const left=ends[0],right=ends[1]
 const xs=[left,...Array.from({length:129},(_,n)=>(n-64)*panel-span*.5),right]
 // Model the catenary of the temporary walks, the moving tramway and the
 // subsequent thickening of each cable as successive wire strands are laid.
 for(let j of sides){
   const z=j*halfWidth
   for(let i=0;i<xs.length-1;i++){
     const x=xs[i],X=xs[i+1],y=cable(x),Y=cable(X)
     const a=31.49+j*.046,walk=31.36+Math.min(i,129-i)*.02305
     const removed=46.612+Math.abs(i-65)*.0231
     // The first rope is hauled up from the strait before the footwalks grow
     // out from shore. The line remains continuous as the low point rises.
     if(x>=-span-.01&&X<.01){
       phase(31.04+(j===1?0:.113),a,t=>{
         let drop=(1.-ease(progress(t,31.04+(j===1?0:.113),a)))*89.4
         const at=u=>cable(u)+2.51-drop*(1.-((u+span*.5)/(span*.5))**2)
         const low=at(x),high=at(X),theta=Math.atan2(high-low,X-x)
         return [(x+X)*.5,(low+high)*.5,z,1,theta,Math.hypot(X-x,high-low)]
       })
       box(rope,0,0,0,1.001,.184,.184)
     }
     phase(x<-span-.01||X>.01?31.04:a,40.874)
     line(rope,x,y+2.51,z,X,Y+2.51,z,.127)
     phase(Math.max(32.84,walk),40.856)
     for(let k of sides)line(steel,x,y+2.51,z+k*.62,X,Y+2.51,z+k*.62,.063)
     phase(walk,removed)
     beam(wood,x,y-2.74,z,X,Y-2.74,z,3.24,.198)
     beam(coal,x,y-2.873,z,X,Y-2.873,z,3.49,.121)
     for(let s of sides){
       const zz=z+s*1.624
       beam(timber,x,y-2.72,zz,X,Y-2.72,zz,.205)
       for(let offset of [1.16,1.84])beam(rope,x,y-offset,zz,X,Y-offset,zz,.082)
       for(let n=0;n<3;n++)box(timber,mix(x,X,n/3),mix(y,Y,n/3)-1.97,zz,.107,1.637,.13)
     }
     near(324,()=>{
       for(let n=0;n<19;n++){
         let at=n/19
         box(n%3?planks:timber,mix(x,X,at),mix(y,Y,at)-2.6,z,.158,.16,3.34)
       }
     })
     if(i%6===3){
       phase(Math.max(walk,32.83),40.84)
       box(timber,x,y-2.65,z,4.68,.37,5.38)
       for(let a of [-1.7,0,1.7])for(let k of sides){
         box(coal,x+a,y-2.145,z+k*1.822,.186,.861,.166)
         beam(timber,x+a,y-2.44,z+k*1.22,x+a,y-1.859,z+k*2.41,.127)
       }
       box(wood,x,y-1.821,z,4.54,.21,4.96)
       for(let k of sides)box(wood,x,y+.17,z+2.213*k,.273,5.83,.273)
       box(steel,x,y+2.94,z,.32,.31,4.8)
       for(let k=0;k<4;k++)person(x+.963*(k-1.57),y-1.683,z+(k===0?-1:1)*(.92+.13*Math.sin(k))*j,k+19,j*(k===0?-1:1)*1.534,false,false,[.88,.62,1,.33][k])
       near(346,()=>{
         for(let j of sides){
           const edge=z+j*2.38
           for(let k of sides){
             box(coal,x+k*2.17,y-1.38,edge,.113,2.31,.119)
             beam(timber,x+k*2.19,y-1.84,edge,x,y+.49,edge,.119,.127)
           }
           for(let v of [-1.06,-.613])box(rope,x,y+v,edge,4.61,.055,.069)
           line(iron,x-.3,y+2.422,z+j*.8,x+.3,y+2.422,z+j*.8,.288)
           box(coal,x,y+2.684,z+j*.798,.292,.49,.495)
         }
         for(let n of sides){
           for(let h of [-2.503,-1.943])beam(steel,x-2.16,y+h,z+n*2.33,x+2.16,y+h,z+n*2.33,.098)
           for(let a of [-.143,.227])box(steel,x+a,y-.793,z+n*.503,.071,1.842,.069)
           beam(coal,x-.39,y-.261,z+n*.52,x+.48,y-.261,z+n*.52,.097)
           line(steel,x-.04,y-.311,z-.731,x-.04,y-.311,z+.731,.169)
           box(iron,x-.062,y-.312,z+n*.71,.289,.38,.11)
           for(let q=0;q<12;q++){
             let f=q*Math.PI/6,g=(q+1)*Math.PI/6
             line(rope,x+.25*Math.cos(f)-.736,y-.878+Math.sin(f)*.38,z+n*2.361,x+.25*Math.cos(g)-.736,y-.878+Math.sin(g)*.38,z+n*2.361,.045)
           }
         }
         for(let k=0;k<16;k++)box(k%3?wood:planks,x+(-7.5+k)*.281,y-1.718,z,.241,.06,4.917)
       })
     }
     if(i%12===6&&j===1){
       phase(Math.max(32.71,walk),Math.min(removed,45.66))
       box(timber,x,y-2.743,0,1.13,.205,halfWidth*2)
       for(let dir of sides){
         box(coal,x+.559*dir,y-1.61,0,.079,.079,halfWidth*2)
         for(let k=-4;k<=4;k++)box(steel,x+.559*dir,y-2.174,2.77*k,.103,1.21,.093)
       }
     }
     // Galvanized steel stays visible until the wrapping and painting work.
     const wrap=46.92+(1-Math.abs(i-65)/65)*4.12
     const squeeze=40.692+1.218*Math.min(1,Math.abs((x+X+span)*.5)/(span*.5+side-2))
     // The wires arrive in 61 strands. Resolve the individual bundles and
     // bands on the lengths seen at close range, down to a 4.7-inch pitch.
     const seeWire=x>=-290&&x<75
     for(let [start,end,diam,c] of [[33,34.69,.221,0x807868],[34.69,36.91,.46,0x978e7c],[36.91,38.89,.669,0xaba493],[38.89,squeeze,.948,0xb6b2a4],[squeeze,wrap,36.375*.0254,C.cable],[wrap,100,36.375*.0254,red]]){
       phase(start,end)
       line(c,x,y,z,X,Y,z,diam,'cable')
     }
     if(seeWire)near(278,()=>{
       const centers=[]
       for(let v=-4;v<=4;v++)for(let q=-4;q<=4;q++){
         const el=Math.max(Math.abs(q),Math.abs(v),Math.abs(q+v))
         if(el<=4)centers.push([el,q+v*.5,v*.866])
       }
       centers.sort((p,q)=>p[0]-q[0]||p[2]-q[2])
       const slope=Math.atan2(Y-y,X-x),sx=-Math.sin(slope),sy=Math.cos(slope)
       centers.forEach(([ring,h,v],idx)=>{
         const start=33+idx/60*7.661,px=sx*v*.119,py=sy*v*.119,pz=h*.119
         phase(start,squeeze)
         line([0xbbad95,0xc5bca8,0xa59c87,0xb8b4a5][idx%4],x+px,y+py,z+pz,X+px,Y+py,z+pz,.118,'cable')
       })
       // Temporary bands and strand spacers around the growing bundle.
       for(let [a,b,thick] of [[34.69,36.91,.61],[36.91,38.89,.824],[38.89,squeeze,1.085]]){
         phase(a,b)
         for(let t of [.228,.659]){
           let mx=mix(x,X,t),my=mix(y,Y,t)
           line(steel,mx,my,z,mx+.063,my+.063*Math.tan(slope),z,thick)
         }
       }
     })
     phase(48.5+i*.017)
     for(let k of sides){
       line(iron,x,y+1.47,z+.415*k,X,Y+1.47,z+.415*k,.046)
       line(iron,x,y,z+.415*k,x,y+1.46,z+.415*k,.067)
     }
   }
   // Two vertical, spoked wheels carry the loops past the cable crews.
   for(let n of [0,1]){
     let move=t=>{
       // Slow to a legible pass when the camera is alongside the wheel.
       const t0=35.62,t1=37.91
       const trip=t<t0?3.31+(t-t0)*1.29:t<t1?mix(3.31,3.337,progress(t,t0,t1)):3.337+(t-t1)*1.29
       const a=trip+n
       const u=.5-.5*Math.cos(a*Math.PI)
       const m=mix(left+5,right-5,u)
       return [m,cable(m)+1.477,z+(n===0?-.62:.62)]
     }
     phase(33,40.691,t=>{const m=move(t);return [...m,1,-m[0]/.763]})
     for(let k=0;k<32;k++){
       const a=k/16*Math.PI,b=a+Math.PI/16
       const point=(t,r=.746,d=0)=>[Math.sin(t)*r,Math.cos(t)*r,d]
       beam(tar,...point(a),...point(b),.129,.097)
       for(let d of [-.072,.072])beam(coal,...point(a,.758,d),...point(b,.758,d),.055,.123)
       if(k%4===0){
         beam(tar,...point(a,.692),...point(a,.08),.133,.121)
         for(let u of [-.132,.132])beam(coal,...point(a+u,.743),...point(a,.486),.061)
       }
     }
     line(coal,0,0,-.198,0,0,.198,.331)
     line(steel,0,0,-.247,0,0,.247,.178)
     const follow=t=>{const m=move(t);return [...m,1,Math.atan((cable(m[0]+.1)-cable(m[0]-.1))*5)]}
     phase(33,40.691,follow)
     const body=.972
     for(let a of sides){
       for(let d of sides){
         beam(tar,a*1.245,body-.083,.194*d,0,.026,.194*d,.081)
         box(coal,0,body+.135,.162*d,3.29,.079,.054)
         box(tar,0,body-.14,.162*d,3.29,.096,.062)
         for(let h of [.166,.733,1.55])box(coal,a*h,body,.164*d,.066,.32,.065)
       }
       const ax=a*1.26
       box(tar,ax,body+.075,0,.563,.259,.079)
       line(coal,ax,body+.065,-.131,ax,body+.065,.132,.337)
       line(steel,ax,body+.065,-.191,ax,body+.065,.191,.093)
       box(steel,ax,body+.264,0,.653,.092,.369)
       box(iron,ax,body-.117,.183,.535,.048,.067)
       box(tar,.004,.52,a*.202,.054,.716,.061)
     }
     // The travelling loop runs back down the walk. Bend each return wire
     // to the grade of the catwalk so it stays in the rollers as the wheel moves.
     near(231,()=>{
       for(let k of sides)for(let part=0;part<7;part++){
         phase(33,40.691,t=>{
           const [m,cy,cz]=move(t)
           const grade=Math.atan((cable(m+.1)-cable(m-.1))*5)
           const sign=move(t-.0001)[0]<m?-1:1
           const u=m-.736*k*Math.sin(grade)
           const start=u+part*sign*9,end=start+9*sign
           const dy=cy+.736*k*Math.cos(grade)-cable(u)
           const at=a=>cable(a)+mix(dy,k===1?2.09:.401,ease(progress(Math.abs(a-u),0,37)))
           const low=at(start),high=at(end)
           return [(start+end)*.5,(low+high)*.5,cz,1,Math.atan2(high-low,end-start),Math.hypot(end-start,high-low)]
         })
         box(k===1?steel:rope,0,0,0,1.002,.024,.024)
       }
     })
   }
   // Hydraulic compression and the hand-off to the suspender crews.
   for(let k of sides){
     const motion=t=>{let m=-span*.5+k*progress(t,40.692,41.91)*(span*.5+side-2);return [m,cable(m),z]}
     phase(40.692,41.91,motion)
     for(let n=0;n<8;n++){
       let a=n*.7854
       line(steel,-1,.761*Math.sin(a),.761*Math.cos(a),1,.761*Math.sin(a),.761*Math.cos(a),.391)
     }
     box(timber,0,-2.509,0,6.59,.21,5.29)
     for(let i=0;i<5;i++)person(-1.7+i*.91,-2.412,1.41,i,1.57)
   }
   for(let n=-64;n<=64;n++){
     if(Math.abs(n)===42)continue
     let x=n*panel-span*.5,y=cable(x),Y=road(x),dist=Math.abs(Math.abs(n)-42)
     let a=40.94+dist*.058
     phase(a)
     let incline=(cable(x+.1)-cable(x-.1))/.2
     line(iron,x-.64,y-.64*incline,z,x+.64,y+.64*incline,z,1.244)
     near(541,()=>{
       for(let l of [-.56,-.35,.32,.56])line(primer,x+l,y+l*incline,z,x+l+.116,y+(l+.116)*incline,z,1.387)
     })
     phase(a+.052)
     for(let s of sides){
       line(primer,x+s*.279,y-.15,z,x+s*.279,Y-1.31,z,.106)
       box(iron,x+s*.279,Y-.81,z,.226,1.44,.274)
     }
   }
 }
 // Floor beams hang from paired ropes at 50 ft centers. Each truss interval
 // has two 25 ft panels. The upper concrete slab only appears in 1937.
 for(let i=0;i<xs.length-1;i++){
   const x=xs[i],X=xs[i+1],mid=(x+X)*.5,y=road(x),Y=road(X),h=road(mid)
   let ahead=Math.abs(Math.abs(mid+span*.5)-span*.5)
   let a=ahead<panel?41.55:rolled(Math.min(span*.5,ahead+(X-x)*.5),mid<0&&mid>-span),d=25*ft
   phase(a)
   for(let k of sides){
     const z=13.14*k
     for(let u of [.286,d-.23]){
       beam(red,x,y-u,z,X,Y-u,z,.796,.594)
       beam(iron,x,y-u-.297,z,X,Y-u-.297,z,.867,.112)
     }
     box(primer,x,y-d*.5,z,.485,d,.6)
     box(primer,mid,h-d*.5,z,.39,d,.415)
     beam(red,x,y-d+.23,z,mid,h-.25,z,.44,.412)
     beam(red,mid,h-.25,z,X,Y-d+.23,z,.44,.412)
     beam(iron,x,y-d+.55,z,X,Y-d+.55,-z,.279,.245)
     box(iron,x,y-d+.44,z,.923,.713,.846)
     box(iron,mid,h-.515,z,.737,.796,.596)
     near(416,()=>{
       for(let off of [-.209,.209]){
         beam(iron,x,y-d+.3,z+off,mid,h-.34,z+off,.073,.571)
         beam(iron,mid,h-.34,z+off,X,Y-d+.3,z+off,.073,.571)
       }
     })
   }
   // The floor beam goes in at the leading end of the panel. The longitudinal
   // stringers and diagonal members follow it, joining the previous interval.
   const toSouth=mid>0||(mid< -span*.5&&mid> -span)
   const u=toSouth?X:x,v=road(u)
   if(!(toSouth&&Math.abs(u+span*.5)<.01)){
     beam(iron,u,v-1.53,-13.7,u,v-1.53,13.7,.43,2.295)
     beam(red,u,v-2.618,-13.85,u,v-2.618,13.85,.86,.188)
     beam(iron,u,v-d+.384,-13.13,u,v-d+.384,13.13,.4,.391)
     for(let m=0;m<4;m++){
       const z=-13.12+m*6.56
       beam(primer,u,v-2.54,z,u,v-d+.33,z+6.56,.26)
       beam(primer,u,v-2.54,z+6.56,u,v-d+.33,z,.26)
     }
   }
   phase(a+.02)
   for(let n=-5;n<=5;n++){
     let z=n*2.22
     beam(primer,x,y-.63,z,X,Y-.63,z,.269,.529)
     near(338,()=>beam(iron,x,y-.38,z,X,Y-.38,z,.46,.098))
   }
   phase(Math.max(a,43.97),49.524)
   for(let k of sides){
     beam(rope,x,y-.34,12.76*k,x,y-9.02,16.88*k,.126)
     beam(rope,x,y-9.08,16.88*k,X,Y-9.08,16.88*k,.157)
     beam(0x504439,x,y-9.77,8.43*k,X,Y-9.77,8.43*k,16.89,.029,'net')
     line(rope,x,y-9.77,16.91*k,x,y-9.77,0,.104)
   }
   let paving=48.581+i/129*3.018
   let bypass=Math.min(Math.abs(mid),Math.abs(mid+span))<25
   street(kit,x,X,y,Y,paving,i,bypass)
 }
 for(let x of piers)for(let j of sides){
   const inner=(x===0)===(j===-1),until=inner?47.01:rolled(side,false)
   const reach=(1+Math.cos(.941)*27.43)*.867*Math.cos(.03)
   const f=t=>{
     let m=x+j*(Math.min(inner?span*.5-1.6:side-1,Math.max(23.8,arm(t,inner)))-reach)
     return [m,road(m),0]
   }
   phase(41.55,until,f)
   place(0,0,0,j===1?0:Math.PI,()=>{
     for(let k of sides){
       box(wood,-7,.229,k*7.33,20.66,.375,7.88)
       box(steel,-4,.479,k*9.18,15.11,.34,.51)
       for(let r of [-1,1])box(coal,r*4.13,.97,6.31*k,3.31,1.163,1.81)
       box(iron,-1,1.64,k*6.31,11.32,.573,1.81)
       for(let n=0;n<8;n++)person(-14+n*2.26,.438,k*10.84,n,n*.42)
       for(let r of [0,1])beam(primer,-5.9+r*6,1.76,k*6.31,0,7.36,k*4.98,.43)
     }
     box(timber,-1,2.04,0,11.54,.46,14.59)
     derrick(0,2.24,2.49,.03,.867,.941,coal,2.72,true)
     stock(-12.8,.5,4,5,9.03)
     box(wood,-8.12,.206,0,16,.41,6.49)
     if(!inner)return
     // Representative full lifts in this compressed sequence. Each finishes
     // on a real panel line, at the moment that floor beam is attached.
     const beats=[41.812,...[12,22,32,40].map(i=>rolled(panel*i,true))]
     for(let i=0;i<beats.length-1;i++){
       const start=beats[i],finish=beats[i+1],pick=i?mix(start,finish,.292):start
       const rig=t=>{
         const [tx,deck]=f(t)
         const at=road(tx+j*reach)
         const raise=t<pick?1-ease(progress(t,start,pick)):ease(progress(t,pick,finish))
         return [tx,deck+3.736,mix(3.65,at-1.53,raise)]
       }
       phase(start,finish,t=>{
         const [tx,high,low]=rig(t),bottom=low+4.21
         return [tx,(high+bottom)*.5,0,high-bottom]
       })
       for(let s of sides)box(coal,reach,0,2.045+s*.139,.096,1,.096)
       const block=t=>{const [tx,high,low]=rig(t);return [tx,low,0]}
       phase(start,finish,block)
       box(tar,reach,4.21,2.04,.55,.68,.53)
       line(steel,reach,4,2.04,reach,3.744,2.04,.173)
       phase(pick,finish,block)
       for(let k of sides){
         line(tar,reach,3.93,2.04,reach,.87,k*8.13,.109)
         box(primer,reach,.938*k,0,.842,.165,27.42)
         for(let l of [-12,-8,-4,0,4,8,12])box(red,reach+.237*k,0,l,.127,1.76,.183)
       }
       box(iron,reach,0,0,.435,1.851,27.32)
     }
   })
 }
 phase(46.568,47.184)
 const mid=-span*.5
 box(wood,mid,road(mid)+.051,0,19.124,.272,11.608)
 for(let i=0;i<37;i++)person(mid+random()*14-7,road(mid)+.19,(random()-.5)*9.5,i,i%2===0?.24:2.59)
}
