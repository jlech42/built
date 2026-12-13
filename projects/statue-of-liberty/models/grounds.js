import * as T from '../../../engine/renderer/three.js'
import {kit} from './site.js'
import {reception} from './reception.js'
import {harborYaw} from '../cinematography/work.js'
import {weather} from './finish.js'

function crowd(model,n,place){
 const m=new T.InstancedMesh(model,new T.MeshStandardMaterial({vertexColors:true}),n)
 const person=new T.Object3D()
 for(let j=0;j<n;j++){
   const [x,y,z,a]=place(j)
   person.position.set(x,y,z);person.rotation.y=a
   person.scale.setScalar(.88+.14*Math.sin(j*27)**2)
   person.updateMatrix();m.setMatrixAt(j,person.matrix)
   m.setColorAt(j,new T.Color([0xe6c99e,0x907470,0xc1d1dd,0xfff9ed][j%4]))
 }
 m.castShadow=true
 return m
}

function stock(){
 const {box,bar,finish}=kit()
 for(const s of [-1,1]){
   const x=s*8.6
   for(let i=0;i<36;i++){
     const z=13+.44*i
     box(x,.048,z,1.85,.096,.17,0x61432e)
   }
   for(const dx of [-.62,.62])box(x+dx,.113,20.75,.064,.074,16,0x483b30)
   for(let j=0;j<8;j++){
     for(let tier=0;tier<=j%3;tier++){
       const z=j*1.8+14
       box(11*s,.52+tier*1.03,z,2.38,1,1.73,0xa36937+j*0x040403)
       for(const dz of [-.65,.65])box(11*s,.52+tier*1.03,z+dz,2.42,1.025,.08,0x5d412c)
       bar([s*9.79,.09+tier*1.03,z-.66],[s*9.79,.95+tier*1.03,z+.66],.09,0x5d412c)
     }
   }
   for(let j=0;j<14;j++){
     const x=s*(5.5+j%4*.36),z=24,h=.17+Math.floor(j/4)*.33
     box(x,h,z,.34,.32,5.5+j%3*.45,0x9d6738+j*0x030302)
   }
   for(let j=0;j<10;j++){
     const z=-20+j*4
     box(10*s,2.35,z,.31,4.7,.21,0x554233)
     bar([10*s,4.65,z],[10*s,2.9,z+2],.18,0x664a35)
   }
 }
 // A timber truck in the left-hand service lane. Stack long lengths
 // across the foreground, leaving a path back to the shed doors.
 for(let j=0;j<17;j++){
   box(-15+(j%3)*.17,.13+.254*Math.floor(j/3),18+(j%3)*.33,5.4+j%4*.22,.25,.31,0x825130+j%4*0x100a04)
 }
 for(const z of [21.3,22.92]){
   box(-14,.82,z,4.5,.16,.18,0x563721)
   const point=k=>[-14+.72*Math.cos(k*Math.PI/12),.74+.72*Math.sin(k*Math.PI/12),z]
   for(let i=0;i<24;i++){
     bar(point(i),point(i+1),.081,0x352b22)
     if(i%2===0)bar([-14,.74,z],point(i),.044,0x85552e)
   }
 }
 box(-14,.74,22.11,.17,.17,1.95,0x372b23)
 for(let i=0;i<6;i++)box(-14,.97,21.54+i*.226,3,.13,.216,0xad7a46)
 for(let i=0;i<7;i++)box(-14,1.16+i*.112,22.09,2.33,.103,1.09,0x984526+i*0x060403)
 for(let i=-5;i<=5;i++){
   const x=i*4.8
   box(x,1.35,-26,4.77,2.69,.22,0x88603c)
   box(x,2.72,-26,4.81,.12,.37,0x483729)
   box(x-2.4,1.35,-26,.24,2.97,.46,0x493a2e)
   bar([x-2.4,.1,-25.78],[x+2.4,2.61,-25.78],.076,0x533823)
 }
 return finish()
}

