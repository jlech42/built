// A complete figure is one indexed mesh. The folds, leather, skin and
// clothes share the same draw and the same pose in the shadow pass.
import * as T from '../../../engine/renderer/three.js'
const pi=Math.PI
export function tailor(){
 const positions=[],colors=[],joints=[],indices=[]
 const rgb=new T.Color()
 let part=0,side=0
 function joint(a,b=0){part=a;side=b}
 function add(x,y,z,tint,shade){
   positions.push(x,y,z)
   colors.push(rgb.r*shade,rgb.g*shade,rgb.b*shade,tint)
   joints.push(part,side)
 }
 function skin(rows,count,color,dye,point){
   rgb.set(color)
   const start=positions.length/3
   for(let i=0;i<rows.length;i++){
     for(let j=0;j<count;j++){
       const p=start+(i-1)*count+j,q=start+(i-1)*count+(j+1)%count
       point(rows[i],i,j*2*pi/count,dye)
       if(i)indices.push(p,p+count,q+count,p,q+count,q)
     }
   }
   const end=start+(rows.length-1)*count
   for(let j=1;j<count-1;j++)indices.push(start,start+j,start+j+1,end,end+j+1,end+j)
 }
 // Each row is [height, depth radius, width radius, forward, sideways, shade].
 function cut(rows,color,dye=0,n=8,fold=0){
   skin(rows,n,color,dye,([h,w,d,x=0,z=0,shade=1],i,a)=>{
     const wave=fold*Math.sin(a*4+h*21+z*8)*Math.sin(a*2-h*16)
     const r=1+.051*wave
     add(x+w*r*Math.cos(a),h+.008*wave,z+d*r*Math.sin(a),dye,shade*(1+.16*wave))
   })
 }
 // Parallel transport keeps a curved tube continuous around elbows and cuffs.
 function seam(rows,color,radius,n=6,dye=0){
   const forward=new T.Vector3(),across=new T.Vector3(1,0,0),other=new T.Vector3()
   const points=rows.map(([x,y,z])=>new T.Vector3(x,y,z))
   skin(rows,n,color,dye,([x,y,z,w=radius,d=w,shade=1],i,a)=>{
     if(!a){
       forward.subVectors(points[Math.min(i+1,points.length-1)],points[Math.max(i-1,0)]).normalize()
       if(Math.abs(across.dot(forward))>.996)across.set(0,1,0)
       across.addScaledVector(forward,-across.dot(forward)).normalize()
       other.crossVectors(across,forward)
     }
     const u=w*Math.cos(a),v=d*Math.sin(a)
     add(x+u*across.x+v*other.x,y+u*across.y+v*other.y,z+u*across.z+v*other.z,dye,shade)
   })
 }
 function oval(x,h,z,w,d,r,color,dye=0,n=6){
   cut([[h-d,w*.16,r*.16,x,z,.63],[h-d*.37,w*.96,r*.94,x,z],[h+d*.39,w*.93,r*.94,x,z],[h+d,w*.18,r*.17,x,z]],color,dye,n)
 }
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('textile',new T.Float32BufferAttribute(colors,4))
   g.setAttribute('joint',new T.Float32BufferAttribute(joints,2))
   g.setIndex(indices)
   g.computeVertexNormals()
   return g
 }
 return {joint,cut,seam,oval,finish}
}

