import * as T from '../../../engine/renderer/three.js'

export const foundation=19.81,plinth=46.94
// Batch timber, iron and masonry into one draw call per assembly.
export function kit(){
 const list=[], up=new T.Vector3(0,1,0)
 function box(x,y,z,w,h,d,c,rot=0){
   const o=new T.Object3D()
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=rot
   list.push([o,new T.Color(c)])
   return o
 }
 function bar(a,b,w,c){
   const v=new T.Vector3(...a),delta=new T.Vector3(...b).sub(v)
   v.addScaledVector(delta,.5)
   box(...v,w,delta.length(),w,c).quaternion.setFromUnitVectors(up,delta.normalize())
 }
 function finish(){
   const obj=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.83}),list.length)
   list.forEach(([o,c],i)=>{o.updateMatrix();obj.setMatrixAt(i,o.matrix);obj.setColorAt(i,c)})
   obj.computeBoundingSphere()
   return obj
 }
 return {box,bar,finish}
}
const dark=0x443930, iron=0x48332a, oak=0x985a2d
// Four elevations, in order +X, +Z, -X, -Z. Reach in replica metres
// at three-metre intervals, inferred from E and the robe envelope.
const reaches=[
 [3.05,3.35,3.69,4.04,4.18,4.06,3.88,3.64,2.92],
 [2.36,2.16,2.68,3.45,3.82,3.94,3.76,3.23,2.53],
 [2.86,2.84,2.95,2.97,3.08,3.04,3.4,3.52,3.12],
 [2.19,2.34,2.18,2.2,2.53,2.4,2.88,2.87,2.41]
]
export function outrigger(face,n,side){
 const y=3*n,span=(2.05-.037*y)*side*.83
 const reach=reaches[face][n]*(face<2?1:-1)
 return face%2?[span,y,reach-.04*y]:[reach,y,span-.04*y]
}
export function pylon(){
 const {box,bar,finish}=kit()
 // The last return draws in under the neck, behind the forward fold.
 const corner=(i,y)=>{
   const r=y>=27?.53:2.05-y*.037
   return [Math.sign(Math.cos(i*Math.PI/2+.75))*r,y,Math.sign(Math.sin(i*Math.PI/2+.75))*r-(y>=27?1.59:.04*y)]
 }
 for(let n=0;n<10;n++){
   const y=n*3
   for(let i=0;i<4;i++){
     const a=corner(i,y),b=corner(i+1,y),c=corner(i,y+3),d=corner(i+1,y+3)
     bar(a,b,.18,iron);bar(a,c,.22,iron)
     for(const sign of [-1,1]){
       const ledge=([x,h,z])=>[x+sign*.123,h,z]
       bar(ledge(a),ledge(c),.08,0x694430)
     }
     box(...a,.55,.42,.55,0x352b26)
     for(const k of [-1,1])for(const dy of [-.12,.12])
       box(a[0]+k*.16,y+dy,a[2]+.29,.062,.062,.06,0x986f50)
     bar(a,d,.088,dark);bar(b,c,.088,dark)
     if(n<8){
       const ledge=(level,side)=>outrigger(i,level,side)
       for(const side of [-1,1]){
         const near=ledge(n,side),far=ledge(n+1,side)
         const heel=i%2?[side*Math.abs(a[0]),y,a[2]]:[a[0],y,side*Math.abs(a[0])-.04*y]
         // Diagonal knees and horizontal ties run back to the legs,
         // independently of the lighter strips following the copper.
         bar(heel,near,.104,iron)
         bar(heel,far,.099,dark)
         bar(near,far,.072,0x674333)
         if(n===7){
           const head=i%2?[side*Math.abs(c[0]),y+3,c[2]]:[c[0],y+3,side*Math.abs(c[0])-.04*(y+3)]
           bar(head,far,.108,iron)
         }
       }
       bar(ledge(n+1,-1),ledge(n+1,1),.079,iron)
     }
   }
   for(let k=0;k<16;k++){
     const a=(16*n+k)*.38,r=n===9?.44:.67
     box(r*Math.cos(a),y+k*3/16,(n===9?-1.59:-.04*y)+r*Math.sin(a),2*r,.07,.31,dark,-a)
   }
 }
 // An inferred contour cage carries the unfinished head above the neck.
 const rings=[[26,.96],[27.5,.92],[28.4,1.04],[29.4,1.69],[30.4,1.82],[31.38,1.72],[32.12,1.38],[32.65,.81],[32.86,.19]]
 const point=([h,r],i)=>[.32+r*Math.cos(i*Math.PI/6),h,-1.59+1.13*r*Math.sin(i*Math.PI/6)]
 rings.forEach((ring,j)=>{
   for(let i=0;i<12;i++){
     const a=point(ring,i)
     bar(a,point(ring,i+1),.071,iron)
     if(j)bar(a,point(rings[j-1],i),.068,dark)
     if((j===3||j===4)&&i%3===0)bar(a,[0,29.75,-1.2],.092,dark)
   }
 })
 const path=[[0,21,-1],[-4.9,26,-1],[-5,31,0],[-5.55,36,3],[-6,41,4.5]]
 for(let i=1;i<path.length;i++)for(const s of [-.26,.26]){
   const shift=([x,y,z],k)=>[x+k,y,z+s]
   bar(shift(path[i-1],s),shift(path[i],s),.14,iron)
   bar(shift(path[i-1],-s),shift(path[i],-s),.14,iron)
   const at=(u,k)=>path[i-1].map((v,j)=>v+(path[i][j]-v)*u+[k,0,s][j])
   for(let j=0;j<6;j++){
     bar(at(j/6,s),at(j/6,-s),.08,iron)
     bar(at(j/6,-s),at((j+1)/6,s),.065,iron)
   }
   bar(shift(path[i-1],-s),shift(path[i],s),.08,dark)
 }
 return finish()
}
// Paired spars above the shoulders after pre10. The engraving does
// not locate the pivots, guys or individual hauling lines.
export function highRig(){
 const {bar,box,finish}=kit()
 const left=[-3.82,35.71,1.34],right=[4.66,36.61,1.92]
 for(const [top,heel,end] of [[left,[.96,27,-2.14],[-2.67,21,3.42]],[right,[-1.06,26,-2.32],[4.5,20,1.77]]]){
   bar(heel,top,.156,oak)
   bar(top,[top[0]*.28,21,-4.81],.039,dark)
   bar(top,end,.045,dark)
   box(...top,.28,.42,.25,dark)
   box(...end,.21,.39,.2,oak)
 }
 bar(left,right,.036,dark)
 return finish()
}
export function scaffold(){
 const {bar,box,finish}=kit()
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   const pos=(x,y,z)=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]
   // Leave the middle of the near elevation open between paired
   // uprights. The laterals carry the diagonal returns and end decks.
   const posts=i===0?[-9,-6,-3.9,3.9,6]:[-9,-6,-3,0,3,6]
   for(const x of posts){
     bar(pos(x,0,9),pos(x,36,9),.19,oak)
     if(i===0&&Math.abs(x)===3.9)bar(pos(x,0,8.6),pos(x,36,8.6),.15,dark)
   }
   for(let h=0;h<=36;h+=3){
     const deck=h%6===0
     const span=deck?(h===18||h===30?11.5:10.1):9
     // Intermediate access on the returns keeps the central folds clear.
     if(!deck&&i===0)for(const sign of [-1,1]){
       const inner=sign*6,b=sign*9
       bar(pos(inner,h-3,9),pos(b,h,9),.12,oak)
       for(let j=0;j<4;j++)box(...pos(sign*7.5,h,7.84+j*.356),3.35,.14,.344,0x996339,a)
     }
     const split=i===0&&h===30
     if(!split&&(i!==0||deck))bar(pos(-span,h,9),pos(span,h,9),deck?.21:.15,dark)
     if(deck&&!split){
       for(let j=0;j<5;j++)box(...pos(0,h,7.62+j*.356),span*2,.14,.344,j%2?0x9e6136:0xad7440,a)
     }
     for(const sign of [-1,1]){
       const x=sign*9
       if(split){
         bar(pos(sign*3.9,h,9),pos(sign*span,h,9),.21,dark)
         for(let j=0;j<5;j++)box(...pos(sign*(span+3.9)/2,h,7.62+j*.356),span-3.9,.14,.344,0xad7440,a)
       }
       if(deck&&h>0){
         bar(pos(x,h-2,9),pos(sign*span,h,9),.145,oak)
         bar(pos(x,h-2,9),pos(x,h,7.5),.13,oak)
       }
       if(h===36)continue
       if(i===0&&!deck)bar(pos(sign*3.9,h,9),pos(x,h,9),.155,dark)
       if(i===0||h>=18){
         bar(pos(sign*(i===0?3.9:3),h+(deck?0:3),9),pos(x,h+(deck?3:0),9),.133,oak)
       }else bar(pos(x,h,9),pos(0,h+3,9),.12,oak)
     }
     if(i!==0&&h>=18&&h<36)bar(pos(-3,h,9),pos(3,h+3,9),.115,oak)
   }
 }
 // Ladders land on alternate side decks clear of the central lift.
 for(let h=6;h<=24;h+=6){
   const sign=h%12?1:-1
   box(sign*6.74,h,9.82,1.05,.14,1.24,oak)
   bar([sign*6,h-1.45,9],[sign*6.74,h,10.36],.12,dark)
   for(const dx of [-.31,.31])
     bar([sign*(6.74+dx),h,10.31],[sign*(6.74+dx),h+6.84,9.11],.086,oak)
   for(let j=1;j<18;j++){
     const z=10.31-j*.06
     bar([sign*6.43,h+j*.342,z],[sign*7.05,h+j*.342,z],.07,0xc28651)
   }
 }
 for(const h of [6,12,18,24]){
   const x=h%12?-4.9:3.9
   for(let i=0;i<4;i++)box(x,h+.14+i*.142,8.12+i*.04,3.6-i*.13,.136,.58,oak+i*0x090805)
 }
 // Raised platform and inclined lattice boom above the working decks.
 for(const x of [-8.8,-8.28])bar([x,30,6],[x-4.8,40,6],.132,iron)
 for(let j=0;j<16;j++){
   const point=k=>[-8.8+(k%2)*.52-k*.3,30+k*.625,6]
   bar(point(j),point(j+1),.081,dark)
 }
 bar([-13.6,40,6],[-4,35,6],.047,dark)
 bar([-13.6,40,6],[-13.6,29,6],.042,dark)
 box(-13.6,29,6,.26,.5,.26,dark)
 for(let k=0;k<8;k++)box(-6.15,39,6+k*.4,8.4,.19,.39,k%2?oak:0x834e2a)
 // Narrow staging around the arm with bearing planks on each return.
 for(let y=36;y<45;y+=3){
   for(const x of [-9,-3])for(const z of [-3,9]){
     bar([x,y,z],[x,y+3,z],.16,oak)
     bar([x,y,z],[x,y+3,z===-3?9:-3],.115,oak)
   }
   for(const z of [-3,9]){
     box(-6,y,z,7.65,.18,1.14,0x986137)
     bar([-9,y+.86,z],[-3,y+.86,z],.068,dark)
   }
   for(const x of [-9,-3])bar([x,y,-3],[x,y,9],.17,dark)
 }
 return finish()
}
export function pedestal(){
 const {box,finish}=kit(),stone=0xb4a18a
 for(let i=0;i<24;i++){
   const w=24-i*.31
   box(0,(i+.5)*foundation/24,0,w,foundation/24,w,0x8b7763+(i%4)*0x030303)
 }
 for(let i=0;i<45;i++){
   const y=foundation+(i+.5)*(plinth-foundation)/45
   const w=i<6?15-i*.32:i<26?13-i*.10:i<34?10:i<37?12.8:i<43?10.5:12
   const blocks=Math.round(w/1.42)
   for(let side=0;side<4;side++){
     const a=side*Math.PI/2
     for(let k=0;k<blocks;k++){
       if(i===44&&side===0&&k===Math.floor(blocks/2))continue
       const u=(k+.5)/blocks*(w-1)-w/2+.5
       const z=w/2-.5
       box(u*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-u*Math.sin(a),(w-1)/blocks-.013,.594,1,stone+((k*5+i*3+side)%7-4)*0x040403,a)
     }
     box(w*.5*Math.sin(a)-.5*Math.sin(a)+(.5*w-.5)*Math.cos(a),y,(w*.5-.5)*(Math.cos(a)-Math.sin(a)),.99,.594,.99,stone,a)
   }
   for(let j=0;j<4;j++){
     const a=j*Math.PI/2
     function face(x,z,b,h,d,c){box(x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a),b,h,d,c,a)}
     if(i===30)for(let k=-4;k<=4;k++){
       face(k,5.06,.91,4.3,.19,0x443932)
       face(k,5.38,.39,4.8,.64,0xc9b79f)
     }
     if(i===13){
       face(0,w/2+.14,2.7,4.4,.58,0x342a27)
       for(const k of [-1,1])face(k*1.5,w/2+.29,.36,4.65,.66,0xbdaa91)
       for(let k=-4;k<=4;k++)face(k*.28,w/2+.45,.054,4.24,.084,0x756652)
     }
     if(i===17)face(0,w/2+.32,4.2,.55,1.12,0xc2ae94)
     if(i===33)for(let k=-6;k<=6;k++)face(k*.85,w/2+.27,.43,.7,.78,0xbfa991)
     if(i===39)for(let k=-3;k<=3;k++)face(k*1.38,w/2,.71,1.02,.18,0x49372d)
     if([5,7,23,25,34,36,43].includes(i))face(0,w/2,w+.62,.34,.63,0xdbc5a6)
   }
 }
 return finish()
}
export function fort(){
 const {box,bar,finish}=kit()
 box(0,-.5,0,69,1,69,0x756848,.19)
 const points=Array.from({length:22},(_,i)=>{
   let a=i*Math.PI/11,r=i%2?34:49
   return [r*Math.sin(a),3,r*Math.cos(a)]
 })
 points.forEach((p,i)=>{
   const q=points[(i+1)%22]
   bar(p,q,6,0x90735c)
   const dx=q[0]-p[0],dz=q[2]-p[2],a=Math.atan2(-dz,dx)
   for(const side of [-1,1]){
     const at=(u,y,r)=>[p[0]+dx*u+Math.sin(a)*r*side,y,p[2]+dz*u+Math.cos(a)*r*side]
     for(let k=0;k<7;k++){
       const u=(k+.5)/7
       box(...at(u,3.58,3.03),.84,1.24,.14,0x352f2c,a)
       box(...at(u,4.28,3.1),1.21,.22,.28,0xb39a79,a)
       box(...at(u,2.86,3.1),1.18,.2,.28,0x75604d,a)
     }
     for(const y of [1,5.4,8.98])bar(at(0,y,3.08),at(1,y,3.08),.36,0xb9a286)
   }
   for(let j=0;j<8;j++){
     const u=(j+.5)/8
     box(1.08*(p[0]*(1-u)+q[0]*u),5,1.08*(p[2]*(1-u)+q[2]*u),.6,1.55,.6,0x3e3024)
   }
   bar([p[0],6,p[2]],[q[0],6,q[2]],6.1,0x66574b)
 })
 return finish()
}
export function yard(){
 const {box,finish}=kit()
 box(0,-.5,0,380,1,380,0x987f69)
 for(let j=0;j<4;j++)for(let k=-9;k<=9;k++){
   if(j===2)continue
   const a=j*Math.PI/2,x=k*12,z=-74-Math.abs(k%3)*2,h=10+Math.abs(k*13+j*7)%10
   function wall(u,y,v,w,l,d,c){box(u*Math.cos(a)+v*Math.sin(a),y,v*Math.cos(a)-u*Math.sin(a),w,l,d,c,a)}
   wall(x,h/2,z,11.9,h,10,[0xbda78e,0xbaa18a,0xa7947e,0xbaac95][Math.abs(k)%4])
   for(let level=1;level<h;level+=3.3)wall(x,level,z+5,12,.19,.66,0xccb699)
   wall(x,h,z,12,.38,11,0xd7c6ad)
   wall(x,h+1,z,11,2,9,0x514f4e)
   wall(x+3,h+2,z,1,3,1,0x795e4b)
   for(let i=-4;i<=4;i+=4){
     wall(x+i,h+1,z+4.5,1.49,1.89,.82,0xb19c80)
     wall(x+i,h+1,z+5,.94,1.35,.11,0x403d39)
     wall(x+i,h+2,z+4.5,1.83,.16,1.21,0x342d28)
   }
   for(let b=2;b<h-1;b+=3.3)for(let u=-4;u<=4;u+=2)wall(x+u,b,z+5,1,1.9,.15,0x4d4440)
 }
 return finish()
}
export function crates(){
 const {box,finish}=kit()
 for(let i=0;i<42;i++){
   const x=i%7*3.1-9,y=.73+Math.floor(i/21)*1.46,z=Math.floor(i/7)%3*2.2-2
   box(x,y,z,2.99,1.4,1.95,0xa06d42)
   for(const dx of [-1.3,0,1.3])box(x+dx,y,z,.11,1.47,2,0x523623)
 }
 return finish()
}
export function lowShore(){
 const {box,bar,finish}=kit()
 // A low, pre-skyscraper waterfront in the haze.
 for(let i=0;i<640;i++){
   let a=i*Math.PI/320,r=705+9*Math.sin(i*1.73),h=3+12*Math.sin(i*4.1)**6
   let x=r*Math.cos(a),z=r*Math.sin(a)
   box(x,h/2-3,z,9,h,24,0x332b25,a)
   if(i%7===0)box(x,h,z,1.1,h,1.1,0x625449)
   if(i%107===0){
     box(x,12,z,7,26,7,0x645a51)
     for(let j=0;j<15;j++)box(x,25+j,z,5-j*.32,1.5,5-j*.32,0x484443)
   }
 }
 // Warehouse piers and taller civic silhouettes clustered at the Battery.
 for(let j=-55;j<=55;j++){
   const a=j*.019+.52,r=637+21*Math.sin(j*.81)
   const facade=(x,y,z,w,h,d,c)=>box(x*Math.cos(a)-(r+z)*Math.sin(a),y,-x*Math.sin(a)-(r+z)*Math.cos(a),w,h,d,c,a)
   const h=(8+18*Math.sin(j*1.46)**4)*(.76+.28*Math.cos(j*.24))
   facade(0,h/2-2,0,10.7,h,17,0x785646)
   facade(0,h-2,0,11.5,.78,18,0x493e39)
   facade(0,0,-17,12,4,32,0x5f4940)
   if(j%3===0)facade(3,h,0,1.4,12,1.4,0x5f4034)
   if([4,15,49,-17].includes(j)){
     facade(0,13,13,7,34,8,0x56483d)
     for(let k=0;k<13;k++)facade(0,30+k*1.33,13,7-k*.5,1.46,7-k*.5,0x343339)
   }
 }
 return finish()
}

