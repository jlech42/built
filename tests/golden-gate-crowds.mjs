import assert from 'node:assert/strict'
import {road,span,side} from '../projects/golden-gate/research/survey.js'
import {onScreen,duration} from '../projects/golden-gate/construction/timeline.js'
import {gathering,approach,fracture,riveter,joint} from '../projects/golden-gate/construction/ceremony.js'
import {wardrobe,walking} from '../projects/golden-gate/construction/figures.js'
import {garage} from '../projects/golden-gate/construction/coachwork.js'
import {walkingSeconds,walkingPace} from '../projects/golden-gate/construction/crowd.js'
import {bypassOffset} from '../projects/golden-gate/construction/span.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,Math.abs(a-b)+' exceeds tolerance')
export function verifyCrowds(parts){
 const figures=wardrobe(),cars=garage()
 const people=parts.filter(p=>p.kind==='visitor')
 const traffic=parts.filter(p=>p.kind==='enamel'&&p.start===52.87)
 // Catch an unregistered form or an incomplete instanced attribute before
 // WebGL tries to batch it. The sole or tyre, at local y=0, is the support.
 for(const registry of [figures,cars])for(const g of Object.values(registry)){
   const count=g.attributes.position.count
   for(const a of Object.values(g.attributes)){
     assert.equal(a.count,count)
     assert.ok(a.array.every(Number.isFinite))
   }
   assert.ok(g.index.array.every(i=>i<count))
   g.computeBoundingBox()
   close(g.boundingBox.min.y,0)
 }
 for(const p of people)assert.ok(figures[p.shape],p.shape)
 for(const p of traffic)assert.ok(cars[p.shape],p.shape)
 const station=people.filter(p=>p.shape==='station-tend')
 assert.equal(station.length,2)
 for(const p of station){
   assert.ok(Math.abs(p.m[9])>.1)
   // The inclined deck shears the foot plane. Body height stays vertical.
   assert.equal(p.m[5],1)
 }
 // Pavers and tools travel in one rigid frame. The pose shader leaves
 // both soles and the fingers at the ends of the forearms locked to it.
 const paving=people.filter(p=>p.start>=48.58&&['level','spread'].includes(p.shape))
 assert.equal(paving.length,10)
 const rig=parts.filter(p=>p.motion===paving[0].motion)
 const grips=rig.filter(p=>p.shape==='rod'&&Math.abs(p.m[6])>.6&&Math.abs(p.m[6])<.66)
 const boards=rig.filter(p=>p.m[10]===14.32)
 for(const {shape,m,motion} of paving){
   assert.equal(motion,paving[0].motion)
   const handle=grips.find(p=>p.m[14]===m[14])
   const g=figures[shape].attributes.position
   const contact=[Infinity,Infinity]
   for(let i=0;i<g.count;i++){
     const x=m[12]-g.getX(i),y=m[13]+g.getY(i),z=m[14]-g.getZ(i)
     if(g.getY(i)===0)assert.ok(boards.some(({m:b})=>
       Math.abs(x-b[12])<=b[0]/2+.007&&Math.abs(z)<b[10]/2&&Math.abs(y-b[13]-b[5]/2)<1e-6))
     if(Math.abs(z-m[14])>.31)continue
     const side=Number(z>m[14])
     const gap=Math.hypot(x-handle.m[12],y-handle.m[13])-.028
     contact[side]=Math.min(contact[side],gap)
   }
   for(const gap of contact)assert.ok(gap>-.0002&&gap<.0015,String(gap))
 }
 const guests=people.filter(p=>p.shape.startsWith('guest-'))
 assert.ok(guests.length>=200)
 assert.ok(guests.filter(({m})=>Math.abs(m[12]+span/2+m[14]-13)<.8&&m[14]<9).length>=9)
 for(const {start,end,m} of guests){
   assert.equal(start,gathering);assert.equal(end,52.84)
   const x=m[12],z=m[14],dx=-span*.5-x,dz=13-z
   assert.ok(Math.hypot(dx,dz)>4)
   assert.ok(m[0]*dx+m[2]*dz>0)
   close(m[13],road(x)+(z>9.54?.368:.001))
 }
 // The riveter faces the west rail. Check both gloves against their
 // respective grips on the tool before the shared stroke is applied.
 const crew=people.filter(p=>p.shape==='rivet')
 assert.equal(crew.length,1)
 const basis=crew[0].m,fingers=figures.rivet.attributes.position
 for(const sign of [-1,1]){
   let gap=Infinity
   for(let i=0;i<fingers.count;i++){
     const x=basis[12]+basis[0]*fingers.getX(i)+basis[8]*fingers.getZ(i)
     const y=basis[13]+fingers.getY(i)
     const z=basis[14]+basis[2]*fingers.getX(i)+basis[10]*fingers.getZ(i)
     gap=Math.min(gap,Math.hypot(x-joint[0]-.16*sign,y-joint[1]-.209,z-joint[2]+.54))
   }
   assert.ok(gap<.035,'Glove missed the grip')
 }
 assert.ok(people.filter(p=>p.shape==='camera').length>=2)
 // Glove and tool use the same motion clock in the light and shadow passes.
 for(const color of [true,false]){
   const clock={value:0},shader={vertexShader:'',fragmentShader:'',uniforms:{}}
   walking(shader,clock,color)
   for(const t of [approach,fracture-.003,fracture,fracture+.04,approach]){
     clock.value=onScreen(t)
     close(shader.uniforms.stroke.value,riveter(t))
   }
 }
 const parade=people.filter(p=>p.start===52.84)
 assert.ok(parade.length>5000)
 const front=parade.filter(p=>p.m[12]>65&&p.m[12]<101&&Math.abs(p.m[14])<9)
 assert.ok(front.filter(p=>p.m[14]>0).length>front.length*.58)
 for(let i=0;i<front.length;i++)for(let j=0;j<i;j++){
   const a=front[i],b=front[j],dz=a.m[14]-b.m[14]
   if(Math.abs(dz)>.55)continue
   const dx=a.m[12]-b.m[12],travel=a.motion(52.87)[0]-b.motion(52.87)[0]
   const u=travel?Math.min(1,Math.max(0,-dx/travel)):0
   assert.ok(Math.hypot(dx+u*travel,dz)>.55)
 }
 for(let i=0;i<guests.length;i++)for(let j=0;j<i;j++){
   const a=guests[i].m,b=guests[j].m
   assert.ok(Math.hypot(a[12]-b[12],a[14]-b[14])>=.71)
 }
 for(const name of ['greeting','ribbon'])assert.ok(parade.some(p=>p.shape===name))
 for(const t of [52.84,52.853,52.86999,52.87,52.91]){
   close(walkingSeconds(t),onScreen(t)-onScreen(52.84))
   const positions=[]
   for(const p of parade){
     if(t>=p.end)continue
     const [dx,dy,dz]=p.motion(t)
     const x=p.m[12]+dx,z=p.m[14],walk=Math.abs(z)>9.54
     const w=Math.hypot(p.m[0],p.m[2])
     close(Math.abs(dx),walkingPace(w)*walkingSeconds(t))
     assert.ok(x> -span-side&&x<side)
     close(p.m[13]+dy,road(x)+(walk?.368:.001))
     close(dz,walk?Math.sign(z)*bypassOffset(x):0)
     if(t>=52.87)assert.ok(walk)
     positions.push([x,z+dz])
   }
   // Check overtaking and opposing streams, including the sloping paths
   // around the towers. The sorted window avoids testing all 22M pairs.
   positions.sort((a,b)=>a[0]-b[0])
   for(let i=0;i<positions.length;i++){
     const [x,z]=positions[i]
     for(let j=i+1;j<positions.length&&positions[j][0]-x<.55;j++)
       assert.ok(Math.hypot(positions[j][0]-x,positions[j][1]-z)>.55,'Crowd overlap')
   }
 }
 assert.ok(traffic.length>300)
 close(onScreen(52.91),duration)
 for(const t of [52.87,52.889,52.91]){
   const lanes=new Map()
   for(const p of traffic){
     const [x,y,z]=p.motion(t)
     assert.ok(x> -span-side+2.5&&x<side-2.5)
     close(y,road(x))
     const lane=Math.round((Math.abs(z)-1.52)/3.048)
     assert.ok(lane>=0&&lane<3)
     assert.ok(Math.abs(Math.abs(z)-1.52-lane*3.048)<.12)
     assert.ok(z*p.m[0]>0)
     const key=Math.sign(z)*(lane+1)
     if(lanes.has(key))assert.ok(x-lanes.get(key)>5.3,'Closing traffic')
     lanes.set(key,x)
   }
   assert.equal(lanes.size,6)
 }
}
