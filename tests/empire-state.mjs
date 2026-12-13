import {projectCatalogue} from '../website/archive.mjs'
import './portraits.mjs'
import './figure.mjs'
import './highsteel.mjs'
import {moments,momentAt,gate} from '../projects/empire-state/cinematography/moments.js'
import {studyCamera} from '../projects/empire-state/cinematography/studies.js'
import {highsteel} from '../projects/empire-state/models/highsteel.js'
import {portraits} from '../projects/empire-state/models/portraits.js'
import assert from 'node:assert/strict'
import {statSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Matrix4,PerspectiveCamera,Vector3,Mesh,Raycaster,SphereGeometry} from '../engine/renderer/three.js'
import {cartX,clock,cues,end,opening,day,dateLabel,state,timeAt} from '../projects/empire-state/construction/timeline.js'
import {ft,lot,deck,summit,level,plates,plate} from '../projects/empire-state/research/survey.js'
import {chapters,chapterAt,beats,captionAt} from '../projects/empire-state/research/history.js'
import {prints,sources} from '../projects/empire-state/research/archive.js'
import {drilled} from '../projects/empire-state/models/renderer.js'
import {streetPick,firstBolt,plant,lift,load,boomTip,basementLift,bearing} from '../projects/empire-state/construction/rigging.js'
import {carvedStone} from '../projects/empire-state/construction/avenue.js'
import {footings} from '../projects/empire-state/construction/site.js'
import {axes,lineZ,pick,flange,tower} from '../projects/empire-state/construction/frame.js'
import {rail,crew,workwear} from '../projects/empire-state/models/crew.js'
import {crown} from '../projects/empire-state/construction/crown.js'
import {action} from '../projects/empire-state/models/world.js'
import {flight} from '../projects/empire-state/models/flyby.js'
import {Batch,stride} from '../projects/empire-state/models/kit.js'
import {cameraFor} from '../projects/empire-state/cinematography/director.js'
import {matches} from '../projects/empire-state/cinematography/photographs.js'
import {levelView,projectTags,guideCaption} from '../projects/empire-state/cinematography/levels.js'

const close=(a,b,error=.000001)=>assert.ok(Math.abs(a-b)<error,a+' ≠ '+b)
assert.deepEqual(lot.map(v=>Math.round(v/ft)),[425,200])
close(level(1),0)
close(level(6)/ft,75)
close(level(86),deck)
close(deck/ft,1050)
close(summit/ft,1250)
close(plate(61).w*2/ft,185+10/12)
close(plate(61).h*2/ft,133+10/12)
assert.deepEqual(plates.map(p=>p.start),[1,6,21,25,30,72,81,85])
for(const p of plates){
  const grid=axes(p.start)
  assert.ok(grid.every((x,i)=>Math.abs(x)<p.w&&(!i||x>grid[i-1])))
  close(p.parts[0][0],-p.w)
  close(p.parts.at(-1)[1],p.w)
  for(const [i,[a,d,h,bays]] of p.parts.entries()){
    if(i)close(a,p.parts[i-1][1])
    assert.ok(d>a&&h>0&&h<=p.h&&bays>0)
  }
}
for(const f of footings()){
  assert.ok(f.pour+1.7<f.bed&&f.bed<f.col)
  assert.ok(axes(1).includes(f.x)&&lineZ(plate(1),f.x).includes(f.z))
}
assert.equal(opening,410)
assert.equal(Math.floor(end),opening)
assert.ok(clock.duration-clock.onScreen(opening)>3)
assert.equal(dateLabel(0),'March 17, 1930')
assert.equal(dateLabel(day(101)),'January 1, 1931')
assert.equal(dateLabel(end),'May 1, 1931')
assert.equal(clock.duration,198)
assert.equal(timeAt(2),end)
assert.equal(timeAt(-2),0)
for(const [code,n] of [[426,4],[609,20],[614,22],[621,25],[708,32],[726,43],[806,52],[827,66],[903,72],[919,86]]){
  assert.equal(state(day(code)).steel,n)
}
const july=state(day(726))
assert.deepEqual([july.trim,july.stone],[35,29])
assert.deepEqual(levelView(july.t,1).tags.map(tag=>tag.label),['Floor 43','Floor 35','Floor 29'])
assert.match(guideCaption(july.t),/14 floors/)
assert.equal(state(day(508)).concrete,2)
assert.equal(state(day(522)).concrete,6)
assert.equal(state(day(606)).stone,6)
assert.equal(state(day(621)).stone,9)
const sept=state(day(903))
assert.deepEqual([sept.steel,sept.concrete,sept.trim,sept.stone],[72,65,60,51])
assert.equal(state(day(1016)).stone,81)
assert.equal(state(day(1016)).mast,0)
assert.equal(state(day(1119)).mast,1)
assert.equal(state(end).panels,1)
for(const [code] of cues)close(timeAt(clock.pos(day(code))),day(code))
for(const [t,text] of beats)assert.equal(captionAt(t),text)
for(const c of chapters){
  assert.equal(chapterAt(c.t),c)
  assert.ok(prints.some(p=>p.id===c.image))
  assert.ok(statSync('dist/empire-state/chapters/'+(c.i+1)+'.webp').size>1000)
}
const layers=tower()
let prior=layers.map(()=>0)
for(let i=0;i<=end*4;i++){
  const t=i/4,s=state(t)
  close(timeAt(clock.pos(t)),t)
  assert.ok(s.concrete<=s.steel&&s.windows<=s.stone&&s.stone<=s.trim)
  assert.ok(s.trim<6||s.trim<=s.concrete)
  assert.ok(s.panels<=s.mast&&(!s.mast||s.steel===86))
  const count=layers.map(l=>l.count(s))
  assert.ok(count.every((n,k)=>Number.isInteger(n)&&n>=prior[k]))
  prior=count
}
assert.deepEqual(prior,layers.map(l=>l.b.boxes.count))