export function harbor(){
 const {box,bar,finish}=kit()
 // Leave open water between the landfalls. Separate low quays in
 // front, the warehouses and a softer ridge farther away. These are
 // compressed distances and anonymous profiles, not a surveyed panorama.
 for(let j=-96;j<=96;j++){
   const a=j*.021
   const town=Math.exp(-(((a-.49)/.51)**2))
   const r=660+54*Math.sin(6*a)+32*Math.cos(14*a)
   const facade=(x,y,z,w,h,d,c)=>box(x*Math.cos(a)-(r+z)*Math.sin(a),y,-x*Math.sin(a)-(r+z)*Math.cos(a),w,h,d,c,a)
   const ridge=11+16*Math.cos(6*a)**2+18*town
   facade(0,ridge/2-4,124,26,ridge,90,0x4b5148)
   facade(0,-1,26,19,4,74,0x625747)
   if(town<.02&&Math.sin(8*a)>.1)continue
   const h=4+(5+18*town)*(.37+.63*Math.cos(j*1.91)**4)
   facade(0,h/2-2,1,13,h,19,j%2?0x694335:0x845940)
   facade(0,h-2,1,13.6,.84,19.5,0x382f2d)
   if(j%4===0)facade(3,h+2,0,1.32,13,1.32,0x513126)
   if(j%3===0){
     const depth=20+29*Math.cos(j*7)**2
     facade(0,-1,-depth/2,11,3,depth,0x4b3728)
     facade(0,1.8,-depth/2,9,3.1,depth*.82,0x947049)
     if(j%2===0){
       const top=15+13*Math.sin(j*.37)**2
       facade(0,top/2,-depth, .54,top,.54,0x423326)
       for(let k=0;k<3;k++)facade(0,top-3-4*k,-depth,7+3*k,.38,.38,dark)
       const at=(x,y)=>[x*Math.cos(a)-(r-depth)*Math.sin(a),y,-x*Math.sin(a)-(r-depth)*Math.cos(a)]
       for(const sign of [-1,1])bar(at(0,top),at(sign*8,0),.18,dark)
     }
   }
   if([4,15,49,-17].includes(j)){
     facade(0,13,13,7,34,8,0x56483d)
     for(let k=0;k<13;k++)facade(0,30+k*1.33,13,7-k*.5,1.46,7-k*.5,0x343339)
   }
 }
 return finish()
}

