// Period coachwork in three silhouettes. The vehicle body is lofted through
// cross sections, with separate glass, brightwork, fenders and rubber.
import * as T from './three.js'
import {road,span,side,sides} from './survey.js'
export function motorcade({phase,box,random}){
 const enamel=[0x191817,0x2d2f35,0x243033,0x2e2a26,0x2f353b,0x302e29,0x4e4e47,0x303637,0x182123,0x423f33,0x5a2520,0x614c3e,0x485652,0x928169,0xb2996c,0x754237,0xc3c1b6,0x161f1f]
 for(let sign of sides)for(let lane=0;lane<3;lane++){
   let start=-span-side+(sign===1?8:91)+random()*18
   while(start<side-(sign===1?87:9)){
     const x=start,z=sign*(1.52+lane*3.048)+.255*(random()-.5)
     const speed=(12.84-1.33*lane+random()*.632)*132
     phase(52.87,100,t=>{
       const pos=x+(t-52.87)*speed*sign
       const tilt=Math.atan2(road(pos+.9)-road(pos-.9),1.8)
       return [pos,road(pos),z,1,tilt]
     })
     const style=random(),shape=x< -352?'touring':style<.34?'saloon':style<.55?'coupe':'sedan'
     const color=enamel[Math.floor(random()*enamel.length)]
     const s=.927+random()*.116
     box(color,0,0,0,s*(.94+random()*.12),s,s,sign===1?0:Math.PI,'enamel',shape)
     start+=9.12+random()**1.21*15.1
   }
 }
}
function shell(model){
 const late=model==='sedan',compact=model==='coupe',early=model==='saloon',distant=model==='touring'
 const pos=[],fabric=[],trim=[],idx=[]
 const white=0xffffff,black=0x191817,silver=0xcbbfb0,glass=0x1d2b35,dark=0x252527
 const paint=[white,1,1],tire=[black,0,0],window=[glass,0,2],chrome=[silver,0,3],shade=[dark,0,1]
 const power=(x,k)=>Math.sign(x)*Math.abs(x)**k
 function add(v,c){
   pos.push(...v)
   const rgb=new T.Color(c[0])
   fabric.push(rgb.r,rgb.g,rgb.b,c[1]);trim.push(c[2])
 }
 // A section perpendicular to X (or Z), lower edge, upper edge, half-width.
 function loft(rows,material=paint,k=.61,n=12,transverse=false){
   let start=pos.length/3
   for(let i=0;i<rows.length;i++){
     let [x,b,t,r,z=0]=rows[i]
     for(let j=0;j<n;j++){
       const a=j/n*2*Math.PI
       let dy=power(Math.cos(a),k),dz=power(Math.sin(a),k)
       let y=(t+b+dy*(t-b))*.5
       add(transverse?[z+dz*r,y,x]:[x,y,z+dz*r],material)
       if(!i)continue
       let p=start+(i-1)*n+j,q=start+(i-1)*n+(j+1)%n
       if(transverse)idx.push(p,p+n,q+n,p,q+n,q)
       else idx.push(p,q,q+n,p,q+n,p+n)
     }
   }
   let end=start+(rows.length-1)*n
   for(let j=1;j<n-1;j++){
     if(transverse)idx.push(start,start+j,start+j+1,end,end+j+1,end+j)
     else idx.push(start,start+j+1,start+j,end,end+j,end+j+1)
   }
 }
 function bar(x,y,z,w,h,d,material=chrome){
   const q=pos.length/3
   for(let k=0;k<8;k++)add([x+((k&1)-.5)*w,y+(((k>>1)&1)-.5)*h,z+(((k>>2)&1)-.5)*d],material)
   for(let [a,b,c,d] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])idx.push(q+a,q+b,q+c,q+a,q+c,q+d)
 }
 if(distant){
   loft([[-2.35,.49,.99,.55],[-1.72,.36,1.21,.832],[.74,.36,1.19,.82],[2.186,.48,1.161,.615]],paint,.46,8)
   loft([[-1.76,1.07,1.53,.569],[-1.42,1.12,1.75,.715],[.423,1.12,1.762,.699],[.86,1.12,1.34,.715]],window,.431,8)
   bar(-.48,1.709,0,2.28,.116,1.35,paint)
   for(let k of sides)bar(1.47*k,.451,0,.693,.78,1.879,tire)
   return finish()
 }
 const rear=compact?-1.34:early?-1.893:-1.75
 const top=early?1.843:compact?1.659:1.729,base=1.18
 const body=early?shade:paint
 // Chassis and separate rear trunk, cowl, engine hood and rounded radiator.
 loft([[-2.281,.61,1.056,.581],[-2.199,.45,1.154,.71],[-1.89,.377,1.283,.773],
       [-1.266,.36,1.235,.812],[.474,.36,1.235,.805],[.815,.362,1.27,.719],
       [1.133,.491,1.25,.548],[1.943,.447,1.228,.476],[2.203,.52,1.143,.331]],paint,early?.34:.53)
 loft([[-2.244,.294,.481,.467],[-1.944,.263,.51,.706],[1.959,.286,.53,.703],[2.262,.321,.493,.548]],shade,.36,8)
 loft([[rear-.259,1.023,1.232,.605],[rear-.036,1.06,top-.167,.672],
       [rear+.293,1.13,top-.058,.76],[.388,1.178,top-.041,.754],
       [.629,1.178,top-.109,.743],[early?.779:.889,1.198,1.31,.697]],window,.33)
 loft([[rear-.093,top-.307,top-.16,.676],[rear+.139,top-.144,top-.004,.747],
       [rear+.45,top-.092,top+.038,.766],[.374,top-.086,top+.043,.751],[.62,top-.114,top-.004,.69]],early?shade:paint,.439)
 for(let k of sides){
   const z=k*.795
   for(let i of [-1,1]){
     const px=i*1.47
     // Mudguards taper out along the running boards.
     loft([[px-.803,.394,.51,z*.103*k,z],[px-.499,.412,.786,.199,z],
       [px-.275,.582,.919,.241,z],[px+.029,.704,.963,.237,z],[px+.33,.57,.895,.246,z],
       [px+.584,.426,.671,.178,z],[px+.69,.413,.526,.106,z]],body,.718,10)
     const hub=.375
     loft([[k*.68,hub-.312,hub+.312,.312,px],[k*.715,hub-.377,hub+.377,.377,px],[k*.901,hub-.377,hub+.377,.377,px],[k*.946,hub-.333,hub+.333,.333,px]].sort((a,b)=>a[0]-b[0]),tire,1,16,true)
     for(let j of [0,1]){
       const r=j?.128:.225
       const a=.937+j*.019
       loft([[k*a,hub-r,hub+r,r,px],[k*(a+.034),hub-r*.928,hub+r*.928,r*.928,px]].sort((a,b)=>a[0]-b[0]),j?chrome:late?paint:[0x857c6a,0,3],1,12,true)
     }
     bar(i*2.344,.456,k*.698,.112,.12,.456)
     bar(i*2.368,.547,k*.57,.111,.281,.051)
   }
   bar(-.12,.389,k*.884,2.84,.09,.253,shade)
   bar(-.12,.402,k*.999,2.78,.064,.026)
   bar(-.378,1.187,k*.792,2.471,.031,.036)
   bar(-.315,1.111,k*.822,.188,.031,.033)
   if(!compact)bar(-1.196,1.117,k*.81,.169,.029,.036)
   for(let p of [rear+.271,compact?-.54:-.583,.552])bar(p,(top+1.132)*.5,k*.738,.086,top-1.102,.054,paint)
   if(!compact)bar(-1.19,(top+1.138)*.5,k*.735,.046,top-1.148,.068,paint)
   // Headlamps and small tail lights mounted on the fenders.
   loft([[1.696,.933,1.022,.049,k*.713],[1.901,.827,1.122,.15,k*.713],[2.05,.821,1.102,.142,k*.713]],early?chrome:body,.995,10)
   loft([[2.048,.832,1.091,.133,k*.713],[2.074,.837,1.086,.124,k*.713]], [0xffe9c2,0,3],1,12)
   bar(-2.233,.734,z,.051,.102,.13,[0xc22410,0,0])
   for(let i=0;i<6;i++)bar(1.048+i*.121,.991,k*(.621-i*.023),.053,.216,.028,shade)
 }
 for(let i of sides)bar(i*2.359,.461,0,.106,.119,1.658)
 if(early)loft([[-2.462,.568,1.32,.376],[-2.276,.574,1.32,.373]],shade,1,16)
 // Ribbed radiator, central chrome spine and hood ornament.
 loft([[2.129,.456,1.201,.382],[2.238,.466,1.164,.368]],chrome,.674,12)
 loft([[2.235,.477,1.145,.344],[2.246,.477,1.126,.337]],shade,.695,12)
 for(let n=-5;n<=5;n++)bar(2.251,.814,.052*n,.017,.645-.009*n*n,n===0?.033:.016)
 bar(1.976,1.218,0,.231,.079,.041)
 bar(2.013,1.27,0,.201,.034,.032)
 return finish()
 function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('fabric',new T.Float32BufferAttribute(fabric,4))
   g.setAttribute('trim',new T.Float32BufferAttribute(trim,1))
   g.setIndex(idx);g.computeVertexNormals()
   return g
 }
}
export const garage=()=>Object.fromEntries(['sedan','coupe','saloon','touring'].map(x=>[x,shell(x)]))
export function reflectPaint(shader){
 shader.vertexShader='attribute vec4 fabric; attribute float trim; varying float gloss;\n'+shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   vColor.rgb=fabric.rgb*mix(vec3(1.),vColor.rgb,fabric.a);
   gloss=trim;
 `)
 shader.fragmentShader='varying float gloss;\n'+shader.fragmentShader
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=gloss<.5?.86:gloss>1.5?.186:.321;
   `).replace('#include <opaque_fragment>',`
    vec3 direction=reflect(-normalize(vViewPosition),normal);
    float sky=dot(direction,viewMatrix[1].xyz);
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float shine=gloss<.5?0.:(gloss<1.5?.089:gloss<2.5?.172:.445);
    outgoingLight+=vec3(.67,.786,1.)*(.11+.89*smoothstep(-.064,.23,sky))*shine*(.51+1.54*edge);
    #include <opaque_fragment>
   `)
}