// The pitch of a derrick changes, while its boom length and the position
// of the running line above each load are fixed. Where a seat is already
// installed it must not move with the next pick.
assert.equal(Math.min(...footings().map(p=>p.bed)),day(401))
assert.ok(footings().some(p=>p.x===bearing.x&&p.z===bearing.z))
assert.ok(basementLift(bearing.bed-.1).base>0)
assert.ok(basementLift(bearing.col-.1).post>0)
assert.equal(basementLift(bearing.bed).base,0)
assert.equal(basementLift(bearing.col).post,0)
for(let t=day(401);t<day(407);t+=.04){
  const {hook,suspended,lifting,base,post}=basementLift(t)
  assert.ok(boomTip([18,-7.55,-10],hook,21)[1]>hook[1])
  if(lifting)assert.ok(base===0&&hook[1]>post-.1)
  if(suspended)assert.ok(hook[1]>base-8.4)
}
// S 336, 338 and 339. The stone clears the plank deck before it swings
// in. The tackle releases on the south pier and the carving stays there.
for(let i=0;i<=160;i++){
  const a=carvedStone(day(1027)+i/80)
  if(a.x<68.4)assert.ok(a.y>=19.19)
  assert.ok(a.hook[1]>a.y+4.5&&a.hook[1]<27.76)
}
assert.equal(carvedStone(day(1027)).y,12.44)
close(carvedStone(day(1028)).y,19.19)
close(carvedStone(end).y,19.19)
close(carvedStone(end).x,65.569)
assert.equal(flight(day(1216)-.001),null)
assert.equal(flight(day(1217)),null)
for(let i=0;i<50;i++){
  const t=day(1216)+i/50
  const {x,y,z}=flight(t)
  assert.ok(Math.hypot(x,z)>125&&y>summit)
  assert.ok(state(t).mast===1&&state(t).panels<.5)
  assert.match(captionAt(t),/blimp/)
}

// The July load ends at the splice, then the line releases. The August load
// must clear the edge of the second platform on its way up.
for(let n=0;n<=240;n++){
  const a=lift(day(724)+n/60)
  const toe=[12,level(41)+1.1,-8]
  const tip=boomTip(toe,a.hook,32)
  close(Math.hypot(...toe.map((v,j)=>tip[j]-v)),32)
  assert.ok(tip[1]>=a.hook[1])
  if(a.release>0){
    close(a.x,pick.x);close(a.y,pick.y);close(a.z,pick.z)
  }
  const relay=load(timeAt((106+n*9/240)/clock.duration))
  const platform=level(52)
  if(relay.y<=platform+.52&&relay.y>platform-4.55)assert.ok(relay.x>40.22)
  const base=[12,level(50)+1.1,8]
  assert.ok(boomTip(base,relay.hook,35)[1]>relay.hook[1])
}
close(lift(day(726)+.88).y,level(43)+.46)
close(pick.y+pick.height,level(45))
// Look through the two meshes along each bolt axis, checking the solid land
// between holes as well. A dark painted spot would fail this test.
for(const width of [.414,pick.width]){
  const mesh=new Mesh(drilled(width))
  for(const x of [-.135,.135])for(const y of [-.06,.06]){
    for(const dx of [0,.019,-.019,.032]){
      const ray=new Raycaster(new Vector3(x+dx,y,1),new Vector3(0,0,-1))
      assert.equal(ray.intersectObject(mesh).length===0,Math.abs(dx)<.025)
    }
  }
}
for(let tick=0;tick<=1000;tick++){
  const t=day(726)+tick/1000,bolt=firstBolt(t)
  if(bolt.push>0){
    close(lift(t).y,pick.y)
    close(bolt.x,-.135)
    close(bolt.y,.18)
    assert.ok(bolt.z>=.26325)
  }
}
close(firstBolt(day(727)).z,.264)
close(load(day(806)).y,level(25)+.54)
close(load(day(827)).y,level(52)+.54)