// The distant figures use the same shared silhouettes as the collection.
// Shorten the brim into a peak, darken trousers and roll up sleeves.
export function trades(geometry){
 const {position:p,textile:dye,joint}=geometry.attributes
 const colors=[]
 for(let j=0;j<p.count;j++){
   const y=p.getY(j),x=p.getX(j),z=p.getZ(j)
   let scale=1-dye.getW(j)*(y<.95?.935:.45)
   if(y>=1.707-1e-5&&dye.getW(j)>.15){
     const peak=y<1.732
     p.setXYZ(j,x*(peak&&x>0?.92:.81),1.7+(y-1.707)*.84,z*(peak?.55:.92))
     scale=.09
   }
   if(joint.getX(j)===2&&y<1.18)colors.push(.5,.22,.11)
   else colors.push(dye.getX(j)*scale,dye.getY(j)*scale,dye.getZ(j)*scale)
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.computeVertexNormals()
 return geometry
}

export function visitors(clothes,fair=false){
 const count=fair?23:36,group=new T.Group()
 const models=[clothes.coat,clothes.longcoat,clothes.suit].map(geometry=>{
   const dye=geometry.attributes.textile
   const color=[]
   for(let i=0;i<dye.count;i++){
     const scale=1-.865*dye.getW(i)
     color.push(dye.getX(i)*scale,dye.getY(i)*scale,dye.getZ(i)*scale)
   }
   geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
   const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true}),Math.ceil(count/3))
   batch.count=0;batch.castShadow=true;group.add(batch)
   return batch
 })
 for(let i=0;i<count;i++){
   const batch=models[i%3]
   const o=new T.Object3D(),a=i*2.4,r=6.5+(i%7)*1.15
   o.position.set(r*Math.cos(a),0,r*Math.sin(a))
   o.rotation.y=Math.PI-a
   if(fair){
     // Small knots along the edging with a clear approach to the door.
     const yaw=[-.96,-.43,.23,1.35,1.95,2.59,3.6,4.48][Math.floor(i/3)]+.106*(i%3)
     const radius=7.63+1.31*Math.sin(i*7)**2+.37*Math.sin(i)
     o.position.set(.4+radius*Math.sin(yaw),0,radius*Math.cos(yaw)-.8)
     o.rotation.y=Math.PI+yaw+1.08*Math.sin(i*7)
     batch.setColorAt(batch.count,new T.Color([0xf1ddb9,0xa4bac4,0xedb490,0xffffff][i%4]))
   }
   o.scale.setScalar(fair&&i%7===1?.7:.91+.11*Math.sin(i*13)**2)
   o.updateMatrix();batch.setMatrixAt(batch.count++,o.matrix)
 }
 group.castShadow=true
 return group
}

