import * as T from '../../../engine/renderer/three.js'

export const foundation=19.81,plinth=46.94
// Batch timber, iron and masonry into one draw call per assembly.
function kit(){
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
export function pylon(){
 const {box,bar,finish}=kit()
 const corner=(i,y)=>[Math.sign(Math.cos(i*Math.PI/2+.75))*(2.05-y*.037),y,Math.sign(Math.sin(i*Math.PI/2+.75))*(2.05-y*.037)-.04*y]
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
     if(y<24){
       let prev
       for(let k=0;k<=6;k++){
         const angle=(i+k/6)*Math.PI/2+.78,r=4.35-y*.053
         const pt=[r*Math.cos(angle),y,r*Math.sin(angle)-.04*y]
         if(y<21)bar(pt,[pt[0]*.96,y+3,pt[2]*.96-.12],.052,iron)
         if(prev)bar(prev,pt,.065,iron)
         else bar(a,pt,.1,iron)
         prev=pt
       }
     }
   }
   for(let k=0;k<16;k++){
     let a=(16*n+k)*.38
     box(.67*Math.cos(a),y+k*3/16,-.04*y+.67*Math.sin(a),1.34,.07,.31,dark,-a)
   }
 }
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
export function scaffold(){
 const {bar,box,finish}=kit()
 for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   const pos=(x,y,z)=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)]
   for(let k=0;k<6;k++){
     const x=k*3-9
     bar(pos(x,0,9),pos(x,36,9),.19,oak)
     for(let h=0;h<36;h+=3){
       bar(pos(x,h,9),pos(x+3,h,9),.15,dark)
       if(k%2===0)bar(pos(x,h,9),pos(x+6,h+3,9),.105,oak)
       if(h%6===0)box(...pos(x+1.5,h,8.3),3,.14,1.45,0xad7440,a)
     }
   }
 }
 for(let y=36;y<45;y+=3)for(let x=-9;x<0;x+=3)for(let z=-3;z<=6;z+=3){
   bar([x,y,z],[x,y+3,z],.16,oak)
   bar([x,y,z],[x+3,y,z],.12,oak)
   if(z<6)bar([x,y,z],[x,y,z+3],.12,oak)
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
export function ship(){
 const {box,bar,finish}=kit()
 for(let i=-24;i<=24;i++){
   let width=10*Math.sqrt(1-(i/25)**2)
   box(i,1,0,1.02,4,width,0x292929);box(i,2.7,0,1.02,.16,width+.04,0xe2cfb7)
   box(i,3,0,1,.2,width,oak)
 }
 for(const x of [-16,0,15]){
   box(x,12,0,.29,20,.29,oak)
   for(let y=10;y<=20;y+=3)box(x,y,0,14-y/3,.14,.14,dark)
   for(let k of [-1,1]){
     bar([x,21,0],[x+8*k,3,0],.05,dark)
     for(let i=-2;i<=2;i++)bar([x,19,0],[x+i,3,3*k],.036,dark)
   }
 }
 box(6,6,0,2,7,2,dark);box(6,8,0,2.1,.63,2.1,0xc79c67)
 for(const side of [-1,1]){
   for(let j=-23;j<24;j++){
     const point=i=>[i,3.87,side*5*Math.sqrt(1-(i/25)**2)]
     bar(point(j),point(j+1),.058,dark)
     bar([j,3,point(j)[2]],point(j),.057,iron)
     box(j,1.72,side*5.05*Math.sqrt(1-(j/25)**2),.35,.34,.1,0x121211)
   }
   for(let i=-8;i<9;i++)box(i,4.28,side*3.04,.55,.68,.08,dark)
 }
 box(0,5,0,19,.2,6.6,oak)
 box(0,4,0,18,2,6,0xebe0cc);bar([-22,3,0],[-31,7,0],.25,oak)
 return finish()
}
export function harbor(){
 const {box,bar,finish}=kit()
 // A low, pre-skyscraper waterfront in the haze.
 for(let i=0;i<640;i++){
   let a=i*Math.PI/320,r=705+9*Math.sin(i*1.73),h=3+12*Math.sin(i*4.1)**6
   let x=r*Math.cos(a),z=r*Math.sin(a)
   box(x,h/2-3,z,9,h,24,0x332b25,a)
   if(i%7===0)box(x,h,z,1.1,h,1.1,0x625449)
   if(i%37===0){
     box(x,12,z,7,26,7,0x645a51)
     for(let j=0;j<15;j++)box(x,25+j,z,5-j*.32,1.5,5-j*.32,0x484443)
   }
 }
 for(let k=0;k<34;k++){
   let a=k*2.4,r=124+(k*17)%120
   const x=r*Math.cos(a),z=r*Math.sin(a)
   box(x,-2,z,12,1.5,3,0x352720)
   box(x,-1,z,7,.6,2,0xf1d1b4)
   box(x,4,z,.17,13,.17,0x3b2f22)
   bar([x,10,z],[x-5,-1,z],.08,dark)
   for(let j=0;j<16;j++){
     const w=(j+1)*.29
     box(x+w*.5,9-j*.6,z,w,.62,.09,0xf1ddbd)
   }
 }
 return finish()
}

export function visitors(geometry){
 const dye=geometry.attributes.textile
 const color=[]
 for(let i=0;i<dye.count;i++){
   const scale=1-.91*dye.getW(i)
   color.push(dye.getX(i)*scale,dye.getY(i)*scale,dye.getZ(i)*scale)
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(color,3))
 const group=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({vertexColors:true}),36)
 for(let i=0;i<36;i++){
   const o=new T.Object3D(),a=i*2.4,r=6.5+(i%7)*1.15
   o.position.set(r*Math.cos(a),0,r*Math.sin(a))
   o.rotation.y=Math.PI-a
   o.scale.setScalar(.91+.11*Math.sin(i*13)**2)
   o.updateMatrix();group.setMatrixAt(i,o.matrix)
 }
 group.castShadow=true
 return group
}

