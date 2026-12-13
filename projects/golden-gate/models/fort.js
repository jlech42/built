import * as T from '../../../engine/renderer/three.js'
import {colors as C,sides,mix} from '../research/survey.js'
// The outline, stair towers and open parade were reconstructed from the
// National Park Service report, p.130, the 1934 HABS view and the aerial.
const outline=[[402.46,-65.23],[433.8,.13],[430.7,4.7],[390.1,1.7],[384.12,10.1],[380.02,11.35],
 [372.44,6.32],[372.02,1.77],[377.83,-6.37],[358.36,-45.63],[358.91,-50.07],[366.73,-60.52],
 [362.18,-69.94],[363.68,-73.49],[371.58,-77.69],[375.13,-76.5],[380.1,-66.55]]
const court=[[393.18,-55.83],[415.6,-9.85],[412.84,-6.39],[401.77,-7.26],[381.4,-21.32],[368.71,-46.68],[390.11,-56.97]]
const stairs=[[379.38,-51.73],[415.44,-6.7],[391.95,-14.18]]
const windows=[19,2,7,2,0,2,0,2,7,1,2,1,0,1,0,2,6]
const {iron,brick,cap,cream,black,tar,shade,timber,wood,planks,rope,glass,coal,steel}=C
export function masonry(){
 const path=pts=>pts.map(([x,z])=>new T.Vector2(x,-z))
 const s=new T.Shape(path(outline))
 s.holes.push(new T.Path(path(court).reverse()))
 return new T.ExtrudeGeometry(s,{depth:15.06,bevelEnabled:false,curveSegments:1}).rotateX(-Math.PI/2)
}
export function fort(kit){
 const {box,beam,line,pipe,ball,phase,near,place,hut,person,stock,random}=kit
 const floor=3.82,roof=floor+15.06
 phase()
 box(brick,0,floor,0,1,1,1,0,'brick','masonry')
 box(shade,0,floor-.51,0,1,.036,1,0,'concrete','masonry')
 box(0x867660,391.22,floor-.04,-32.16,29.58,.33,50.31,-.44,'earth')
 function perimeter(pts,fn){
   for(let i=0;i<pts.length;i++){
     const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length]
     const length=Math.hypot(u-x,v-z)
     place(x,floor,z,Math.atan2(z-v,u-x),()=>fn(length,i))
   }
 }
 perimeter(outline,(L,i)=>{
   const sideWall=i===0||i===16,m=L*.5
   box(0x97543c,m,15.51,.5,L+.3,1.08,1.07,0,'brick')
   box(0x926448,m,16.07,.519,L+.68,.21,1.19)
   box(shade,m,.31,.23,L+.33,.87,.65)
   box(0xbfb099,m,13.71,.21,L+.21,.32,.74)
   box(0x693827,m,13.389,.09,L+.24,.31,.34)
   for(let n=0;n<26;n++)box(n%4?0xc1b29d:0x9a8978,.39,1.04+n*.576,.116,n%2?1.59:1.06,.551,.427)
   for(let j=0;j<windows[i];j++){
     let x=(j+.5)*L/windows[i]
     for(let k=0;k<3;k++){
       let y=2.23+k*4.39
       if(!k&&sideWall&&i===0&&j>7&&j<11)continue
       let w=sideWall?.649:.875,h=sideWall?2.41:1.074
       box(0x503023,x,y,-.027,w+.21,h+.242,.091)
       box(black,x,y-.07,-.094,w,h,.086)
       box(0xbaa18b,x,y-.5*h-.173,-.115,w+.27,.143,.263)
       box(0x734735,x,y+h*.5+.174,-.078,w+.394,.22,.218)
       near(290,()=>{
         box(0x674637,x,y,-.173,.069,h,.029)
         if(!sideWall)box(0x754b38,x,y,-.18,w,.091,.025)
       })
     }
   }
   if(i===0){
     box(0xad9782,m+2.13,2.27,-.39,6.15,4.58,.83)
     box(black,m+2.13,1.9,-.83,4.33,3.81,.16)
     box(timber,m+2.13,1.89,-.91,3.99,3.69,.147)
     box(coal,m+2.13,1.89,-1,.096,3.69,.09)
     box(0xbca38d,m+2.13,4.67,-.62,6.71,.27,.914)
   }
 })
 perimeter(court,(L,i)=>{
   const windows=Math.max(1,Math.round(L/3.27))
   for(let j=0;j<windows;j++){
     const x=(j+.5)/windows*L
     for(let k=0;k<3;k++){
       let y=2.14+k*4.46
       box(coal,x,y,.02,2.09,2.88,.15)
       if(!i||i===6)box(timber,x,y,.112,.161,2.9,.15)
     }
     box(0x463a2e,x,5.97,1.68,.172,11.94,.174)
   }
   for(let k=1;k<3;k++){
     box(wood,L*.5,k*4.45,1.07,L+.12,.28,2.45)
     box(timber,L*.5,k*4.45+1.06,2.2,L+.12,.143,.13)
   }
   box(0x714435,L*.5,15.164,.097,L+.21,.542,.4)
 })
 for(let i=0;i<3;i++){
   const [x,z]=stairs[i]
   pipe(brick,x,11.705,z,5.14,15.88)
   pipe(0x624b40,x,roof+.68,z,5.34,.272)
   if(i===0||i===1){
     box(i===0?0xd6c8ac:0x80553b,x,roof+1.696,z,3.21,2.127,3.49)
     box(tar,x,roof+2.86,z,3.92,.287,4.11)
     if(i===0){
       pipe(cream,x,roof+3.71,z,1.97,1.715)
       pipe(glass,x,roof+4.81,z,2.78,1.35)
       pipe(black,x,roof+5.86,z,3.63,.79,3.63,'taper')
     }
   }
 }
 // Light station, the two small work buildings, the timber crossing to the bluff.
 hut(381.38,roof+1.01,5.53,6.34,1.86,3.11,cream,-.01)
 pipe(steel,382.43,roof+3.31,5.42,.45,2.25)
 pipe(tar,382.43,roof+4.36,5.42,.69,.57)
 for(let k of sides)for(let j of sides){
   beam(black,392+k*2.3,roof,-14+j*2.39,392+k*1.22,roof+5.91,-14+j*1.18,.23)
   beam(iron,392+k*2.3,roof,-14+j*2.39,392-k*1.22,roof+5.91,-14+j*1.18,.128)
 }
 pipe(black,392,roof+6.08,-14,3.91,.47)
 pipe(cream,392,roof+6.962,-14,2.48,1.35)
 pipe(glass,392,roof+8.07,-14,2.67,1.14)
 pipe(tar,392,roof+8.98,-14,3.4,.764,3.4,'taper')
 pipe(steel,392,roof+10.03,-14,.11,1.77)
 for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   pipe(black,392+1.27*Math.cos(a),roof+8.093,-14+1.27*Math.sin(a),.065,1.36)
 }
 phase(-1,18.26)
 for(let i=0;i<11;i++){
   const x=410+i*5.7
   beam(timber,x,20.2,-30,x+5.7,20.2,-30,2.37,.24)
   for(let k of sides){
     const z=-30+k*1.12
     box(iron,x,19.7,z,.137,3.87,.151)
     for(let h of [17.86,20.05,20.77,21.55])box(steel,x+2.85,h,z,5.71,.132,.123)
     beam(coal,x,17.89,z,x+5.7,20.04,z,.085)
     beam(coal,x,20.04,z,x+5.7,17.89,z,.085)
   }
 }
 // Materials and cars in the staging yard, before the anchorage filled the site.
 phase(6.44,17.27)
 place(462.64,3.84,23.98,1.10,()=>{
   box(0x594236,0,-2.65,0,11,.56,7.61,0,'earth')
   for(let k of sides){
     for(let i=0;i<3;i++){
       box(i?0xb6a48e:0x9d9182,0,-1.99+.849*i,k*3.62,10.64,.832,.4,0,'concrete')
       box(0xb6a48e,k*5.28,-1.99+.849*i,0,.35,.832,7.61,0,'concrete')
     }
     box(wood,-5.13*k,.071,0,.173,.165,7.52)
     for(let i=0;i<11;i++)box(steel,5*k,-.04,i*.559-2.7,.04,.59,.04)
     beam(timber,-2.89+.426*k,-2.49,-1.29,-2.89+.426*k,.17,-3.86,.127)
   }
   // Edge forms and planks above the exposed lifts. Leave the opening
   // beside the ladder clear from the southwest corner.
   for(let k of sides){
     beam(steel,-5.59,.118,k*3.64,5.71,.118,k*3.64,.076,.105)
     for(let i=0;i<7;i++){
       const u=-4.78+i*1.56
       box(timber,u,-.98,k*3.36,.136,2.29,.143)
       beam(wood,u,-1.21,k*3.27,u,.148,k*2.43,.081)
     }
     box(timber,0,.087,k*3.31,10.66,.138,.328)
   }
   for(let n=0;n<5;n++)box(n%2?planks:wood,4.97-n*.268,.213,0,.251,.12,7.84)
   for(let j=0;j<9;j++)box(wood,-2.89,-2.28+j*.301,-1.52-j*.286,.905,.086,.106)
   beam(coal,-2.73,-1.41,-2.85,-2.84,3.71,-2.61,.125)
   line(rope,-2.84,3.71,-2.61,-4.96,.05,1.12,.046)
   for(let j of sides)beam(timber,-3.85+.36*j,-1.96,-1.01,-4.1+.36*j,1.44,-3.45,.092)
   for(let j=0;j<7;j++)box(timber,2.94,-2.21+j*.082,-1.42+j*.075,3.02,.079,.21,.26)
 })
 // Graded soil, a cut in the bluff and loose spoil around the excavation.
 let seed=19340531
 const jitter=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function rubble(x,z,w,d,rise,n){
   near(540,()=>{
     for(let i=0;i<n;i++){
       let r=Math.sqrt(jitter()),u=jitter()*Math.PI*2
       let a=x+w*r*Math.cos(u),b=z+d*r*Math.sin(u),s=.032+Math.pow(jitter(),2)*.318
       let c=[0x94836f,0xafa08a,0x877763,0x978672,0xa4957f][i%5]
       const depth=rise*(1-r*r)
       if(i<21){
         s=.65+jitter()
         box(c,a,3.76+depth*.31,b,s*1.915+depth*.32,.28+depth*.99,s*1.26+depth*.512,jitter()*6,'spoil','stone')
       }else{
         const y=3.856+depth*.757-.028
         box(c,a,y,b,s*1.71,.042+s*.71,s*1.16,jitter()*6,'spoil','stone')
       }
     }
   })
 }
 // Broken banks of earth flank the cut. Keep larger blocks buried at
 // the toe, with smaller fragments scattered out across the haul road.
 for(const [x,z,dx,dz,h] of [[465,15,3.2,3.5,1.03],[468,19.2,2.1,2.7,.69],
   [470.9,22.45,1.44,2.82,.45],[455,25.39,2.9,3.6,.71],[451,30.1,4,2.7,1.09],
   [458,30.8,3.44,1.61,.54],[451,-10.81,5.27,6.28,4.9],[458,-4.9,4.82,4.31,2.77]]){
   for(let n=0;n<43;n++){
     const t=n*2.4,r=Math.sqrt(n/43),u=x+dx*r*Math.cos(t),v=z+dz*r*Math.sin(t)
     const rise=h*(1-r*r)*(.73+.43*jitter())+.08
     const w=(1.16-r*.86)*(.52+jitter())
     box([0x9f8c76,0xa89477,0x877963,0xafa08a][n%4],u,3.77+rise*.31,v,
       w*dx*.94,rise*1.41,w*dz*.93,jitter()*3,'spoil','stone')
   }
 }
 // A stock of loose staging material beside the excavation.
 for(let i=0;i<9;i++){
   const length=3.2+jitter()
   box(i%3?wood:timber,455.5+jitter()*.42,4.02+.172*Math.floor(i/3),21.1+i%3*.26,length,.166,.244,.52)
 }
 for(let k of sides)beam(timber,453.5+k*1.27,3.91,21.3-k*.72,454.2+k*1.27,3.91,22.56-k*.72,.178,.14)
 rubble(459.3,16.2,5.61,3.47,.51,645)
 rubble(464.3,18.27,4.61,2.38,.39,482)
 rubble(451.02,26.7,4.65,3.13,.41,551)
 rubble(450.2,-6.47,5.51,4.62,3.73,740)
 rubble(457.92,3.21,3.43,5.11,1.29,624)
 rubble(442.75,11.27,10.52,18.62,.059,437)
 hut(408,3.91,3.73,5.7,2.24,3.88,planks)
 hut(436.82,3.87,8.43,4.23,2.38,3.11,0xe1d2b5,1.04)
 hut(427.89,3.86,15.91,6.13,2.51,3.46,0xd5c5ac,1.61)
 for(let i=0;i<8;i++){
   box(i%3===1?wood:planks,401.16,4.18+i*.27,6.6,8.11,.19,1.58)
   box(shade,434+random()*8,4.16,17.12+random()*7,1.34,.53,1.83)
 }
 phase(.96,17.23)
 const parked=[
   [444.1,25.42,1.13],[443.2,20.64,-1.91],[439.18,23.1,1.09],
   [448.88,14.89,-.25],[447.5,10.56,-.12],[448.33,7.42,-.32],
   [448.21,4.38,-.21],[445.62,1.26,.13],[446.15,-2.83,.16],
   [440.2,4.57,-.27],[440.67,-5.89,-.3],[452.07,.21,1.45]
 ]
 for(let [x,z,angle] of parked){
   const i=Math.floor(jitter()*5),c=[0x342f2a,0x282826,0x23292a,0x171919,0x474338][i]
   box(c,x,3.846,z,.94,.94,.94,angle,'enamel',i%2?'saloon':'coupe')
 }
 for(let i=0;i<14;i++){
   const x=420+random()*8.34+(i>9?15:0)
   if(i<9)box(i%3?0x302927:0x4c4945,417.6+i*2.03+jitter()*.8,3.87,-54+i*4.53,1,1,1,.19+jitter()*.57,'enamel','saloon')
 }
 phase(1.57,47.9)
 hut(401,4.02,-75.4,13.18,4.43,6.21,0x988673,.26)
 for(let i=0;i<10;i++)stock(408+random()*32,4.05,-82.8-i*1.31,3+i%5,9.3+random()*5.44)
 for(let i=0;i<12;i++)person(412+random()*13,4.01,-81.21+random()*12,i,.91)
}