export function workshop(){
 const {box,bar,finish}=kit()
 for(let i of [-1,1]){
   const x=i===1?15:-16.4
   if(i===1){
     // Lean-to along the service lane, with projecting eaves and stock.
     for(let j=0;j<8;j++){
       box(10.55+j*.63,4.51+j*.19,18,.68,.21,10.9,0x51453a).rotation.z=.29
       box(10.55+j*.63,4.64+j*.19,18,.05,.055,10.9,0x84664a).rotation.z=.29
     }
     for(const z of [13.3,17.96,22.6]){
       box(10.8,2.24,z,.19,4.48,.19,oak)
       box(14.8,2.93,z,.19,5.86,.19,dark)
       bar([10.8,4.34,z],[14.8,5.57,z],.18,dark)
       bar([10.8,3.08,z],[12.55,4.95,z],.14,oak)
     }
   }
   box(x,3,-4,10,6,33,0x846350)
   for(let k=-9;k<=9;k++){
     const h=2.65-Math.abs(k)*.268
     box(x+k*.54,6+h*.5,12.34,.56,h,.34,0x755345)
     box(x+k*.54,2.88,12.59,.08,5.78,.14,dark)
   }
   box(x,2.32,12.68,5.28,4.6,.13,0x322722)
   for(const dx of [-1,1]){
     box(x+dx*2.76,2.54,12.8,.18,5.08,.21,oak)
     box(x+dx*3.82,3.9,12.76,1.38,2.32,.06,0x423c39)
     box(x+dx*3.82,3.9,12.83,.077,2.32,.07,oak)
     box(x+dx*3.82,3.9,12.83,1.38,.08,.07,oak)
     bar([x+dx*5,5.89,12.91],[x,8.48,12.91],.24,dark)
   }
   box(x,4.72,12.77,6,.28,.27,oak)
   box(x,5.89,12.86,10,.34,.27,dark)
   box(x,6.95,12.89,2.78,1.1,.11,0x45403b)
   for(let j=-2;j<=2;j++)box(x+j*.52,6.95,12.99,.077,1.1,.1,oak)
   for(let j=-19;j<13;j+=2){
     box(x-i*5,3.8,j,.2,3,1.6,0x433e3d)
     box(x-i*5,3.8,j,.3,3,.08,0x937f65)
     box(x-i*5,4.3,j,.3,.12,1.6,0x937f65)
   }
   for(let j=0;j<20;j++){
     const h=6.2+Math.min(j,19-j)*.28
     box(x+(j-9.5)*.56,h,-4,.6,.4,34,0x4d4640)
   }
   for(let j=-21;j<=13;j+=3)for(let k of [-1,1])
     bar([x,9,j],[x+k*5.7,6.2,j],.13,0x352b21)
   for(let j=0;j<=34;j+=2)for(let k of [-1,1])
     bar([x,9.05,j-21],[x+k*5.7,6.22,j-21],.084,0x52463c)
   for(let j=0;j<15;j++)box(i*(11+j%3*.42),.14+.29*Math.floor(j/3),4,.39,.26,9+(j%2),0x96613e)
 }
 return finish()
}

