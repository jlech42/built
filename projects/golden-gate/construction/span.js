import {cab} from './plant.js'
import {floorBeam,webCenter,rigFloor,panelPlates,reach,travelerShoe,pavedAt,wetSlab,finishRoad} from './floor.js'
import {station,compressor,shuttle,suspender,grade,pressDate,compressionChord} from './spinning.js'
import {colors as C,piers,ends,sides,mix,clamp,ease,progress,halfWidth,span,side,road,cable,ft} from '../research/survey.js'
const {iron,red,primer,dark,rope,tar,coal,wood,planks,timber,steel,concrete,shade}=C
const panel=50*ft
// Both directions from both towers. Reaching the middle and finishing
// the floor system were distinct milestones in November and December.
export function arm(t,inside=true){
 const advance=date=>span*.5*clamp((progress(date,41.55,46.568)-.127*progress(date,43.43,44.27))/.873)
 // Finish the paired picks before isolating the last beam. The two
 // neighboring stations must be in place before that pick leaves the barge.
 if(inside&&t>=46){
   if(t<46.32)return mix(advance(46),40*panel,progress(t,46,46.32))
   if(t<46.375)return mix(40*panel,41*panel,progress(t,46.32,46.375))
   return mix(41*panel,span/2,progress(t,46.375,46.568))
 }
 return Math.min(inside?span*.5:side,advance(t))
}
function rolled(x,inside){
 if(inside&&Math.abs(x-40*panel)<.00001)return 46.32
 let low=41.55,hi=46.568
 for(let n=0;n<24;n++){const at=(low+hi)*.5;if(arm(at,inside)<x)low=at;else hi=at}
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
export function street(kit,x,X,ay,by,when,index,detour=false,walks=null){
 const {phase,box,beam,pipe,ball,near,line}=kit
 const carriage=30*ft
 const a=x,b=X,y=ay,Y=by
 phase(when)
 beam(0x827d73,a,y-.19,0,b,Y-.19,0,2*carriage,.378,'concrete')
 for(let s of sides){
   let outer=12.81,inner=9.54
   let z=s*11.19
   if(walks){
     // Original concrete curbs and balustrades of the north approach.
     const [edge,end]=s===1?walks.west:walks.east
     if(edge>9.64){
       beam(stonePaving,x,y+.153,s*(9.61+edge)*.5,X,Y+.153,s*(9.61+end)*.5,(edge+end)*.5-9.55,.43,'concrete')
     }
     for(let h of [.463,1.45])beam(concrete,x,y+h,s*edge,X,Y+h,s*end,.318,.233)
     for(let i=0;i<9;i++)box(shade,mix(x,X,i/9),mix(y,Y,i/9)+.877,s*mix(edge,end,i/9),.211,1.181,.284)
   }else if(detour){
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

// A single net panel between outriggers. Local X spans the road and Y
// follows the grade in the beam basis. Share its hem profile with the ropes.
export const netEdge=13.14+10*ft
export const sag=(across,along)=>1.73*(1-across*across)+.93*(1-along*along)
export function suspend(kit){
 const {phase,box,beam,line,near,person,place,derrick,random,stock}=kit
 const left=ends[0],right=ends[1]
 const xs=[left,...Array.from({length:129},(_,n)=>(n-64)*panel-span*.5),right]
 // Model the catenary of the temporary walks, the moving tramway and the
 // subsequent thickening of each cable as successive wire strands are laid.
 for(let j of sides){
   const z=j*halfWidth
   for(let i=0;i<xs.length-1;i++){
     const x=xs[i],X=xs[i+1],y=cable(x),Y=cable(X)
     const a=31.49+j*.046,walk=31.36+Math.min(i,129-i)*.02305
     // Lower the last length of walk before the two work fronts reach it.
     // Near midspan its boards would otherwise pass through the deck steel.
     const clearance=Math.min(y-road(x),Y-road(X))
     const offset=Math.abs((x+X+span)*.5)-span*.5
     const removed=clearance<6?rolled(Math.abs(offset),offset<0)-.14:46.612+Math.abs(i-65)*.0231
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
     for(let k of sides)line(steel,x,y+2.74,z+k*.62,X,Y+2.74,z+k*.62,.063)
     phase(walk,removed)
     beam(coal,x,y-2.705,z,X,Y-2.705,z,3.24,.045,'net')
     for(let s of sides){
       const zz=z+s*1.624
       for(let v of [.612,1.54])line(rope,x,y-2.754,z+s*v,X,Y-2.754,z+s*v,.102)
       beam(wood,x,y-2.552,z+s*1.041,X,Y-2.552,z+s*1.041,.482,.094)
       beam(timber,x,y-2.72,zz,X,Y-2.72,zz,.205)
     }
     // The wider press platform carries its own rails. Clear one bay
     // ahead of the carriage, restoring the lines as its tail passes.
     const dates=[pressDate(x),pressDate(X)]
     for(const [start,end] of [[walk,Math.min(...dates)-.006],[Math.max(...dates)+.006,removed]]){
       phase(start,end)
       for(let s of sides){
         const zz=z+s*1.624
         for(let offset of [1.16,1.84,2.273])beam(rope,x,y-offset,zz,X,Y-offset,zz,.082)
         for(let n=0;n<3;n++)box(timber,mix(x,X,n/3),mix(y,Y,n/3)-1.97,zz,.107,1.637,.13)
       }
     }
     phase(walk,removed)
     near(324,()=>{
       const count=i>=26&&i<=30?39:19
       for(let n=0;n<count;n++){
         const at=(n+.5)/count
         box(n%3?planks:timber,mix(x,X,at),mix(y,Y,at)-2.636,z,count===39?.167:.265,.125,3.34)
       }
     })
     // Strip the middle clear of the floor beam, keeping the outer
     // tread and its bearer beyond the girder tips until the last lift.
     if(clearance<6&&removed<46.458&&x>=-span&&X<=0){
       phase(removed,46.458)
       const v=z+j*1.624
       beam(timber,x,y-2.552,z+j*1.041,X,Y-2.552,z+j*1.041,.482,.094)
       beam(coal,x,y-2.709,z+j*1.041,X,Y-2.709,z+j*1.041,.287,.225)
       line(rope,x,y-1.16,v,X,Y-1.16,v,.082)
       for(let n=0;n<3;n++){
         const u=mix(x,X,n/3),h=mix(y,Y,n/3)
         box(timber,u,h-2.65,z+j*1.253,.097,.131,.86)
         line(steel,u,h-2.65,v,u,h-1.16,v,.078)
       }
     }
     if(j===1&&i===28){
       // Hands on a separate line just below the upper guard rope.
       phase(32.84,33)
       const foot=mix(y,Y,.63)-2.505
       box(0xd0b892,mix(x,X,.63),foot,z+1.134,1,1,1,-Math.PI/2,'visitor','level')
       line(steel,x,y-1.35,z+1.624,X,Y-1.35,z+1.624,.05)
       for(const n of [0,1/3,2/3,1]){
         const u=mix(x,X,n),h=mix(y,Y,n)
         line(timber,u,h-1.35,z+1.55,u,h-1.35,z+1.705,.134)
       }
     }
     if(i%6===3){
       phase(Math.max(walk,32.83),40.84)
       station(kit,x,y,z,j)
     }
     if(i%12===6&&j===1){
       phase(Math.max(32.71,walk),Math.min(removed,46.458))
       box(timber,x,y-2.743,0,1.13,.205,halfWidth*2)
       for(let dir of sides){
         box(coal,x+.559*dir,y-1.61,0,.079,.079,halfWidth*2)
         for(let k=-4;k<=4;k++)box(steel,x+.559*dir,y-2.174,2.77*k,.103,1.21,.093)
       }
     }
     // Galvanized steel stays visible until the wrapping and painting work.
     const wrap=46.92+(1-Math.abs(i-65)/65)*4.12
     const squeeze=pressDate((x+X)*.5)
     // The wires arrive in 61 strands. Resolve the individual bundles and
     // bands on the lengths seen at close range, down to a 4.7-inch pitch.
     const seeWire=x>=-290&&x<75
     const cut=seeWire?compressionChord(x,X,z):{begin:squeeze,end:squeeze}
     const diameter=36.375*.0254
     for(let [start,end,diam,c] of [[33,34.69,.221,0x807868],[34.69,36.91,.46,0x978e7c],[36.91,38.89,.669,0xaba493],[38.89,cut.begin,seeWire?.764:.948,0xb6b2a4],[cut.end,wrap,diameter,C.cable],[wrap,100,diameter,red]]){
       phase(start,end)
       line(c,x,y,z,X,Y,z,diam,'cable')
     }
     if(seeWire){
       // A unit rod in this kit includes a 9 mm overlap at its ends.
       phase(cut.begin,cut.end,cut.round)
       line(C.cable,-.4955,0,0,.4955,0,0,diameter,'cable')
       phase(cut.begin,cut.end,cut.loose)
       line(0xb6b2a4,-.4955,0,0,.4955,0,0,.764,'cable')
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
         const color=[0xbbad95,0xc5bca8,0xa59c87,0xb8b4a5][idx%4]
         phase(start,cut.begin)
         line(color,x+px,y+py,z+pz,X+px,Y+py,z+pz,.118,'cable')
         if(ring>=3){
           phase(cut.begin,cut.end,cut.loose)
           line(color,-.4955,v*.119,pz,.4955,v*.119,pz,.118,'cable')
         }
       })
       // Temporary bands and strand spacers around the growing bundle.
       for(let [a,b,thick] of [[34.69,36.91,.61],[36.91,38.89,.824],[38.89,squeeze,1.085]]){
         for(let t of [.228,.659]){
           let mx=mix(x,X,t),my=mix(y,Y,t)
           phase(a,b===squeeze?pressDate(mx):b)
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
       const m=shuttle(t,n)
       return [m,cable(m)+1.477,z+(n===0?-.62:.62)]
     }
     phase(33,40.691,t=>{const m=move(t);return [...m,1,-m[0]/.763]})
     // Twin cheek plates and six slotted spokes as seen in Huggins 012.
     for(let k=0;k<36;k++){
       const a=k/18*Math.PI,b=a+Math.PI/18
       const point=(t,r=.746,d=0)=>[Math.sin(t)*r,Math.cos(t)*r,d]
       beam(tar,...point(a,.687),...point(b,.687),.142,.102)
       for(let d of [-.082,.082])beam(coal,...point(a,.72,d),...point(b,.72,d),.056,.154)
       if(k%6===0){
         for(let u of [-1,1]){
           beam(tar,...point(a+u*.095,.676),...point(a+u*.29,.143),.158,.067)
           beam(coal,...point(a+u*.174,.647),...point(a+u*.11,.53),.149,.069)
         }
       }
     }
     line(coal,0,0,-.211,0,0,.211,.346)
     line(steel,0,0,-.242,0,0,.242,.159)
     line(tar,0,0,-.262,0,0,.262,.084)
     const follow=t=>{const m=move(t);return [...m,1,Math.atan(grade(m[0]))]}
     phase(33,40.691,follow)
     const body=1.122
     for(let d of sides){
       box(coal,0,body+.135,.162*d,3.29,.079,.054)
       box(tar,0,body-.14,.162*d,3.29,.096,.062)
       box(coal,0,body,.163*d,.485,.26,.065)
       for(let h of [-.177,0,.177])line(steel,h,body,.18*d,h,body,.211*d,.047)
     }
     for(let a of sides){
       for(let d of sides){
         beam(tar,a*1.245,body-.083,.194*d,0,.026,.194*d,.081)
         for(let h of [.84,1.55])box(coal,a*h,body,.164*d,.066,.32,.065)
       }
       const ax=a*1.26
       box(tar,ax,body+.075,0,.563,.259,.079)
       line(coal,ax,body+.065,-.131,ax,body+.065,.132,.337)
       line(steel,ax,body+.065,-.191,ax,body+.065,.191,.093)
       box(steel,ax,body+.264,0,.653,.092,.369)
       box(iron,ax,body-.117,.183,.535,.048,.067)
       box(tar,.004,.57,a*.185,.054,.934,.056)
     }
     // A single bight around the leading half of the wheel. Its ends
     // meet both tangent runs in the carriage frame, including on grades.
     const wire=0xffdb88
     if(n===0){
       phase(35.62,37.91,follow)
       const rim=a=>[-.796*Math.cos(a),.796*Math.sin(a),.113]
       for(let i=-12;i<12;i++)line(wire,...rim(i*Math.PI/24),...rim((i+1)*Math.PI/24),.031)
     }
     // The travelling loop runs back down the walk. Bend each return wire
     // to the grade of the catwalk so it stays in the rollers as the wheel moves.
     near(231,()=>{
       for(let k of sides)for(let part=0;part<7;part++){
         phase(33,40.691,t=>{
           const [m,cy,cz]=move(t)
           const angle=Math.atan(grade(m))
           const sign=move(t-.0001)[0]<m?-1:1
           const radius=n===0?.796:.755
           const u=m-radius*k*Math.sin(angle)
           const start=u+part*sign*9,end=start+9*sign
           const dy=cy+radius*k*Math.cos(angle)-cable(u)
           const at=a=>cable(a)+mix(dy,k===1?1.86:.401,ease(progress(Math.abs(a-u),0,37)))
           const low=at(start),high=at(end)
           return [(start+end)*.5,(low+high)*.5,cz+(n===0?.113:0),1,Math.atan2(high-low,end-start),Math.hypot(end-start,high-low)]
         })
         box(n===0?wire:steel,0,0,0,1.002,.031,.031)
       }
     })
   }
   // Hydraulic compression and the hand-off to the suspender crews.
   for(let k of sides)compressor(kit,k,z)
   // Leave the tower and pylon stations free. A band follows compression
   // at that station, including outboard of the towers.
   for(let n=-63;n<=63;n++){
     if(Math.abs(n)===42)continue
     const x=n*panel-span*.5,dist=Math.abs(Math.abs(n)-42)
     const compressed=40.692+1.218*Math.abs(n*panel)/(span*.5+side-2)
     const a=Math.max(compressed+.014,40.94+dist*.058)
     suspender(kit,x,cable(x),z,road(x),a)
   }
 }
 // Floor beams hang from paired ropes at 50 ft centers. Each truss interval
 // has two 25 ft panels. The upper concrete slab only appears in 1937.
 for(let i=0;i<xs.length-1;i++){
   const x=xs[i],X=xs[i+1],mid=(x+X)*.5,y=road(x),Y=road(X),h=road(mid)
   let ahead=Math.abs(Math.abs(mid+span*.5)-span*.5)
   let a=ahead<panel?41.55:rolled(Math.min(span*.5,ahead+(X-x)*.5),mid<0&&mid>-span),d=25*ft
   const detail=Math.abs(mid+span*.5)<111||Math.abs(mid+180)<40
   phase(a)
   for(let k of sides){
     const z=13.14*k
     for(let u of [.286,d-.23]){
       beam(red,x,y-u,z,X,Y-u,z,.796,.594)
       beam(iron,x,y-u-.297,z,X,Y-u-.297,z,.867,.112)
     }
     box(primer,x,y-d*.5,z,.485,d,.6)
     box(primer,mid,h-d*.5,z,.39,d,.415)
     // The lateral bracing between the *lower* chords was a 1953–54
     // retrofit. The earlier upper plane lies under the stringers.
     beam(iron,x,y-1.135,z,X,Y-1.135,-z,.279,.245)
     panelPlates(kit,x,X,z,y,Y,mid,h,detail)
     box(iron,x,y-d+.44,z,.923,.713,.846)
     box(iron,mid,h-.515,z,.737,.796,.596)
   }
   // The floor beam goes in at the leading end of the panel. The longitudinal
   // stringers and diagonal members follow it, joining the previous interval.
   const toSouth=mid>0||(mid< -span*.5&&mid> -span)
   const u=toSouth?X:x,v=road(u)
   if(!(toSouth&&Math.abs(u+span*.5)<.01)){
     floorBeam(kit,u,webCenter(u),detail)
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
   const drop=8.94
   beam(0x68503a,x,y-drop,0,X,Y-drop,0,2*netEdge,1,'manila','catchNet')
   for(let k of sides){
     const z=k*netEdge
     // Fit a support at the free end too. A new bay inherits the old one.
     const atTower=Math.abs(x)<.01||Math.abs(x+span)<.01
     for(const px of atTower?[x,u]:[u]){
       const py=road(px)-drop
       beam(timber,px,py+1.58,13.14*k,px,py,z,.184,.16)
       line(rope,px,road(px)-.34,13.14*k,px,py,z,.096)
     }
     const hem=r=>[mix(x,X,r),mix(y,Y,r)-drop-sag(1,2*r-1),z]
     for(let n=0;n<6;n++)beam(0x937c57,...hem(n/6),...hem((n+1)/6),.112)
     if(detail){
       const border=r=>[u,v-drop-sag(r,1),r*z]
       for(let n=0;n<6;n++)beam(0x937c57,...border(n/6),...border((n+1)/6),.093)
     }
   }
   wetSlab(kit,x,X)
   const paving=pavedAt(X)
   let bypass=Math.min(Math.abs(mid),Math.abs(mid+span))<25
   street(kit,x,X,y,Y,paving,i,bypass)
 }
 for(let x of piers)for(let j of sides){
   const inner=(x===0)===(j===-1),until=inner?47.01:rolled(side,false)
   const limit=inner?(j===1?41*panel:span*.5):side-1
   const f=t=>{
     // Run the south boom over the center station before lifting.
     // Wait for stringers at the next station before moving the
     // traveler wheels past the previous beam.
     const front=inner&&j===-1&&t>=46.32
       ?40*panel+8*ease(progress(t,46.32,46.395))+
         (2*panel-8)*ease(progress(t,46.395,46.458)):arm(t,inner)
     let m=x+j*(Math.min(limit,Math.max(23.8,front))-reach)
     return [m,road(m),0]
   }
   phase(41.55,until,f)
   place(0,0,0,j===1?0:Math.PI,()=>{
     for(let k of sides){
       box(wood,-7,.229,k*7.33,20.66,.375,7.88)
       box(steel,-4,.479,k*9.18,15.11,.34,.51)
       travelerShoe(kit,k)
       for(let r of sides)box(coal,r*4.13,1.099,6.31*k,3.31,.64,1.81)
       box(iron,-1,1.64,k*6.31,11.32,.573,1.81)
       for(let n=0;n<8;n++)person(-14+n*2.26,.439,k*(n%2?9.97:10.48),n,n===7?0:k*1.32,false,false,0,n===7?'signal':n%3?'stand':'brace')
       for(let r of [0,1])beam(primer,-5.9+r*6,1.76,k*6.31,0,7.36,k*4.98,.43)
     }
     box(timber,-1,2.04,0,11.54,.46,14.59)
     derrick(0,2.24,0,0,.867,.941,coal,inner?false:2.72,true)
     cab(kit,0,2.24,0,0,.867,.941)
     stock(-12.8,.5,4,5,9.03)
     box(wood,-8.12,.206,0,16,.41,6.49)
     if(!inner)return
     // Representative full lifts in this compressed sequence. Each finishes
     // on a real panel line, at the moment that floor beam is attached.
     const beats=[41.812,...[12,22,32,40].map(i=>rolled(panel*i,true))]
     for(let i=0;i<beats.length-1;i++){
       const start=beats[i],finish=beats[i+1],paired=i===beats.length-2
       // Open the wide October view with both slings already taking weight.
       const pick=paired?45.65:i?mix(start,finish,.292):start
       rigFloor(kit,f,j,start,pick,finish,paired)
     }
     // Only one girder belongs on the center line. The San Francisco
     // derrick lowers its empty hook and picks it before the barge leaves.
     if(j===-1)rigFloor(kit,f,j,beats.at(-1),46.458,46.568)
   })
 }
 finishRoad(kit)
 phase(46.568,47.184)
 const mid=-span*.5
 const y=road(mid)
 // The gang's temporary joining stage spans the center beam. Its runners
 // bear on three completed floor beams even before the stringers go in.
 for(let i=-3;i<=3;i++)box(timber,mid,y-.161,i*1.754,30.62,.457,.338)
 for(let i=0;i<49;i++)box(i%4===1?planks:wood,mid+(i-24)*.408,y+.129,0,.396,.131,11.801)
 for(let k of sides){
   for(let m=-4;m<=4;m++)box(coal,mid+m*2.388,y+.617,k*5.832,.117,1.324,.118)
   box(rope,mid,y+1.269,k*5.832,19.251,.073,.071)
 }
 for(let i=0;i<37;i++){
   const x=mid+((i%8)-3.5)*1.968+(random()-.5)*.671
   const z=(Math.floor(i/8)-2)*1.834+(random()-.5)*.771
   person(x,y+.197,z,i,Math.atan2(z,mid-x),false,false,0,i===17?'signal':i%3?'brace':'stand')
 }
}