// July splice. Project the actual glove meshes through each instance matrix,
// including the fingers. Check the full approach and release as well as the
// period when the crew should be touching the moving steel.
const arms=new Batch(),garments=workwear()
const handPlane=pick.width*(flange.center+flange.thickness/2)
const v=new Vector3(),matrix=new Matrix4()
for(let tick=0;tick<=225;tick++){
  const t=day(726)+tick/200,load=lift(t)
  arms.reset()
  crew(arms,state(t))
  // Four flat soles, each fully supported on a different board.
  const boards=new Set(),boxes=arms.boxes.data
  const soles=arms.streams.sole.data
  assert.equal(arms.streams.sole.count,4)
  const bounds=garments.sole.attributes.position
  for(let i=0;i<4*stride;i+=stride){
    for(let j=0;j<arms.boxes.count*stride;j+=stride){
      if(boxes[j+15]!==10)continue
      let supported=true
      for(let k=0;k<bounds.count;k++){
        if(bounds.getY(k)>-.49)continue
        for(const axis of [0,2]){
          const p=soles[i+3+4*axis]+bounds.getX(k)*soles[i+axis]+bounds.getZ(k)*soles[i+8+axis]
          if(2*Math.abs(p-boxes[j+3+4*axis])>boxes[j+5*axis])supported=false
        }
      }
      if(!supported)continue
      close(soles[i+7]-.013,boxes[j+7]+boxes[j+5]/2,.00002)
      boards.add(j)
    }
  }
  assert.equal(boards.size,4)
  const held=load.approach>=.997&&t<=day(726)+.85
  for(const [part,count] of [['glove',4],['finger',20],['forearm',4]]){
    const mesh=garments[part].attributes.position,stream=arms.streams[part]
    assert.equal(stream.count,count)
    const a=stream.data
    for(let i=0;i<count;i++){
      const j=i*stride,edge=i<count/2
      matrix.set(a[j],a[j+4],a[j+8],a[j+3]-load.x,
        a[j+1],a[j+5],a[j+9],a[j+7]-load.y,
        a[j+2],a[j+6],a[j+10],a[j+11]-load.z,0,0,0,1)
      let gap=Infinity
      for(let k=0;k<mesh.count;k++){
        v.fromBufferAttribute(mesh,k).applyMatrix4(matrix)
        // Check the flange, fixed straps and projecting rivets independently.
        const face=edge?-v.x-pick.width/2:v.z-handPlane
        gap=Math.min(gap,face)
        assert.ok(v.y+load.y>pick.y+.24||Math.abs(v.x+load.x-pick.x)>.207||
          Math.abs(v.z+load.z-pick.z)>handPlane+.036,part+' hits strap at '+tick)
        assert.ok(Math.abs(Math.abs(v.x)-.068)>.022||v.z>pick.width/2+.016)
      }
      assert.ok(gap>=0,part+' penetrates steel at '+tick)
      if(part==='forearm')close(Math.hypot(a[j+4],a[j+5],a[j+6]),.29)
      // Thumbs turn inward to avoid the rivets.
      else if(held&&(part==='glove'||i%5!==4))assert.ok(gap<.001,part+' loses contact at '+tick)
    }
  }
}