// Two adjoining faces removed. Keep backing and granite facing
// separate so the shaft and the ends of the girders read in depth.
export function cutStone(){
 const {box,finish}=kit()
 for(let j=0;j<24;j++){
   const w=24-j*.31,h=foundation/24
   box(0,h*(j+.5),0,w,h,w,0x927e69)
 }
 const h=(plinth-foundation)/45
 for(let j=0;j<45;j++){
   const y=foundation+(j+.5)*h
   const outer=(j<6?15-j*.32:j<26?13-j*.1:j<34?10:j<37?12.8:j<43?10.5:12)*.5
   const core=outer-.67,thick=core-3.45
   box(-core+thick/2,y,0,thick,h,2*core,0x756959)
   box(thick/2,y,-core+thick/2,core+3.45,h,thick,0x756959)
   const count=Math.round(2*outer/1.42),w=2*outer/count
   for(let i=0;i<count;i++){
     const u=(i+.5)*w-outer,c=0xb29e87+(i*3+j)%4*0x060505
     box(u,y,-outer+.335,w-.017,h-.012,.67,c)
     box(-outer+.335,y,u+.335,.67,h-.012,w-.017,c)
   }
 }
 // Step the cut back below each bearing. The inner face continues
 // into the uncut return at -3.45, exposing the ties between levels.
 for(const y of levels)for(const side of [-1,1]){
   const course=(u,v,height,depth,length,thickness,color)=>{
     if(side===1)box(u,height,v,depth,thickness,length,color)
     else box(v,height,u,length,thickness,depth,color)
   }
   const depth=y===levels[0]?1.92:1.12
   for(let j=0;j<4;j++){
     const end=2.65-j*(j+1)*.35,length=end+3.45
     const top=y-.33-j*.47
     course(3.45+depth/2,end-length/2,top-.235,depth,length,.47,0x857460)
     // Shallow joints on the exposed edge of the section.
     course(3.45+depth/2,end+.004,top-.451,depth,.01,.036,0x554b42)
   }
 }
 return finish()
}

