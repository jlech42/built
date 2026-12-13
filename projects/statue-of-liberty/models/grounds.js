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
   if(j%3===2){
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
     if(outer)for(let k=0;k<8;k++){
       block(length*.31-k*1.56,9.33-k*.4,0,.82,.53,.08,[0xbf3924,0xf9e2b9,0x344964][k%3])
     }
   }
   for(const s of [-1,1])bar(pt(-length*.43,.08,s*1.46),pt(-length*1.32,.06,s*6),.19,0xc2ccbd)
 }
 const result=finish()
 result.receiveShadow=true
 return result
}

export function grounds(scene,figure,grain){
 const salute=reception(scene)
 const supply=stock(),boats=fleet(29,false),parade=fleet(129,true)
 weather(supply,grain,.5,.82)
 supply.receiveShadow=supply.castShadow=true
 const yard=crowd(figure,32,j=>[(j%2?1:-1)*(2.3+4.57*Math.sin(j*2.4)**2),0,18+j%7*1.08,Math.PI+j])
 const staging=crowd(figure,20,j=>{
   const x=[-6.96,-4.51,4.35,6.67][j%4]+.31*Math.sin(8*j)
   return [x,6+6*Math.floor(j/4)+.07,7.14,Math.PI+.48*Math.cos(j*13)]
 })
 const guests=crowd(figure,186,j=>{
   const a=j*2.4,r=18+9*Math.sin(j*1.21)**2
   return [r*Math.cos(a),.1,r*Math.sin(a),-a-Math.PI/2]
 })
 const dock=crowd(figure,23,j=>[j%2?1.9:-1.8,.49,62+j*1.51,j*.4])
 scene.add(supply,boats,parade,yard,staging,guests,dock)
 return (s,time,intro,wide)=>{
   supply.visible=yard.visible=s.paris
   staging.visible=s.paris&&s.scaffold>.46
   staging.count=4*Math.floor(Math.min(30,s.t<1882.82?29:45*s.scaffold)/6)
   guests.visible=parade.visible=s.i===18&&!intro
   dock.visible=s.i===8||guests.visible
   salute(wide,time)
   boats.visible=s.ny&&!wide
   boats.rotation.y=time*.012
   parade.rotation.y=time*.014
 }
}
