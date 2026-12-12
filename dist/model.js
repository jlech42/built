// Coordinates in metres from the San Francisco tower. Dates in months from January 1933.
import * as T from './three.js'
export const clamp=x=>Math.max(0,Math.min(1,x))
export const mix=(a,b,x)=>a+(b-a)*x
export const progress=(t,a,b)=>clamp((t-a)/(b-a))
export const ease=x=>x*x*(3-2*x)
const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),one=V(1,1,1)
const red=0xd84420,light=0xf35c29,iron=0x9c301a,rust=0x652e21,black=0x302c2b,stone=0xc1a98d,wood=0x936642,cream=0xffe1ac
export function build(){
const parts=[], movers=[]
let start=-1,end=100,motion=null,round=false
function phase(a=-1,b=100,f=null){start=a;end=b;motion=f;if(f)movers.push(f)}
function add(c,p,s,q){
 const matrix=new T.Matrix4().compose(p,q||new T.Quaternion(),s)
 parts.push({c,m:matrix.elements,start,end,motion,round})
}
function box(c,x,y,z,w,h,d,ry=0){add(c,V(x,y,z),V(w,h,d),ry?new T.Quaternion().setFromAxisAngle(up,ry):null)}
function pipe(c,x,y,z,w,h,d=w){round=true;box(c,x,y,z,w,h,d);round=false}
function bar(c,x,y,z,X,Y,Z,w,d=w){
 let v=V(X-x,Y-y,Z-z),length=v.length()
 add(c,V((x+X)/2,(y+Y)/2,(z+Z)/2),V(w,length+.025,d),new T.Quaternion().setFromUnitVectors(up,v.normalize()))
}
const sides=[-1,1]
function crane(x,y,z,s,dir=1){
 const line=(x1,y1,z1,x2,y2,z2,w=.23,c=black)=>bar(c,x+dir*x1*s,y+y1*s,z+z1*s,x+dir*x2*s,y+y2*s,z+z2*s,w*s)
 box(iron,x,y+.6*s,z,10*s,1.2*s,7*s)
 box(wood,x-dir*2*s,y+2.4*s,z,4*s,3*s,5*s)
 box(black,x-dir*2*s,y+4*s,z,4.6*s,.3*s,5.6*s)
 for(const j of sides){
 line(-4,1,j*3,0,11,0,.36);line(3,1,j*3,0,11,0,.36)
 line(0,11,0,18,24,0,.16);line(0,11,0,16,24,0,.16)
 line(1,1,j,17,24,j*.45,.43,iron);line(3,1,j,19,24,j*.45,.43,iron)
 for(let k=0;k<12;k++){let a=k/12,b=(k+1)/12;line(1+16*a,1+23*a,j*(1-.55*a),3+16*b,1+23*b,j*(1-.55*b),.26,iron);line(3+16*a,1+23*a,j*(1-.55*a),1+16*b,1+23*b,j*(1-.55*b),.18,black)}
 }
 line(17,24,0,19,24,0,.55);line(18,24,0,18,-5,0,.15)
 box(black,x+dir*18*s,y-5*s,z,s,2*s,s)
}
// Timber access trestle, with a lost outer section in each of the three setbacks.
for(let i=0;i<44;i++){
 let x=346-i*7.62,a=2+i*.115
 let intervals=i<12?[[a,30]]:i<31?[[a,11.39],[12.3+(i-12)*.065,30]]:[[a,7.42],[8.2+(i-31)*.09,9.96],[10.25+(i-31)*.078,11.39],[13.55+(i-31)*.052,30]]
 for(let [lo,hi] of intervals){
 phase(lo,hi);box(wood,x,9,0,7.7,1,10)
 for(let j of sides){
 box(black,x,4,j*4,.68,9,.68);box(black,x,8,j*4,7.75,.97,.7)
 bar(wood,x,1,j*4,x-7.62,8,j*4,.54);bar(wood,x,8,j*4,x-7.62,1,j*4,.54)
 box(wood,x,10.5,j*4.8,7.72,.24,.24);box(wood,x,10,j*4.8,.24,1.25,.24)
 }
 }
}
phase(2.4,7.42,t=>[352-Math.min(43,(t-2)/.115)*7.62,0,0]);crane(0,9.5,0,.85,-1)
for(let i=0;i<44;i++){
 let a=i*Math.PI/22,b=a+Math.PI/22,t=i<10?8+i*.19:14.23+(i-10)*.221
 const section=()=>{bar(i%2?0xa58c77:stone,27*Math.cos(a),1.45,46*Math.sin(a),27*Math.cos(b),1.45,46*Math.sin(b),3,3)
 bar(black,27*Math.cos(a),.4,46*Math.sin(a),27*Math.cos(b),.4,46*Math.sin(b),3.3,1)}
 if(i>=4&&i<10){phase(t,9.96);section();t=14.22+(i-4)*.2}
 phase(t);section()
}
for(const north of [true,false]){
 const x=north?-1280:0,a=north?10.2:24.22,b=north?17.87:29.74
 const base=north?1.5:22.84,site=north?-1623:343
 if(north){phase(.6);box(0x79685d,x,1,0,39,3,72)}
 for(let i=0;i<12;i++){
 phase(base+(north?4.4:1.29)*i/12)
 box(i%2?stone:0xbfa389,x,1+i*1.05,0,25-i*.35,1.1,61-i*.3)
 for(let j of sides)pipe(stone,x,1+i*1.05,j*(30-i*.15),25-i*.35,1.1,18-i*.24)
 }
 phase(a-.1);box(0x91725a,x,13,0,23,1,58)
 for(let j of sides){box(stone,x,14,19*j,21,2,16);box(iron,x,15,19*j,18,.85,12)}
 // Reclining anchorage blocks, mostly beyond the frame
 for(let i=0;i<14;i++){
 phase(1+i*1.99)
 const xx=site+(north?-1:1)*i
 box(i%2?0x9b8975:0xa08e79,xx,2+i*4.9,0,62-i,5,54)
 for(const side of sides){
 box(stone,xx,2+i*4.9,side*22,70-i,5,5)
 box(0x766052,xx-5,2+i*4.9,side*14,60,5,8)
 }
 }
 phase(29);box(stone,site,69,0,55,4,55)
 for(let j of sides)box(stone,site,74,j*18,38,7,12)

 const time=h=>mix(a,b,(h-15)/212)
 for(let j of sides){
 for(let n=0;n<40;n++){
 let lo=15+n*5.3,y=lo+2.65,r=Math.floor(n/8),w=16-1.48*r,d=10-.68*r,z=(19-r*.86)*j
 let t=time(lo)+.015*(j+1)
 phase(t);box(n%3?red:0xce421f,x,y,z,w,5.32,d)
 for(let k of sides){
 box(iron,x,y+2.55,z,w+.2,.13,d+.23)
 box(light,x+k*(w/2-.19),y,z,.59,5.31,d+.36)
 for(let l of sides){
 box(iron,x+w*.29*l,y,z+k*d*.5,.55,5.32,.28)
 box(light,x+k*w*.5,y,z+d*.34*l,.27,5.31,.47)
 }
 if(n%4===0)box(iron,x,y-2.45,z,w+.48,.34,d+.5)
 }
 }
 phase(b-.04);box(iron,x,227,(19-4*.86)*j,11,.8,8.3);box(light,x,228,15.56*j,8,2,5.8)
 phase(a,b+(north?4:1),t=>[0,15.5+Math.min(40,Math.floor(40*progress(t,a,b))+1)*5.3,0])
 crane(x,0,19*j,1.03,1)
 for(let k of sides){
 box(wood,x,1.2,19*j+6*k,19,.16,.16)
 for(let n=-4;n<=4;n++)box(black,x+n*2,.5,19*j+6*k,.1,1.4,.1)
 }
 for(let k=0;k<7;k++)worker(x-7+k*2.2,0,19*j+4.7,k)
 box(black,x,-.3,19*j,19,.65,12.5)
 }
 for(let [y,h,w] of [[25,6,13],[69,8,13],[123,8,11],[166,8,9],[199,7,8],[222,7,7]]){
 phase(time(y+1))
 box(iron,x,y,0,w,h,31)
 for(let j of sides){
 box(red,x,y+j*(h/2-.3),0,w+.6,.64,33)
 for(let z=-12;z<=12;z+=2)box(red,x+j*w/2,y,z,.7,h,.6)
 bar(red,x,y-h/2,j*9,x,y-h/2-5,j*14,w*.9,2.2)
 }
 }
 phase(time(65));for(let j of sides)bar(red,x,27,15*j,x,67,-15*j,8,4)
}
function worker(x,y,z,i){
 const coat=[0x574032,0x373737,0x334651,0x756754,0xb18054,0xc4b59e,0x202e37,0xa28863][i%8]
 const skin=[0xcc8c62,0xd39f7e,0x936049][i%3]
 const hat=[0xc6ad85,0x42322c,0x262425,0x685444][i%4]
 const h=1-.05*(i%3)
 for(let j of sides){
 bar(black,x, y+.82*h, z+.1*j, x+.14*j, y, z+.13*j,.15)
 bar(coat,x,y+1.38*h,z+.2*j,x-.1*j,y+.86*h,z+.26*j,.12)
 }
 box(coat,x,y+1.07*h,z,.31,.76*h,.43)
 box(skin,x,y+1.6*h,z,.25,.32*h,.24)
 box(hat,x,y+1.74*h,z,.43,.07,.38)
 box(hat,x,y+1.82*h,z,.28,.13,.28)
}
// Two sets of cables and temporary working platforms
const cable=x=>x>0||x< -1280?227-0.56*(Math.abs(x+640)-640)+.00027*(Math.abs(x+640)-640)**2:82+145*((x+640)/640)**2
const road=x=>75-7*((x+640)/983)**2
for(let j of sides){
 let z=j*13.7
 for(let i=0;i<164;i++){
 let x=-1623+i*1966/164,X=x+1966/164,y=cable(x),Y=cable(X)
 phase(31.04+i*.001,41.55)
 bar(black,x,y,z,X,Y,z,.48)
 phase(31.23+Math.min(i,163-i)*.019,41.6)
 bar(wood,x,y-3,z,X,Y-3,z,.52,3.4)
 for(let k of sides){
 bar(black,x,y-1.35,z+k*1.7,X,Y-1.35,z+k*1.7,.25)
 bar(black,x,y-3,z+k*1.7,x,y,z,.19)
 }
 for(let q=0;q<3;q++){
 phase(33+q*2.55+i*.003,q===2?100:33+(q+1)*2.55+i*.003)
 bar(q===2?red:0x926a56,x,y,z,X,Y,z,.68+q*.38)
 }
 }
 for(let w=0;w<2;w++){
 phase(33,40.7,t=>{
 let xx=-640+952*Math.sin((t-33)*Math.PI*2+w*Math.PI)
 return [xx,cable(xx),z]
 })
 pipe(black,0,1,0,3.7,.8)
 box(iron,0,1.5,0,4,.7,2)
 box(cream,0,2.2,0,1.2,.9,1.6)
 }
 for(let n=-64;n<=64;n++){
 if(Math.abs(Math.abs(n)-42)<1)continue
 let x=n*1280/84-640,y=cable(x),Y=road(x),when=40.7+Math.abs(Math.abs(n)-42)*.07
 phase(when);box(iron,x,y,z,1.1,1.9,1.8)
 for(let k of sides)bar(k===1?red:iron,x+k*.28,y,z,x+k*.28,Y,z,.29)
 }
}
for(let i=-64;i<64;i++){
 let x=i*1280/84-640,X=x+1280/84,y=road(x),Y=road(X),mid=(x+X)/2,h=(y+Y)/2
 const start=41.55+Math.abs(Math.abs(i+.5)-42)*.122
 phase(start)
 for(let j of sides){
 let z=13.45*j
 for(let k of [0,7.25])bar(red,x,y-k,z,X,Y-k,z,.77,.8)
 box(iron,x,y-3.6,z,.55,7.3,.65)
 bar(red,x,y-7.2,z,mid,h,z,.63);bar(red,mid,h,z,X,Y-7.2,z,.63)
 bar(iron,x,y-7.2,z,X,Y-7.2,-z,.36)
 }
 box(iron,x,y-.72,0,1,1.5,27.4)
 for(let k=-12;k<=12;k+=3)bar(iron,x,y-.22,k,X,Y-.22,k,.22,.54)
 phase(Math.max(start,43.97),49.52);box(0x49392f,mid,h-10,0,15.4,.1,33)
 for(let j of sides)bar(black,x,y,13*j,x,y-10,16*j,.18)
 phase(48.58+(i+64)*.02335)
 box(0x8c8076,mid,h+.16,0,15.32,.56,27)
 for(let j of sides){
 box(stone,mid,h+.45,11.38*j,15.32,.42,3.74)
 for(let k of [9.8,13])bar(red,x,y+1.74,k*j,X,Y+1.74,k*j,.2)
 for(let l=0;l<8;l++)box(red,x+l*1.904,h+1.11,13*j,.13,1.3,.19)
 if(i%4===0){box(iron,x,y+4,10*j,.29,8,.33);bar(red,x,y+7,10*j,x,y+9,8*j,.26);box(cream,x,y+9,8*j,.6,.3,1.5)}
 }
}
for(let x of [0,-1280])for(let j of sides){
 const inner=(x===0)===(j===-1)
 phase(41.55,inner?46.62:44.21,t=>{let m=x+j*(t-41.55)*125;return [m,road(m),0]});crane(0,0,7,.8,j)
 for(let n=0;n<16;n++)worker(j*(n-16)*1.6,.15,12.5-n%3,n)
}
// Barges, tugs and a passenger steamer
function vessel(s,barge=false){
 const B=(c,x,y,z,w,h,d)=>box(c,x*s,y*s,z*s,w*s,h*s,d*s)
 B(black,0,1,0,39,2.5,12);B(wood,0,2.4,0,39,.45,12)
 if(barge){crane(5*s,2.7*s,0,.9*s,-1);for(let i=0;i<5;i++)B(iron,-8,3,i*2-4,16,1,1.6);return}
 pipe(black,19*s,s,0,10*s,2.5*s,12*s)
 B(cream,0,4,0,30,3,10);B(rust,0,5.55,0,31,.45,11)
 B(cream,5,7,0,12,2.7,8);B(black,5,8.5,0,13,.42,9)
 for(let k=-6;k<=6;k++)B(black,k*2,4.5,0,1.4,1.28,10.2)
 pipe(black,-5*s,9*s,0,3*s,8*s);pipe(red,-5*s,11*s,0,3.1*s,1.8*s)
 B(black,14,10,0,.26,15,.26)
 for(let j of sides)for(let i=0;i<34;i++){
 let u=i/34
 bar(i%3?0xc2c6b9:0x8bacae,(-19-u*70)*s,.18,j*(5+u*12)*s,(-21-u*70)*s,.15,j*(5.9+u*12)*s,.1,(.6+Math.sin(i)*.34)*s)
 }
}
phase(1,29.74,t=>[-72+Math.cos(t)*8,0,62]);vessel(1.15,true)
phase(.35,18.1);vesselAtNorth()
function vesselAtNorth(){phase(.35,18.1,()=>[-1215,0,40]);vessel(1.3,true)}
phase(41.55,46.6,t=>[-(t-41.55)*125,0,40]);vessel(1,true)
phase(-1,100,t=>[-950+(t*72)%1370,0,180]);vessel(.66)
phase(-1,100,t=>[-1480+(t*48+740)%1720,0,-92]);vessel(1.44)
phase(-1,100,t=>[-1500+(t*64+1280)%1880,0,95]);vessel(.54)
// Opening crowds and automobiles
let seed=813;function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
const paint=[black,cream,0x44514d,0x734637,0x23303f]
phase(52.84,52.87)
for(let i=0;i<3200;i++){
 let x=random()*1930-1610,z=random()*24-12
 if(x>-300&&x<330)worker(x,road(x)+.45,z,i)
 else {box(paint[i%5],x,road(x)+1.19,z,.38,1.47,.43);box(black,x,road(x)+2.05,z,.26,.28,.28)}
}
for(let j of sides){
 phase(52.87,100,t=>[(t-52.87)*1660*j,0,0])
 for(let i=0;i<170;i++){
 let x=random()*1840-1540,z=(1.6+i%3*3)*j,y=road(x)
 box(paint[i%5],x,y+1.27,z,4.72,.82,1.8);box(0x292f32,x-j*.44,y+1.88,z,2.97,.67,1.68)
 box(paint[i%5],x-j*.44,y+2.27,z,3.1,.2,1.77)
 for(let a of sides)for(let b of sides)box(0x1a1819,x+a*1.58,y+.9,z+b*.89,.82,.86,.36)
 }
}
return {parts,movers}
}