export const levels=[29,84].map(ft=>foundation+ft*.3048)
export function anchors(){
 const {box,finish}=kit()
 const [low,high]=levels
 for(const x of [-2.05,2.05])for(const z of [-2.05,2.05]){
   box(x,(low+high)/2,z,.24,high-low,.24,iron)
   box(x,(high+plinth)/2,z,.38,plinth-high,.38,iron)
   box(x,plinth-.1,z,1.06,.2,1.06,0x48342a)
   for(const dx of [-.354,.354])for(const dz of [-.354,.354])
     box(x+dx,plinth-.06,z+dz,.115,.32,.115,0xa0764e)
   for(const y of levels){
     box(x,y,z,.79,.87,.79,0x402e26)
     for(const dy of [-.46,.46]){
       box(x,y+dy,z,.86,.084,.86,0x805337)
       for(const dx of [-.31,.31])for(const dz of [-.31,.31])
         box(x+dx,y+dy,z+dz,.072,.18,.072,0x453727)
     }
   }
 }
 for(const y of levels)for(const sign of [-1,1]){
   for(const offset of [-.29,0,.29]){
     const w=offset?.49:.14,h=offset?.08:.58,c=offset?0x865338:0x442c21
     box(sign*2.05,y+offset,0,w,h,8.6,c)
     box(0,y+offset,sign*2.05,8.6,h,w,c)
   }
   for(let j=-4;j<=4;j++){
     box(sign*2.05,y,j*.87,.4,.56,.06,0x72412a)
     box(j*.87,y,sign*2.05,.06,.56,.4,0x72412a)
   }
 }
 return finish()
}