const skin=0xdda482,shadow=0x8e5647,dark=0x462c24
// Local +X is the direction of travel. Hat brims keep a shadow over the eyes.
// Negative dye weights pick a complexion and hat color per wearer.
export function likeness({cut,oval,seam},hat,detail=true,close=false,child=false){
 const woman=['cloche','felt','waves'].includes(hat)
 const hatColor=hat==='hard'?0xd5b588:0xd4bc99
 const hair=woman?0x55362a:0x362720
 const n=close||child?20:detail?12:8
 cut(child?[[1.441,.054,.052,.022],[1.526,.048,.047,.024],[1.578,.053,.058,.025]]:
   [[1.442,.072,.069,.021],[1.516,.061,.058,.036],[1.598,.068,.063,.043]],skin,-1,child?14:8)
 const jaw=child?[[1.525,.026,.026,.077,0,.63],[1.534,.049,.044,.067,0,.86],[1.549,.067,.061,.055],[1.569,.083,.069,.045],[1.593,.097,.079,.035],[1.611,.102,.083,.029]]:
   [[1.514,.043,.039,.083,0,.59],[1.535,.068,.057,.061],[1.566,.087,.07,.044],[1.606,.102,.081,.032]]
 cut([...jaw,[1.645,.102,.081,.027,0,.81],[1.672,.101,.084,.029],[1.709,.09,.081,.024],[1.749,.048,.053,.019]],skin,-1,n)
 const crown=hat==='waves'||hat==='hair'?
   [[1.713,.106,.096,.025],[1.759,.076,.073,.023],[1.779,.03,.033,.016]]:
   [[1.713,.084,.081,.018],[1.748,.061,.05,.018]]
 cut([[1.563,.049,.066,-.023],[1.616,.063,.092,-.024],[1.657,.079,.091,-.013],[1.682,.093,.09,.004],...crown],hair,0,n)
 if(child)cut([[1.592,.009,.011,.132,0,.72],[1.599,.015,.014,.133],[1.606,.014,.013,.134],[1.618,.009,.009,.131],[1.64,.006,.007,.129]],skin,-1,12)
 else cut([[1.586,.012,.015,.136,0,.76],[1.596,.021,.016,.138],[1.608,.017,.013,.141],[1.64,.007,.008,.131]],skin,-1,6)
 for(let s of [-1,1]){
   oval(.017,1.6,.08*s,.016,.029,.014,skin,-1)
   if(child){
     oval(.12,1.627,.035*s,.0065,.0068,.014,0xe0d1bc,0,10)
     oval(.126,1.627,.035*s,.0044,.0066,.0064,0x483127,0,8)
     oval(.13,1.629,.032*s,.0012,.0014,.0014,0xf4e3cc)
     seam([[.13,1.628,.021*s],[.126,1.634,.033*s],[.118,1.632,.044*s],[.111,1.628,.049*s]],hair,.002,5)
     seam([[.13,1.643,.019*s],[.125,1.648,.034*s],[.115,1.646,.047*s],[.109,1.643,.052*s]],hair,.0028,6)
     // A few wisps at the temple, and a curl over the ear.
     for(let j=0;j<5;j++)seam([[-.02,1.697,.088*s],[.065,1.694-j*.005,.079*s],[.089+j*.005,1.681-j*.004,(.067-.004*j)*s],[.082+.006*j,1.651+j*.002,(.071-.004*j)*s]],j%2?0x644531:hair,.005,6)
   }else oval(.122,1.631,.034*s,.006,.005,.015,dark)
   if(detail){
     oval(.019,1.598,.091*s,.009,.016,.004,shadow)
     oval(.042,1.627,.078*s,.012,.03,.007,hair)
     if(!child)seam([[.13,1.646,.016*s],[.124,1.65,.035*s],[.111,1.645,.055*s]],hair,.004,5)
   }
   if(close){
     // Folded outer ear, tapered sideburn, cheekbone, eyelids and jaw.
     seam([[.013,1.575,.088*s],[.003,1.594,.097*s],[.006,1.619,.094*s],[.019,1.627,.09*s],[.032,1.616,.09*s]],skin,.005,6,-1)
     oval(.023,1.597,.091*s,.007,.013,.003,shadow)
     oval(.052,1.615,.075*s,.009,.02,.006,hair)
     oval(.098,1.603,.048*s,.019,.019,.017,skin,-1)
     oval(.124,1.631,.036*s,.006,.005,.011,0xad8168,-1)
     oval(.129,1.63,.033*s,.003,.004,.005,dark)
     seam([[.131,1.634,.024*s],[.126,1.638,.038*s],[.111,1.635,.053*s]],shadow,.002,4)
     oval(.143,1.589,.013*s,.007,.003,.005,shadow)
     seam([[.121,1.568,.024*s],[.094,1.536,.029*s],[.081,1.531,0]],0xa37054,.0017,4,-1)
     for(let i=0;i<7;i++){
       const a=i*.176
       seam([[.002-.068*Math.cos(a),1.553,.069*s*Math.sin(a)],[-.022-.066*Math.cos(a),1.595,.092*s*Math.sin(a)],[-.013-.077*Math.cos(a),1.648,.094*s*Math.sin(a)]],i%2?0x47362b:hair,.0045,5)
     }
   }
   if(woman){
     oval(-.02,1.584,.072*s,.069,.078,.04,hair)
     oval(-.063,1.545,.052*s,.053,.057,.051,hair)
     if(detail)oval(.01,1.574,.09*s,.005,.009,.005,0xe7ce9e)
   }
 }
 if(child){
   seam([[.124,1.582,-.028,.001],[.128,1.575,-.018,.004],[.131,1.571,0,.005],[.128,1.575,.018,.004],[.124,1.582,.028,.001]],0x934b3d,null,8)
   seam([[.128,1.577,-.019],[.136,1.573,0],[.128,1.577,.019]],0xe3c9ad,.0017,5)
 }else seam([[.124,1.566,-.023],[.134,1.562,0],[.124,1.566,.023]],woman?0x833c36:shadow,.0035,5)
 if(hat==='waves'||hat==='hair')return
 if(hat==='hard'){
   cut([[1.67,.096,.088,.026,0,.48],[1.674,.155,.127,.04,0,.71],[1.684,.155,.127,.04],[1.693,.116,.098,.028],[1.738,.111,.095,.025],[1.778,.085,.073,.024],[1.795,.048,.05,.023],[1.801,.009,.009,.022]],hatColor,-2,close?32:detail?18:11)
   cut([[1.689,.12,.103,.028],[1.705,.118,.101,.027]],0x493527,0,close?26:16)
   if(close)cut([[1.672,.156,.128,.04],[1.676,.157,.128,.04]],0x86603b,0,32)
   if(detail){
     for(let z of [-.04,0,.04]){
       const d=z===0?0:.012
       seam([[-.084+d,1.711,z],[-.067+d,1.755,z],[-.029,1.789-d,z],[.026,1.803-d,z],[.08,1.789-d,z],[.125-d,1.751,z],[.142-d,1.712,z]],hatColor,close?.0048:.0037,5,-2)
     }
     for(let j=0;j<8;j++)oval(.027+.119*Math.cos(j*pi/4),1.699,.1*Math.sin(j*pi/4),.004,.004,.004,0xdbb374,0,4)
   }
 }else if(hat==='cap'){
   cut([[1.672,.119,.092,.033],[1.68,.132,.094,.043],[1.696,.108,.094,.023],[1.744,.099,.099,.009],[1.773,.056,.065,-.004]],0xd2c6b3,.77,n)
   if(child){
     cut([[1.668,.119,.093,.037],[1.675,.138,.096,.043],[1.679,.121,.095,.043]],0x695744,.5,24)
     oval(-.004,1.774,0,.013,.008,.014,0x9b8271,.7)
     for(let j=0;j<8;j++){
       const a=j*pi/4,x=Math.cos(a),z=Math.sin(a)
       seam([[-.004,1.776,0],[-.004+.056*x,1.774,.065*z],[.009+.1*x,1.745,.101*z],[.023+.109*x,1.695,.095*z]],0xa8927f,.002,5,.73)
     }
   }
 }else{
   const w=hat==='cloche'?.13:hat==='felt'?.185:.172
   const h=hat==='cloche'?1.656:1.68
   cut([[h-.009,w,w*.92,.034,0,.51],[h+.003,w,w*.92,.034],[h+.019,.114,.108,.025],[h+.102,.104,.092,.021],[h+.123,woman?.062:.085,woman?.061:.081,.022],[h+.126,.054,.067,.023,0,.76]],hatColor,-2,detail?16:10)
   cut([[h+.016,.124,.114,.025],[h+.043,.118,.11,.024]],0x402e24,.31,16)
   if(detail&&woman)oval(.029,h+.038,.104,.029,.028,.014,0x963c30)
 }
}