// Inspect the actual draw streams, including the handoff between crew and
// plant. An independently emitted bolt in either stream must fail this check.
const joint=new Batch(),knees=new SphereGeometry(.5,10,8)
for(let ms=0;ms<=11000;ms+=ms<8400?50:10){
  const t=day(726)+ms/10000,bolt=firstBolt(t)
  joint.reset()
  plant(joint,state(t),false)
  const plantEnd=joint.rods.count*stride
  crew(joint,state(t))
  const rods=joint.rods.data,gloves=joint.streams.glove.data,arm=joint.streams.forearm.data
  const hand=2*stride
  let pieces=0
  for(let j=0;j<joint.rods.count*stride;j+=stride){
    const shank=Math.abs(rods[j+6]-.133)<.00001
    const head=Math.abs(rods[j+6]-.033)<.00001
    if(!(shank||head)||Math.abs(Math.abs(rods[j])-(shank?.038:.068))>.00001)continue
    pieces++
    const origin=new Vector3(rods[j+3],rods[j+7],rods[j+11]+(shank?.0665:-.0165))
    const held=j>=plantEnd
    assert.equal(held,bolt.push<1)
    const support=held?new Vector3(...[0,1,2].map(k=>
      gloves[hand+4*k+3]+.081*gloves[hand+k]+.08*gloves[hand+4+k])):
      new Vector3(pick.x-.135,pick.y+.18,pick.z+.264)
    assert.ok(origin.distanceTo(support)<.00003,'unsupported bolt at '+ms)
    close(origin.z,pick.z+bolt.z,.00001)
  }
  assert.equal(pieces,bolt.fetch===1?2:0)
  if(ms<8500||ms>9990)continue
  const axis=a=>new Vector3().fromArray(a,hand+4).normalize()
  assert.ok(axis(gloves).dot(axis(arm))>0,'folded wrist at '+ms)
  if(ms<8650)continue
  const pose=cameraFor(t,1.6),eye=new Vector3(...pose.eye)
  if(ms===9000){
    // The tip has crossed the outer strap. The exposed shaft still
    // separates the glove from the plate at the judging frame.
    assert.ok(bolt.z-.133<handPlane+.036&&bolt.z>handPlane+.13)
    const line=new Vector3(pick.x+bolt.x,pick.y+bolt.y,pick.z+.32).sub(eye)
    const ray=new Raycaster(eye,line.clone().normalize(),0,line.length())
    for(const name of ['forearm','glove','finger','sleeve','trousers']){
      const stream=joint.streams[name],a=stream.data,mesh=new Mesh(garments[name])
      for(let j=0;j<stream.count*stride;j+=stride){
        mesh.matrixWorld.set(a[j],a[j+4],a[j+8],a[j+3],a[j+1],a[j+5],a[j+9],a[j+7],
          a[j+2],a[j+6],a[j+10],a[j+11],0,0,0,1)
        assert.equal(ray.intersectObject(mesh).length,0,name+' masks bolt')
      }
    }
  }
  for(const x of [-.135,.135]){
    const line=new Vector3(pick.x+x,pick.y-.18,pick.z+.264).sub(eye)
    const ray=new Raycaster(eye,line.clone().normalize(),0,line.length())
    for(const name of ['trousers','round']){
      const stream=joint.streams[name],a=stream.data
      const mesh=new Mesh(name==='round'?knees:garments.trousers)
      for(let j=0;j<stream.count*stride;j+=stride){
        if(Math.abs(a[j+7]-pick.y)>.5)continue
        mesh.matrixWorld.set(a[j],a[j+4],a[j+8],a[j+3],a[j+1],a[j+5],a[j+9],a[j+7],
          a[j+2],a[j+6],a[j+10],a[j+11],0,0,0,1)
        assert.equal(ray.intersectObject(mesh).length,0,'leg masks lower plate at '+ms)
      }
    }
  }
}

// Sample both directions using the same reusable instance buffers. The hash
// includes transforms, actor poses, line endpoints, material IDs and colors.
const moving=new Batch()
function digest(t,frame=false){
  moving.reset()
  action(moving,state(t),frame)
  return hashBatch(moving)
}
function hashBatch(moving){
  const hash=createHash('sha256')
  for(const name of Object.keys(moving.streams).sort()){
    const stream=moving.streams[name]
    if(!stream.count)continue
    const payload=stream.data.subarray(0,stream.count*stride)
    assert.ok(payload.every(Number.isFinite),name)
    hash.update(name).update(payload)
  }
  return hash.digest('hex')
}
const times=[0,bearing.bed-.56,bearing.col-.75,day(407),day(609),day(726)+.23,day(726)+.58,
  day(726)+.93,day(819),day(919)+.52,day(1016),day(1027)+.48,day(1027)+.81,day(1028),day(1119),
  day(1216)+.2,day(1216)+.77,day(113),opening,end,...[30,55,59.75,75,78,82.2,84.8,87,135,159,160,98.45,98.76,99,99.5,99.8,185,188].map(s=>timeAt(s/clock.duration))]