export function pier(){
 const {bar,box,finish}=kit()
 for(let i=0;i<120;i++){
   const z=49+i*.43
   box(0,.36,z,6,.24,.418,0x98704d+(i%5)*0x030303)
   if(i%8===0)for(const k of [-1,1]){
     box(2.75*k,-1,z,.27,4.6,.28,dark)
     bar([2.75*k,-2.3,z],[2.75*k,.18,z+3.44],.18,oak)
   }
 }
 for(let i=0;i<28;i++){
   const x=i%2?12:-14,z=46+Math.floor(i/2)*.78
   box(x,.73,z,6,1.35,.76,0x825838)
   box(x,1.4,z,6.1,.22,.76,0xcca874)
 }
 for(let i=0;i<36;i++){
   const a=i*Math.PI/18
   box(56*Math.sin(a),.3,52*Math.cos(a),10,.36,.67,0x947c60,a)
 }
 return finish()
}

export function exhibition(){
 const {box,bar,finish}=kit()
 for(let k=-1;k<=1;k+=2){
   for(let j=0;j<7;j++){
     const x=k*(13+j*2.6)
     box(x,.19,-9,2.59,.36,.73,0xa79884)
     box(x,.94,-9,.064,1.56,.064,0x392e26)
     box(x,1.64,-9,2.6,.085,.09,0x392e26)
   }
   const x=k*12
   box(x,3,-6,.12,6,.12,0x4d3627)
   for(let s=0;s<3;s++)box(x+.34+s*.67,5.21,-6,.68,1.39,.045,[0x284066,0xf0e0bc,0xac3925][s])
   for(let i=0;i<7;i++){
     box(x,2.08+i*.234,-13,6-i*.84,.25,6-i*.84,0x463c35)
   }
   for(const s of [-1,1])for(const t of [-1,1])box(x+s*2.46,1,-13+t*2.46,.135,2,.135,oak)
 }
 // Stepped base with a projecting entrance and a recessed panel on each face.
 for(const [y,h,w,d,c] of [
   [.16,.32,10.6,9.6,0xb8a18a],[.47,.3,10,9,0xd5c3a2],
   [1.48,1.72,9,8,0xc2ac8d],[2.4,.14,9.4,8.4,0x8e795e],
   [2.55,.18,9.8,8.8,0xe4d1ad],[2.73,.18,9.5,8.5,0xc5ad8e]
 ])box(.4,y,-.8,w,h,d,c)
 for(const side of [-1,1]){
   for(let j=-2;j<=2;j++){
     box(.4+4.52*side,1.43,j*1.49-.8,.07,1.31,1.22,0xa58e73)
     box(.4+j*1.65,1.43,side*4.02-.8,1.41,1.31,.07,0xa58e73)
   }
   box(.4+side*1.19,1.18,4.11,.36,2.36,1.97,0xcfbda1)
 }
 box(.4,1.12,3.31,2.08,2.24,.1,0x493728)
 box(.4,2.45,4.13,3.14,.24,2.31,0xe1ceaa)
 for(let j=0;j<29;j++){
   const a=.17+j*.15,r=7.3
   const point=t=>[.4+r*Math.sin(t),.59,r*Math.cos(t)-.8]
   const [x,,z]=point(a)
   box(x,.31,z,.055,.62,.055,dark)
   bar(point(a),point(a+.15),.035,dark)
   box(x,.076,z,1.11,.15,.3,0xb09a78,a+.075)
 }
 // Slatted bench on the right of the approach, facing the exhibit.
 const a=.46
 function slat(u,y,v,w,h,d,c){
   return box(10.9+u*Math.cos(a)+v*Math.sin(a),y,6.6-u*Math.sin(a)+v*Math.cos(a),w,h,d,c,a)
 }
 for(let i=0;i<6;i++){
   slat(0,.48,i*.093,3.12,.05,.078,oak)
   slat(0,.56+i*.085,.52+i*.018,3.12,.07,.048,0x875029)
 }
 for(const x of [-1.26,1.26]){
   for(const z of [.06,.47])slat(x,.22,z,.08,.44,.08,dark)
   slat(x,.44,.26,.09,.065,.6,dark)
   slat(x,.74,.61,.072,.6,.05,dark).rotation.x=.19
 }
 return finish()
}

