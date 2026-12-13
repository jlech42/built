import assert from 'node:assert/strict'
import {ft,span,road,cable,halfWidth,ends} from '../projects/golden-gate/research/survey.js'
import {liftAt,seat,cell,centre,length} from '../projects/golden-gate/lift/motion.js'
import {liftStart,liftEnd,liftTime,month,duration} from '../projects/golden-gate/construction/timeline.js'
import {resolveHoist} from '../projects/golden-gate/models/batches.js'
import {perimeterAt,pours,bents,dismount,returnToSite,floor,stage,crest,wall,radius,straight} from '../projects/golden-gate/construction/fender.js'
import {housing,bay,frame,stations,marinGrade,northLength} from '../projects/golden-gate/construction/marin.js'
import {shuttle,pressAt,pressDate,compressionChord,ropeDiameter} from '../projects/golden-gate/construction/spinning.js'
import {webCenter,cradle,pavingAt,pavedAt} from '../projects/golden-gate/construction/floor.js'
import {netEdge,sag} from '../projects/golden-gate/construction/span.js'

const close=(a,b)=>Math.abs(a-b)<1e-6
const same=(a,b)=>assert.ok(close(a,b),`${a} differs from ${b}`)
const size=(p,i=0)=>Math.hypot(p.m[i],p.m[i+1],p.m[i+2])