const hashes=times.map(t=>digest(t))
assert.equal(new Set(hashes).size,times.length)
assert.notEqual(digest(times[4],true),hashes[4])
for(let i=times.length-1;i>=0;i--)assert.equal(digest(times[i]),hashes[i])

// F15. Neither the lower stories nor the first setback can be fully enclosed.
const june=state(day(609))
for(const key of ['base','windows','trim','stone']){
  const stream=layers.find(l=>l.key===key),n=stream.count(june)
  if(key==='base'||key==='windows')assert.equal(n,0)
  else assert.ok(n>0&&n<stream.count(state(day(618)))*.2)
}
digest(june.t)
let stock=0,stage=0
for(let i=0;i<moving.boxes.count*stride;i+=stride){
  const a=moving.boxes.data
  if(a[i+7]<level(6)||a[i+7]>level(6)+1.5)continue
  if(a[i+11]<-26&&a[i]>5)stock++
  if(a[i+3]>59&&a[i]===8)stage++
}
assert.ok(stock>=90&&stage===12)
// The April plate is still open. Both deep voids and planked bays must
// survive the switch from the first basement beams to the street floor.
const april=state(timeAt(30/clock.duration))
assert.equal(layers.find(l=>l.key==='concrete').count(april),0)
assert.ok(footings().some(p=>p.col>april.t))
const openPits=footings().filter(p=>p.pour>day(326))
assert.ok(openPits.length>footings().length/3&&openPits.length<footings().length*2/3)
assert.ok(footings().every(p=>p.pour+1.7<=p.bed))
digest(april.t)
let planks=0
for(let j=0;j<moving.boxes.count*stride;j+=stride){
  const a=moving.boxes.data
  if(a[j+15]===10&&Math.abs(a[j+7]-level(0)-.08)<.001)planks++
}
assert.ok(planks>150&&planks<12*21*11)
function storyLens(t,aspect){
  const p=cameraFor(t,aspect),cam=new PerspectiveCamera(p.vertical,aspect,.65,31500)
  cam.position.fromArray(p.eye)
  cam.lookAt(...p.target)
  cam.setViewOffset(aspect,1,(.5-p.fx)*aspect,.5-p.fy,aspect,1)
  cam.updateMatrixWorld()
  return cam
}
for(const aspect of [.46,1.6]){
  // Both the roof datum and the upper steel must survive the return from the detail.
  const mastTime=timeAt(161.1/clock.duration),wide=storyLens(mastTime,aspect)
  const bottom=new Vector3(0,deck,0).project(wide)
  const top=new Vector3(0,deck+state(mastTime).mast*(summit-deck),0).project(wide)
  assert.ok(bottom.y>-.62&&top.y<.81&&top.y-bottom.y>(aspect<1?.85:1))
  for(let tick=820;tick<850;tick++){
    const seconds=tick/10,cam=storyLens(timeAt(seconds/clock.duration),aspect)
    const [x,y,z]=streetPick(seconds)
    const base=y-2.3275
    if(z<28)assert.ok(base>=level(26)+.2-1e-6)
    for(const side of [-1,1]){
      const load=new Vector3(x+side*2.3,base,z).project(cam)
      assert.ok(Math.abs(load.x)<.92&&load.y>-.8&&load.y<.8)
    }
  }
  close(streetPick(85)[1]-2.3275,level(26)+.2)
  const basement=storyLens(april.t,aspect)
  const pivot=[18,-7.55,-10]
  const tip=new Vector3(...boomTip(pivot,[31.8,0,-17.55],21)).project(basement)
  assert.ok(Math.abs(tip.x)<.85&&Math.abs(tip.x-new Vector3(...pivot).project(basement).x)>.29)
  const doors=storyLens(day(305),aspect)
  for(const z of [-3.17,0,3.17])for(const y of [.16,3.42]){
    const corner=new Vector3(65.82,y,z).project(doors)
    assert.ok(Math.abs(corner.x)<.9&&Math.abs(corner.y)<.56)
  }
  for(let frame=9865;frame<10000;frame+=5){
    const seconds=frame/100
    const t=timeAt(seconds/clock.duration),cam=storyLens(t,aspect)
    arms.reset()
    crew(arms,state(t))
    const faces=arms.streams.face.data
    for(const i of [0,stride]){
      const cap=new Vector3(faces[i+3],faces[i+7]+.2,faces[i+11]).project(cam)
      assert.ok(Math.abs(cap.x)<.87&&cap.y<.92,[seconds,aspect,cap.x,cap.y].join(" "))
    }
    const soles=arms.streams.sole.data
    for(let j=0;j<4*stride;j+=stride){
      const pt=new Vector3(soles[j+3],soles[j+7],soles[j+11]).project(cam)
      assert.ok(Math.abs(pt.x)<.84&&pt.y>-.47)
    }
    const plate=new Vector3(pick.x,pick.y-.24,pick.z+.264).project(cam)
    assert.ok(plate.y>-.63)
  }
}
// Dated evidence constrains the plant, not the exact bay coordinates.
close(state(day(1110)).mast*200,130+5/12)
assert.equal(state(day(625)).steel,28)
for(const [date,floor,total] of [[401,null,9],[625,28,5],[826,64,1],[916,82,1]]){
  moving.reset()
  plant(moving,state(day(date)),true)
  const a=moving.boxes.data
  let seats=0
  for(let i=0;i<moving.boxes.count*stride;i+=stride){
    if(Math.abs(a[i]-2.9)<.001&&Math.abs(a[i+10]-2.71)<.001&&
      Math.abs(a[i+7]-.18-(floor?level(floor):-8.65))<.0001)seats++
  }
  if(date===401||date===625)assert.equal(seats,total)
  else assert.ok(seats>=total)
}
// The handle and the worker advance together, then the receiver's palms
// settle on the top of the load. At least one sole bears on the plank.
function spheres(color){
  const {data,count}=moving.streams.round,points=[]
  for(let i=0;i<count*stride;i+=stride){
    if(Math.round(data[i+12]*255)===color)points.push(new Vector3(data[i+3],data[i+7],data[i+11]))
  }
  return points
}
for(let tick=5300;tick<6200;tick+=5){
  const seconds=tick/100,t=timeAt(seconds/clock.duration)
  moving.reset()
  rail(moving,state(t))
  const palms=spheres(0x98),feet=spheres(0x20)
  assert.equal(palms.length,4)
  for(const p of palms.slice(0,2)){
    close(p.x,cartX(seconds)-.865,.00001)
    close(p.y,level(6)+1.1155+.036,.00001)
  }
  if(seconds>=59.75)for(const p of palms.slice(2)){
    close(p.y-.036,level(6)+1.365,.00001)
    assert.ok(Math.abs(p.x-cartX(seconds))<.79)
  }
  close(Math.min(feet[0].y,feet[1].y)-.015,level(6)+.106,.00001)
}
for(const [seconds,count] of [[55,2],[77,6],[79,6],[80.7,6],[159,2],[160,2]]){
  const t=timeAt(seconds/clock.duration),s=state(t)
  moving.reset()
  if(seconds===55)rail(moving,s)
  else if(seconds>=159)crown(moving,s,false)
  else plant(moving,s,false)
  const faces=moving.streams.face
  assert.equal(faces.count,count)
  for(const aspect of [.46,1.6]){
    const cam=storyLens(t,aspect),a=faces.data
    if(seconds>=159){
      const joint=new Vector3(0,deck+52.88,-4.31).project(cam)
      const heads=[0,stride].map(i=>new Vector3(a[i+3],a[i+7],a[i+11]).project(cam))
      assert.ok(Math.abs(joint.y)<.3&&Math.abs(heads[0].x-heads[1].x)>.25)
      assert.ok((heads[0].x-joint.x)*(heads[1].x-joint.x)<0)
    }
    for(let j=0;j<count*stride;j+=stride){
      const pt=new Vector3(a[j+3],a[j+7],a[j+11]).project(cam)
      assert.ok(Math.abs(pt.x)<.91&&Math.abs(pt.y)<.7)
    }
  }
}
// Count the actual limestone streams above the setback in the July 4 view.
const front=state(timeAt(75/clock.duration)),courses=new Set()
for(const layer of layers.filter(l=>l.key==='stone')){
  const data=layer.b.boxes.data
  for(let i=0;i<layer.count(front)*stride;i+=stride){
    if(data[i+15]===7)courses.add(data[i+16])
  }
}
assert.deepEqual([...courses].sort((a,b)=>a-b),Array.from({length:12},(_,i)=>6+i))
assert.equal(layers.find(l=>l.key==='base').count(front),0)
// Sample every masthead and boom tip through the July wide shot.
for(let seconds=70;seconds<77;seconds+=.25){
  const t=timeAt(seconds/clock.duration)
  moving.reset()
  plant(moving,state(t),false)
  for(const aspect of [.46,1.6]){
    const cam=storyLens(t,aspect)
    const a=moving.rods.data
    let heads=0
    for(let j=0;j<moving.rods.count*stride;j+=stride){
      if(![.472,.42].some(width=>Math.abs(a[j]-width)<.0001))continue
      heads++
      const point=new Vector3(a[j+3],a[j+7],a[j+11]).project(cam)
      assert.ok(point.y<.88&&Math.abs(point.x)<1,'derrick clipped at '+seconds)
    }
    assert.equal(heads,10)
  }
}