export function traveler(){
 const {bar,finish}=kit()
 const a=[-3,27,1],b=[-6,45,1]
 for(const dx of [-.42,.42])bar([a[0]+dx,27,1],[b[0]+dx,45,1],.11,iron)
 for(let j=0;j<24;j++){
   const point=k=>[-3-k/8+(k%2?.42:-.42),27+k*.75,1]
   bar(point(j),point(j+1),.076,dark)
 }
 bar([-.45,26,1],b,.044,dark)
 return finish()
}

export function capstan(){
 const {box,bar,finish}=kit()
 for(const k of [-1,1]){
   bar([3+k*2,0,-3],[3,7,-3],.22,oak)
   bar([3,7,-3],[3+k*6,0,-6],.04,dark)
 }
 bar([3,0,-3],[.6875,6,5.5],.26,oak)
 bar([3,7,-3],[.6875,6,5.5],.05,iron)
 for(const s of [-1,1]){
   bar([3,7,-3],[.6875+s*.16,6,5.5],.043,iron)
   box(.6875+s*.115,6,5.5,.078,.42,.34,dark)
   for(let j=0;j<5;j++)box(3+j*.068*s,.62,-1.87,.061,.56,.55,iron)
   box(3+s*.5,.52,-1.87,.14,1,.14,oak)
 }
 bar([3,.89,-1.9],[3,7,-3],.054,dark)
 for(let j=0;j<14;j++)box(0,-.075,-4.5+j*.65,9,.15,.635,0x805331)
 return finish()
}