export function verifyStructure(parts){
 // The opening for the abandoned caisson remains into October 1934.
 assert.equal(pours.length,22)
 assert.equal(pours.filter(t=>t<=20.2).length,14)
 assert.equal(pours.at(-1),21.74)
 assert.equal(bents.length,pours.length)
 assert.ok(bents.every((t,i)=>t<pours[i]))
 assert.equal(bents.filter(t=>t<15.8).length,2)
 assert.ok(Math.max(...bents)<=19.52)
 assert.ok(dismount<returnToSite&&returnToSite<pours[14])
 assert.equal(parts.filter(p=>p.end===dismount&&close(size(p,8),.352)&&close(size(p),wall)).length,8*3)
 same((radius+wall/2)*2/ft,155)
 same((straight+radius+wall/2)*2/ft,300)
 same(floor/ft,-35)
 same(crest/ft,15)
 same(stage/ft,25)
 assert.deepEqual(perimeterAt(0),perimeterAt(1))
 assert.equal(parts.filter(p=>p.start===21.74&&p.end===22.84&&p.shape==='pipe'&&close(size(p),.912)).length,8)

 // Keep the signal crew on the moving truck, including at the #t=20 cut.
 const signal=parts.find(p=>p.shape==='signal'&&p.end===7)
 const step=parts.find(p=>p.motion===signal.motion&&close(size(p),11.487))
 same(step.m[13]+size(step,4)/2,signal.m[13])
 // J and B22. Inspection tubes project above all eight collars.
 const linings=parts.filter(p=>p.start===21.74&&p.end===22.84&&close(size(p,8),.799))
 assert.equal(linings.length,8*12)
 assert.ok(linings.every(p=>p.m[13]+size(p,8)/2>floor+1.6))
 const sounder=parts.find(p=>p.shape==='level'&&p.start===21.74)
 assert.ok(parts.some(p=>p.shape==='rod'&&close(p.m[12],sounder.m[12]-.49)&&
   close(p.m[13],sounder.m[13]+1.155)&&close(p.m[14],sounder.m[14])))
 // T26–27. A ladder follows each of the two moving galleries per leg.
 const rungs=parts.filter(p=>p.motion&&close(size(p),.104)&&close(size(p,8),.61)&&close(size(p,4),.082))
 assert.equal(new Set(rungs.map(p=>p.motion)).size,8)
 for(const move of new Set(rungs.map(p=>p.motion))){
   const ys=rungs.filter(p=>p.motion===move).map(p=>p.m[13])
   assert.equal(ys.length,12)
   assert.ok(Math.min(...ys)<-2&&Math.max(...ys)>1)
 }
 const rung=rungs.find(p=>close(p.m[12],9.18)&&close(p.m[14],-16.926)&&p.m[13]>1.4)
 const helper=parts.find(p=>p.motion===rung.motion&&p.shape==='tend')
 same(helper.m[13],.12)
 same(helper.m[14],rung.m[14])
 assert.ok(Math.abs(helper.m[12]+.497-rung.m[12])<.052)
 assert.ok(Math.abs(helper.m[13]+1.403-rung.m[13])<.08)
 // T24. Put both boots over the narrow walk and both gloves on the rail.
 const hand=parts.find(p=>p.shape==='level'&&p.start===32.84).m
 const under=parts.find(p=>close(size(p),.482)&&p.start<=32.84&&p.end>33&&
   Math.abs(hand[12]-p.m[12])<7.62&&Math.abs(hand[14]-p.m[14])<.16)
 const at=p=>p.m[13]+(hand[12]-p.m[12])*p.m[5]/p.m[4]
 same(at(under)+.047,hand[13])
 const rail=parts.find(p=>p.start===32.84&&p.shape==='rod'&&close(p.m[14],hand[14]+.49)&&close(size(p),.05))
 same(at(rail),hand[13]+1.155)
 // P45. A narrower tread bridges the gap without occupying the beam seats.
 const paths=parts.filter(p=>p.end===46.458&&close(size(p),.482))
 assert.ok(paths.length>=20)
 for(const p of paths){
   assert.ok(Math.abs(p.m[14])-.241>27.71/2)
   assert.ok(parts.some(b=>b.end===p.start&&close(b.m[12],p.m[12])&&close(b.m[14],p.m[14])&&close(size(b),.482)))
 }

 // A live east-leg shop unit matches the study's true pose all the way
 // through the cut, including backward seeks and the seat instant.
 const webs=parts.filter(p=>p.motion&&p.end===liftEnd&&close(size(p,4),length)&&close(size(p,8),2*cell))
 assert.equal(webs.length,4)
 const seated=parts.filter(p=>!p.motion&&p.start===liftEnd&&close(size(p,4),length)&&close(size(p,8),2*cell))
 assert.equal(seated.length,4)
 for(const [i,p] of seated.entries()){
   same(p.m[12],webs[i].m[12])
   same(p.m[13],seat+length/2)
   same(p.m[14],centre)
 }
 for(const t of [liftStart,liftStart+.092,liftEnd-.000001,liftStart+.013,liftEnd-.000001]){
   const [x,y,z,,,,yaw]=webs[0].motion(t),q=liftAt(liftTime(t))
   same(x,q.z);same(z,centre-q.x);same(y,seat+q.hook);same(yaw,q.yaw)
   same(y+webs[0].m[13]-length/2,seat+q.clearance)
 }

 // The press grips the cable continuously, not at the nearest panel line.
 assert.ok(shuttle(36.44)>-400*ft&&shuttle(36.86)<-400*ft)
 for(const k of [-1,1]){
   const a=-span/2+k*465,b=a+50*ft,cut=compressionChord(a,b,halfWidth)
   for(const u of [.91,.26,.75,.26]){
     const t=cut.begin+(cut.end-cut.begin)*u,x=pressAt(t,k)
     same(pressDate(x),t)
     const round=cut.round(t),loose=cut.loose(t)
     same(round[0]+k*Math.cos(round[4])*round[5]/2,x)
     same(loose[0]-k*Math.cos(loose[4])*loose[5]/2,x)
     same(round[5]+loose[5],Math.hypot(b-a,cable(b)-cable(a)))
   }
 }
 // Clear one bay ahead of the press and return the rails behind it.
 const guards=parts.filter(p=>close(size(p),.082)&&close(p.m[14],halfWidth+1.624)&&
   close(p.m[12],-152.4-7.62))
 const visible=t=>guards.filter(p=>p.start<=t&&t<p.end).length
 assert.deepEqual([39,pressDate(-152.4-7.62),42].map(visible),[3,0,3])
 // S29. Each pin joins exactly two plates, including at the six turns.
 const chain=parts.filter(p=>p.c===0x514639&&p.start===40.692)
 assert.equal(chain.length,4*2*6*12)
 const endsAt=new Map()
 for(const p of chain){
   if(!endsAt.has(p.motion))endsAt.set(p.motion,new Map())
   const joints=endsAt.get(p.motion)
   for(const side of [-1,1]){
     const key=[0,1,2].map(i=>Math.round((p.m[12+i]+side*.5*p.m[4+i]*(1-.009/size(p,4)))*1e5)).join()
     joints.set(key,(joints.get(key)||0)+1)
   }
 }
 for(const joints of endsAt.values())assert.ok([...joints.values()].every(n=>n===2))
 const bands=parts.filter(p=>p.shape==='rod'&&close(size(p),1.104))
 const legs=parts.filter(p=>p.shape==='rod'&&!p.radius&&close(size(p),ropeDiameter))
 assert.equal(bands.length,250)
 assert.equal(legs.length,bands.length*4)
 for(const p of bands)assert.ok(p.start>pressDate(p.m[12]))

 // H37 and S30. The insert spans bare wire, band and two complete loops.
 const hero=bands.find(p=>close(p.m[12],-152.4)&&p.m[14]>0)
 const loops=parts.filter(p=>p.radius===221&&close(size(p),ropeDiameter)&&Math.abs(p.m[12]+152.4)<.4&&p.m[14]>0)
 assert.equal(loops.length,14)
 assert.ok(hero.start>41.307&&loops.every(p=>p.start>hero.start&&p.start<41.55))
 for(const side of [-1,1]){
   const rope=loops.filter(p=>Math.sign(p.m[12]-hero.m[12])===side)
   assert.equal(rope.length,7)
   assert.ok(rope[0].m[14]>halfWidth+.55&&rope.at(-1).m[14]<halfWidth-.55)
   assert.ok(rope[3].m[13]>hero.m[13]+side*.255*(cable(-152.3)-cable(-152.5))*5+.59)
 }
 // Only one center girder. Its installed web takes over at the exact
 // elevation and plan position of the moving one.
 const girders=parts.filter(p=>close(size(p,8),27.42)&&close(size(p),.243))
 for(const band of bands){
   const x=band.m[12]
   const support=girders.find(g=>!g.motion&&close(g.m[12],x))
   const ropes=legs.filter(p=>Math.abs(p.m[12]-x)<.4&&Math.sign(p.m[14])===Math.sign(band.m[14]))
   assert.ok(support)
   assert.equal(ropes.length,4)
   assert.ok(ropes.every(p=>p.start<=support.start))
 }
 const final=girders.filter(p=>!p.motion&&close(p.m[12],-span/2))
 const lift=girders.filter(p=>p.motion&&p.end===46.568)
 assert.equal(final.length,1)
 assert.equal(lift.length,1)
 const beam=lift[0]
 same(beam.motion(beam.start)[1],cradle)
 same(beam.end,final[0].start)
 same(final[0].m[13],webCenter(-span/2))
 const waiting=girders.find(p=>p.end===beam.start&&p.start===46.32)
 same(waiting.motion(46.34)[0]+waiting.m[12],-span/2)
 same(waiting.motion(beam.start)[1]+waiting.m[13],cradle)
 const active=t=>girders.filter(p=>p.motion&&p.start<=t&&p.end>t)
 // From the first wide frame both hoists must terminate at the actual
 // boom head and sheave, with two bridle legs down to the lifting lugs.
 const picks=active(month(228/duration))
 assert.equal(picks.length,2)
 for(const g of picks){
   const rig=parts.filter(p=>p.hoist===true&&close(p.m[12],g.m[12]))
   const falls=rig.filter(p=>p.shape==='cube')
   const slings=rig.filter(p=>p.shape==='rod')
   assert.equal(falls.length,2)
   assert.equal(slings.length,2)
   const tip=parts.find(p=>p.start===41.55&&p.end===47.01&&close(p.m[12],g.m[12])&&close(size(p),.7*.867))
   const block=parts.find(p=>p.motion===g.motion&&close(size(p),1.23))
   assert.ok(block&&tip)
   for(const sec of [228,230,232,230,228]){
     const t=month(sec/duration)
     assert.ok(active(t).includes(g)&&rig.every(p=>p.start<=t&&t<p.end))
     const [base,web]=g.motion(t)
     const [bx,by]=tip.motion(t)
     same(base,bx)
     for(const fall of falls){
       const [x,y,,length]=fall.motion(t)
       same(x,base)
       same(y-length/2,web+block.m[13])
       same(y+length/2,by+tip.m[13])
       assert.ok(fall.c<=0x564e45)
       const m=fall.m.slice()
       resolveHoist(m,0,{x:m[12],y:0,z:20},fall.hoist,t)
       assert.deepEqual(m,fall.m)
       const eye={x:m[12],y:0,z:500},chord=m.slice()
       resolveHoist(m,0,eye,fall.hoist,t)
       resolveHoist(chord,0,eye,'boom',t)
       assert.ok(Math.abs(m[0])>.2&&Math.abs(m[0])<Math.abs(chord[0]))
       assert.deepEqual(m.slice(4,8),fall.m.slice(4,8))
       assert.deepEqual(m.slice(12),fall.m.slice(12))
     }
   }
   for(const p of slings){
     assert.equal(p.motion,g.motion)
     const m=p.m,half=(size(p,4)-.009)/2
     const end=(i,s)=>m[12+i]+s*half*m[4+i]/size(p,4)
     same(end(1,-1),block.m[13]-1.23)
     same(end(2,-1),0)
     same(end(1,1),1.64)
     same(Math.abs(end(2,1)),7.21)
   }
 }
 for(const t of [46.34,46.3667,46.458,46.51,46.5679,46.34])assert.equal(active(t).length,1)
 for(const k of [-1,1]){
   const next=girders.find(p=>!p.motion&&close(p.m[12],-span/2+k*50*ft))
   assert.ok(next.start<beam.start)
 }
 let previous=cradle
 for(let i=0;i<=100;i++){
   const t=beam.start+(beam.end-beam.start)*i/100
   const [x,y]=beam.motion(t)
   same(x+beam.m[12],-span/2)
   assert.ok(y>=previous)
   previous=y
 }
 const nets=parts.filter(p=>p.shape==='catchNet')
 assert.equal(nets.length,130)
 same(netEdge-13.14,10*ft)
 same(Math.min(...nets.map(p=>p.start)),43.97)
 // The beam kit overlaps adjacent chords by 9 mm.
 let edge=ends[0]
 for(const {m} of nets){
   const half=m[4]*(1-.009/Math.hypot(m[4],m[5],m[6]))/2
   same(m[12]-half,edge)
   edge=m[12]+half
 }
 same(edge,ends[1])
 for(const p of nets){
   same(size(p),2*netEdge)
   assert.ok(p.start>=43.97&&p.end===49.524)
   assert.ok(p.m[9]*sag(0,0)<p.m[9]*sag(1,0)&&p.m[9]*sag(1,0)<0)
   same(sag(1,1),0)
 }
 for(const t of [46.458,46.566,46.51,46.568]){
   const [x,y]=beam.motion(t)
   same(x+beam.m[12],-span/2)
   assert.ok(y<=road(x+beam.m[12]))
   if(t===beam.end)same(y,final[0].m[13])
 }

 // The concrete is continuous across each panel handoff.
 const slabs=parts.filter(p=>p.motion&&p.start>=48.58&&close(size(p,8),60*ft))
 assert.equal(slabs.length,130)
 same(slabs[0].start,pavedAt(ends[0]))
 same(slabs.at(-1).end,pavedAt(ends[1]))
 for(const [i,p] of slabs.entries()){
   if(i)same(p.start,slabs[i-1].end)
   const [x,,,,slope,length]=p.motion(p.end)
   same(x+Math.cos(slope)*length/2,pavingAt(p.end))
 }

 // N2, five clear spans and four braced tower footprints. The remainder
 // is the bearing allowance at the abutment on the 1937 developed length.
 same(marinGrade(housing)/ft,216.97)
 assert.equal(stations.length,4)
 same(stations[0]-frame/2-housing,bay)
 for(let i=1;i<stations.length;i++)same(stations[i]-stations[i-1]-frame,bay)
 same((northLength-housing-5*bay-4*frame)/ft,7.43)
 console.log('Passed Golden Gate fender, east hoist, compression, suspenders, Marin bearings, center girder and paving.')
}