// Story and archive share the original print's optical center and scale.
assert.equal(moments.length,4)
for(const shot of moments){
  const {key,start,stop,still,ratio}=shot
  assert.equal(momentAt(start).key,key)
  assert.equal(momentAt(stop),null)
  assert.equal(shot.print.code,undefined)
  const m=momentAt(still)
  close(m.u,.65)
  close(m.exposure,1)
  const original=studyCamera(m,ratio,true)
  for(const aspect of [.45,.75,1,1.6,2.4]){
    const {x,y,width,height}=gate(m,aspect)
    const t=timeAt(still/clock.duration)
    const projected=cameraFor(t,aspect)
    close(width*aspect/height,ratio)
    close(projected.zoom,height)
    close(projected.fx,x+width*(original.fx-.5))
    close(projected.fy,y+height*(original.fy-.5))
    assert.equal(cameraFor(t,aspect,'work').moment,undefined)
    assert.equal(cameraFor(t,aspect,'wide').moment,undefined)
  }
  const build=['iron','derrick'].includes(key)?highsteel:portraits
  function seek(f){
    const sample=momentAt(start+f*(stop-start))
    moving.reset()
    build(moving,key,sample.u)
    return hashBatch(moving)
  }
  const samples=[0,.22,.5,.65,.83,.96]
  const poses=samples.map(seek)
  assert.equal(poses[2],poses[3])
  assert.equal(poses[3],poses[4])
  assert.equal(new Set(poses).size,4)
  assert.deepEqual(samples.reverse().map(seek),poses.reverse())
  assert.ok(statSync('dist/empire-state/archive/'+key+'-model.webp').size>10000)
}