export function workshop(){
 const {box,bar,finish}=kit()
 for(let i of [-1,1]){
   const x=i*15
   box(x,3,-4,10,6,33,0x846350)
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

// Two levels of anchorage described in the NPS historical handbook.
export function anchors(){
 const {box,finish}=kit()
 for(const y of [29,84].map(ft=>foundation+ft*.3048)){
   for(const sign of [-1,1]){
     for(const offset of [-.26,0,.26]){
       const w=offset?.48:.15,h=offset?.09:.52
       box(sign*2.05,y+offset,0,w,h,8.6,iron)
       box(0,y+offset,sign*2.05,8.6,h,w,iron)
     }
     for(const k of [-1,1]){
       box(sign*2.05,y,k*2.05,.72,.76,.72,0x312726)
       box(sign*2.05,foundation+18,k*2.05,.29,18.3,.29,iron)
     }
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
 for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   box(4.92*Math.sin(a),1.2,4.92*Math.cos(a),.22,2.2,.23,0xdab995)
 }
 for(let j=0;j<2;j++){
   if(j===0)for(let n=0;n<56;n++){
     const a=n*.075-1.9
     box(Math.sin(a)*10,.45,Math.cos(a)*10,.065,.9,.07,0x493727)
     bar([Math.sin(a)*10,.8,Math.cos(a)*10],[Math.sin(a+.075)*10,.8,Math.cos(a+.075)*10],.048,dark)
   }
   const x=j?6:-7
   for(let i=0;i<5;i++)box(x,.4,14+i*.105,2.7,.065,.087,oak)
   for(const k of [-1,1])box(x+k,.22,14.25,.13,.44,.36,dark)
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
 bar([3,0,-3],[0,6,5.4],.26,oak)
 bar([3,7,-3],[0,6,5.4],.05,iron)
 for(let j=0;j<14;j++)box(0,-.075,-4.5+j*.65,9,.15,.635,0x805331)
 return finish()
}
