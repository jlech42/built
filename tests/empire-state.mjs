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
import {Matrix4,PerspectiveCamera,Vector3} from '../engine/renderer/three.js'
import {clock,cues,end,opening,day,dateLabel,state,timeAt} from '../projects/empire-state/construction/timeline.js'
import {ft,lot,deck,summit,level,plates,plate} from '../projects/empire-state/research/survey.js'
import {chapters,chapterAt,beats,captionAt} from '../projects/empire-state/research/history.js'
import {prints,sources} from '../projects/empire-state/research/archive.js'
import {lift,load,boomTip,basementLift,bearing} from '../projects/empire-state/construction/rigging.js'
import {carvedStone} from '../projects/empire-state/construction/avenue.js'
import {footings} from '../projects/empire-state/construction/site.js'
import {axes,lineZ,pick,flange,tower} from '../projects/empire-state/construction/frame.js'
import {crew,workwear} from '../projects/empire-state/models/crew.js'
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
close(lift(day(726)+.88).y,level(43))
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
        // Check the flange, widened shoe and projecting rivets independently.
        const face=edge?-v.x-pick.width/2:v.z-handPlane
        gap=Math.min(gap,face)
        assert.ok(v.y>.275||Math.abs(v.x)>.245||Math.abs(v.z)>.2425)
        assert.ok(Math.abs(Math.abs(v.x)-.068)>.022||v.z>pick.width/2+.016)
      }
      assert.ok(gap>=0,part+' penetrates steel at '+tick)
      if(part==='forearm')close(Math.hypot(a[j+4],a[j+5],a[j+6]),.29)
      // Thumbs turn inward to avoid the rivets.
      else if(held&&(part==='glove'||i%5!==4))assert.ok(gap<.001,part+' loses contact at '+tick)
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
  day(1216)+.2,day(1216)+.77,day(113),opening,end]
const hashes=times.map(t=>digest(t))
assert.equal(new Set(hashes).size,times.length)
assert.notEqual(digest(times[4],true),hashes[4])
for(let i=times.length-1;i>=0;i--)assert.equal(digest(times[i]),hashes[i])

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
  june:[[64.77,6,-30.48,451/827,730/950],[64.77,6,30.48,8/827,565/950],[47.7,20,-20.42,487/827,68/950]],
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
assert.match(readFileSync('dist/built.js','utf8'),/['"]Empire State\|Building['"],\s*['"]empire-state\.html['"]/)
console.log('Passed Empire State dimensions, trade sequence, hoist clearance, glove contact, reverse playback, floor guides, Hine portraits, camera fits and archive')