for(const aspect of [.45,.75,1,1.6,2.4]){
  for(let s=0;s<=clock.duration;s+=.5){
    for(const mode of ['story','wide','work']){
      const c=cameraFor(timeAt(s/clock.duration),aspect,mode)
      assert.ok(c.vertical>10&&c.vertical<124&&c.fx>0&&c.fx<1&&c.fy>0&&c.fy<1)
      assert.ok([...c.eye,...c.target].every(Number.isFinite))
      assert.ok(Math.hypot(...c.eye.map((v,i)=>v-c.target[i]))>1)
    }
  }
}
for(const [w,h] of [[320,590],[393,852],[770,1000],[1024,768],[1280,800],[760,355]]){
  const camera=new PerspectiveCamera(40,w/h,.65,31500)
  for(let t=0;t<=end;t+=.5){
    const {pose,tags}=levelView(t,w/h)
    camera.fov=pose.vertical
    camera.position.fromArray(pose.eye)
    camera.lookAt(...pose.target)
    camera.setViewOffset(w,h,(.5-pose.fx)*w,(.5-pose.fy)*h,w,h)
    camera.updateMatrixWorld()
    const points=projectTags(tags,camera,w,h)
    assert.ok(tags.length>=1&&tags.length<=3)
    for(const [i,{px,py,x,y}] of points.entries()){
      assert.ok(px>0&&py>0&&py<h&&x>px+40&&x<w&&y>56&&y<h)
      if(i)assert.ok(y-points[i-1].y>=40)
    }
    if(w===320){
      const bounds={top:69,bottom:480,textRight:310,textTop:254}
      const placed=projectTags(tags,camera,w,h,bounds)
      for(const [i,p] of placed.entries()){
        assert.ok(p.y>=bounds.top+29&&p.y<=bounds.textTop-29,'Floor labels clear the player')
        if(i)assert.ok(p.y-placed[i-1].y>=40)
      }
    }
  }
}
// Reproject landmarks onto the uncropped scans, measured in normalized
// image coordinates. Do not accept a centered camera or a stretched print.
const controls={
  june:[[64.77,6,-30.48,451/827,730/950],[64.77,6,30.48,8/827,565/950],[47.7,20,-20.42,487/827,68/950],
    [47.7,20,20.42,208/827,119/950],[47.7,8,-20.42,477/827,529/950],[47.7,13,-20.42,482/827,331/950]],
  october:[[47.7,21,-20.42,326/435,681/950],[28.32,72,20.4,209/435,178/950],[21.3,86,13.4,214/435,67/950]]
}
for(const [id,c] of Object.entries(matches)){
  const {width:w,height:h}=c, photo=prints.find(p=>p.id===id)
  assert.deepEqual([w,h,c.code],[photo.width,photo.height,photo.code])
  const cam=new PerspectiveCamera(c.vertical,w/h,.65,31500)
  cam.position.fromArray(c.eye)
  cam.lookAt(...c.target)
  cam.setViewOffset(w,h,(.5-c.fx)*w,(.5-c.fy)*h,w,h)
  cam.updateMatrixWorld()
  for(const [x,f,z,u,v] of controls[id]){
    const p=new Vector3(x,level(f),z).project(cam)
    close(.5+.5*p.x,u,.02); close(.5-.5*p.y,v,.02)
    if(id==='june'){
      close((.5+.5*p.x-u)*827,0,7)
      close((.5-.5*p.y-v)*950,0,3)
    }
  }
  assert.ok(statSync('dist/empire-state/archive/'+id+'-model.webp').size>10000)
}
const catalogue=await projectCatalogue('empire-state')
const register=readFileSync('projects/empire-state/research/README.md','utf8')
for(const id of ('waldorf letter race april ground seventh thirtieth sixty-first june elevation trades transfer '+
  'commission derrick iron icarus rest mohawk scale report conditions design entrance mast flight dock opening rent').split(' '))
  assert.ok(catalogue.byId.has(id),id)