// The parade uses three silhouettes, with separate orbits to avoid a wall of
// identical sails. Boats and their diverging wakes move together.
export function fleet(count,outer){
 const {box,bar,finish}=kit()
 for(let j=0;j<count;j++){
   let a=j*2.4001
   // Reserve an approach for the two large steamers and water-level lens.
   if(outer&&Math.cos(a+150*.014-harborYaw)>.78)a+=1.47
   const r=(outer?115:130)+((j*73)%197)+(outer?j%3*43:0)
   const scale=.68+.54*Math.sin(j*3.85+1)**2
   const paint=[0xeee1c4,0x976349,0xdfaa66,0x564439][j%4],dark=0x2a2826
   function pt(x,y,z=0){
     return [Math.sin(a)*(r+z*scale)+x*scale*Math.cos(a),-2.2+y*scale,
       Math.cos(a)*(r+z*scale)-x*scale*Math.sin(a)]
   }
   const block=(x,y,z,w,h,d,c)=>box(...pt(x,y,z),w*scale,h*scale,d*scale,c,a)
   const length=j%3===0?23:j%3===1?15:12
   for(let i=-4;i<=4;i++){
     const w=Math.sqrt(1-(i/4.54)**2)*length*.28
     block(i*length/9,.27,0,length/8,1.8,w,dark)
     block(i*length/9,1.2,0,length/8,.2,w+.08,paint)
   }
   if(!outer&&j%5===1){
     // Low lighters with timber cargo and crossing spars (T4).
     block(0,1.37,0,length*.82,.24,3.05,0x765233)
     for(let k=-2;k<=2;k++){
       block(k*1.72,2,0,1.59,1.12,2.24,0xa57447)
       block(k*1.72,2.05,0,.12,1.18,2.33,0x573c26)
     }
     block(0,6.4,0,.2,10.6,.2,dark)
     bar(pt(.1,2.87,0),pt(5.6,7.63,0),.17,dark)
     bar(pt(0,11.68,0),pt(5.6,7.63,0),.073,dark)
     bar(pt(0,11.68,0),pt(-6,1.48,0),.062,dark)
   }else if(j%3===2){
     block(0,6.8,0,.14,13,.14,dark)
     for(let k=0;k<14;k++){
       block(-k*.18,12.33-k*.75,0,.22+k*.34,.76,.065,j%2?0xf3e7d3:0xb0967c)
       block(k*.125,10.53-k*.63,0,.13+k*.23,.68,.06,0xd7c5a7)
     }
   }else{
     const decks=j%3===0?2:1
     for(let k=0;k<decks;k++){
       const y=2.2+1.87*k
       block(0,y,0,length*.75,1.8,3.8,paint)
       block(0,y+.9,0,length*.83,.22,4.39,0xbcb099)
       for(let l=0;l<8;l++)block((l-3.5)*length*.085,y+.11,0,length*.055,.84,3.89,dark)
     }
     block(-1,5.4,0,1.34,5,1.34,dark)
     block(-1,7,0,1.4,.68,1.4,0xd49956)
     block(length*.31,5.5,0,.18,9,.18,dark)
     bar(pt(length*.31,10),pt(-length*.43,1.31),.065,dark)
     bar(pt(length*.31,10),pt(length*.46,1.35),.055,dark)
     if(!outer){
       block(3.41,2.27+1.87*decks,0,2.71,1.25,2.44,paint)
       block(3.41,3.01+1.87*decks,0,3.04,.22,2.71,dark)
       for(let k=0;k<3;k++)block(2.58+k*.81,2.55+1.87*decks,0,.55,.54,2.53,dark)
       for(const s of [-1,1]){
         const h=2+1.87*decks
         block(0,h+.45,s*2,length*.77,.085,.085,dark)
         for(let k=-4;k<=4;k++)block(k*length*.093,h,s*2,.073,.94,.073,dark)
       }
     }
     if(outer)for(let k=0;k<8;k++){
       block(length*.31-k*1.56,9.33-k*.4,0,.82,.53,.08,[0xbf3924,0xf9e2b9,0x344964][k%3])
     }
   }
   for(const s of [-1,1])for(let k=0;k<5;k++){
     const wake=t=>pt(-length*(.22+t*.265),.078,s*(length*.13+t*.82+.2*Math.sin(j+t)))
     bar(wake(k),wake(k+.88),.24-.03*k,0xa0ada2)
   }
 }
 const result=finish()
 result.receiveShadow=true
 return result
}

export function grounds(scene,figure,grain,visitors=figure){
 const salute=reception(scene,visitors)
 const supply=stock(),boats=fleet(29,false),parade=fleet(129,true)
 weather(supply,grain,.5,.82)
 supply.receiveShadow=supply.castShadow=true
 const skids=kit()
 for(const [x,z,w] of [[-6.46,11.8,4.4],[1.62,13.34,5.2]]){
   for(const s of [-1,1])skids.box(x+s*w*.34,.08,z,.32,.16,4,0x553823)
   for(let j=-3;j<=3;j++)skids.box(x,.23,z+j*.53,w,.14,.49,0x885835)
 }
 const beds=skids.finish()
 beds.receiveShadow=beds.castShadow=true
 scene.add(beds)
 const groups=[[-15.9,22,1.6],[-12,21.2,-1.18],[-8,15,2.51],[-4.6,14.1,-2.4],
   [-1.45,17,2.34],[.12,17.6,-2.86],[5.82,19.4,1.05],[7.1,18.8,-1.29],
   [3.5,24.4,-.92],[-5.1,27.8,2.65],[-12.5,15,-1]]
 const yard=crowd(figure,groups.length,j=>{
   const [x,z,turn]=groups[j]
   return [x,.02,z,turn]
 })
 const posts=[[-6.1,5.81],[-2.75,-1.16],[1.45,2.52],
   [-4.22,1.74],[-2.62,-1.82],[6.33,2.63],
   [-6.68,3.6],[1.85,1.08],[2.91,-1.61],
   [-2.1,2.72],[4.34,1.2],[5.98,-1.6],
   [-5.88,3.68],[-4.12,-1.94],[6.12,2.52]]
 const staging=crowd(figure,posts.length,j=>[posts[j][0],6+6*Math.floor(j/3)+.07,7.04+.27*Math.sin(j*4),posts[j][1]])
 const guests=crowd(visitors,186,j=>{
   const a=j*2.4,r=18+9*Math.sin(j*1.21)**2
   return [r*Math.cos(a),.1,r*Math.sin(a),-a-Math.PI/2]
 })
 const dock=crowd(figure,23,j=>[j%2?1.9:-1.8,.49,62+j*1.51,j*.4])
 scene.add(supply,boats,parade,yard,staging,guests,dock)
 return (s,time,intro,wide,portrait,onDeck)=>{
   supply.visible=yard.visible=s.paris
   beds.visible=s.paris&&s.t<1882.82
   staging.visible=!onDeck&&s.paris&&s.scaffold>.46
   staging.count=3*Math.floor(Math.min(30,s.t<1882.82?29:45*s.scaffold)/6)
   guests.visible=parade.visible=s.i===18&&!intro
   dock.visible=s.i===8||guests.visible
   salute(wide,time,portrait)
   boats.visible=s.ny&&!wide
   boats.rotation.y=time*.012
   parade.rotation.y=time*.014
 }
}