for(const id of ['shift','three-edges','tenants'])
  assert.ok(catalogue.stories.some(story=>story.id===id && story.sections.length>=3),id)
for(const shot of moments){
  const record=catalogue.records.find(r=>r.scene===shot.key)
  assert.equal(record?.plate,shot.print.id,shot.key)
  assert.ok(record.compare)
}
for(const record of catalogue.records){
  if(record.plate){
    const digest=createHash('sha256').update(readFileSync('dist/'+record.image)).digest('hex')
    assert.ok(register.includes(`| ${record.id} | ${record.image} | ${digest} |`),record.id)
  }else assert.equal(record.access,'Link only',record.id)
  assert.ok(record.note,record.id)
}
assert.equal(catalogue.byId.get('rest').precision,'range')
for(const p of prints){
  // November 1930, p. 644 still needs verification against the journal.
  if(p.id!=='october'){
    const record=catalogue.records.find(r=>r.plate===p.id)
    assert.equal(record?.image,p.src,p.id)
    assert.equal(record.text,p.caption,p.id)
  }
  assert.ok(statSync('dist/'+p.src).size>10000)
  assert.ok(p.credit&&p.url.startsWith('https://'))
}
assert.ok(sources.every(s=>new URL(s[3]).protocol==='https:'))
assert.ok(statSync('dist/empire-state/fallback.mp4').size>100000)
const html=readFileSync('dist/empire-state.html','utf8')
assert.equal(html.match(/fetchpriority="high"/g)?.length,1)
assert.match(html,/<picture>\s*<source type="image\/webp" srcset="empire-state\/title.webp">\s*<img src="empire-state\/title.jpg"[^>]*fetchpriority="high">/)
assert.ok(statSync('dist/empire-state/title.webp').size<statSync('dist/empire-state/title.jpg').size)
// Walk static imports including sound cues, which share lift timing with the model.
const eager=new Set([new URL('../dist/projects/empire-state/interface/app.js',import.meta.url).href])
for(const url of eager){
  assert.doesNotMatch(url,/\/(?:engine\/renderer|empire-state\/models)\/|\/cinematography\/(?:director|studies)\.js$/)
  const src=readFileSync(new URL(url),'utf8')
  for(const [,path] of src.matchAll(/\b(?:from|import)\s*['"](\.\.?\/[^'"]+\.js)['"]/g))eager.add(new URL(path,url).href)
}
assert.match(readFileSync('dist/built.js','utf8'),/['"]Empire State\|Building['"],\s*['"]empire-state\.html['"]/)
console.log('Passed Empire State dimensions, trade sequence, hoist clearance, glove contact, reverse playback, floor guides, Hine portraits, camera fits and archive')
