import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {frameDate,snap} from '../engine/interface/timeline.js'
import {bindRange} from '../engine/interface/range.js'
import {rewindCue} from '../engine/interface/input.js'
import {rememberReading} from '../engine/interface/exhibits.js'
import {timecode} from '../engine/interface/ui.js'
import {chapters as bridge} from '../projects/golden-gate/research/history.js'
import {chapters as tower} from '../projects/empire-state/research/history.js'
import {chapters as statue} from '../projects/statue-of-liberty/construction/sequence.js'

assert.equal(timecode(60-.000000001),'1:00')
assert.equal(timecode(59.9),'0:59')
assert.equal(timecode(66.7),'1:06')

// The magnetic zone must leave every interval reachable, even when two
// chapters are only a few CSS pixels apart on a phone.
{
  const chapters=[0,.15,.5,.513,.99].map(p=>({p}))
  for(const radius of [5/349,3/1290]){
    for(const sign of [-1,1])assert.equal(snap(.15+sign*radius*.75,chapters,radius),.15)
    assert.equal(snap(.4,chapters,radius),.4)
    const positions=Array.from({length:10001},(_,i)=>snap(i/10000,chapters,radius))
    assert.equal(positions[0],0)
    assert.equal(positions.at(-1),1)
    for(let i=1;i<positions.length;i++){
      const delta=positions[i]-positions[i-1]
      assert.ok(delta>=0&&delta<=.000201,'No reversal or jump at a chapter')
    }
    assert.ok(positions.some(p=>p>.5&&p<.513))
    for(let i=10000;i>=0;i--)assert.equal(snap(i/10000,chapters,radius),positions[i])
  }
  const info={date:'Paris · 1881–83'}
  assert.equal(frameDate(info),info.date)
  assert.equal(frameDate(info,{print:{date:'1930'}}),'1930 · Exact day unknown')
}

// Exercise capture and cancellation separately from native input events.
{
  let captured=false,leaves=0,value
  const events=[]
  const track={
    setPointerCapture(){captured=true},hasPointerCapture(){return captured},
    releasePointerCapture(){captured=false}
  }
  const input={parentElement:track,focus(){},getBoundingClientRect:()=>({left:10,width:400})}
  bindRange(input,{change:v=>{value=v},preview:(...args)=>events.push(args),leave:()=>leaves++})
  const touch={pointerId:1,isPrimary:true,button:0,clientX:110,pointerType:'touch',preventDefault(){}}
  track.onpointermove({...touch,pointerType:'mouse'})
  track.onpointerdown(touch)
  track.onpointerleave(touch)
  assert.equal(leaves,0)
  track.onpointermove({...touch,clientX:450})
  track.onpointercancel(touch)
  track.onpointermove(touch)
  assert.deepEqual(events,[[.25,false,400,'mouse'],[.25,true,400,'touch'],[1,true,400,'touch']])
  assert.equal(leaves,1)
  assert.equal(captured,false)
  input.value='50001'
  input.oninput()
  assert.equal(value,50001)
}
console.log('Passed pointer previews, drag cancellation, chapter snapping and historical date precision')

// Until a replacement image loads, only the original essay has the full scroll range.
{
  const essay={},heading={textContent:'Field notes'},back={setAttribute(){}}
  const article={
    firstElementChild:essay,
    replaceChildren(child){this.firstElementChild=child},
    querySelector(){return {focus(){}}}
  }
  const sheet={
    offset:240,
    set scrollTop(value){this.offset=article.firstElementChild===essay?value:0},
    get scrollTop(){return this.offset}
  }
  const restore=rememberReading(sheet,article,heading,back)
  article.replaceChildren({})
  heading.textContent='Sources and credits'
  sheet.scrollTop=0
  restore()
  assert.equal(heading.textContent,'Field notes')
  assert.equal(sheet.scrollTop,240)
}

const events=new EventTarget(),node={textContent:''}
let seen=false
const storage=()=>({getItem:()=>seen,setItem:()=>{seen=true}})
const fresh=()=>rewindCue(node,events,storage)
const cue=fresh()
cue.start(false)
assert.ok(4-cue.offset(4,false)<2.5)
assert.match(node.textContent,/Drag/)
events.dispatchEvent(new Event('pointerdown'))
assert.equal(node.textContent,'')
assert.equal(cue.offset(4,false),0)
for(const next of [fresh(),rewindCue(node,events,()=>{throw Error('blocked')})]){
  next.start(false)
  assert.equal(next.active,false)
}
seen=false
const keyboard=fresh()
keyboard.start(true)
assert.equal(keyboard.offset(4,true),0)
assert.match(node.textContent,/arrow/)
assert.equal(keyboard.offset(5.5,false),0)
assert.equal(node.textContent,'')
seen=false
fresh().dismiss()
assert.ok(seen)

for(const [slug,chapters] of [
  ['golden-gate',bridge],['empire-state',tower],['statue-of-liberty',statue]
]){
  const page=readFileSync('dist/'+slug+'.html','utf8')
  assert.doesNotMatch(page,/<!-- player:|data-icon=|d="undefined"/,slug)
  const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1])
  assert.equal(new Set(ids).size,ids.length,'Duplicate id in '+slug)
  const ending=page.match(/<section id="ending"[^>]* hidden>([\s\S]*?)<\/section>/)?.[1]
  assert.match(ending,/data-panel="archive"[^>]*>.*Explore the archive/)
  assert.match(ending,/href="\.\/#collection">Watch another reconstruction/)
  assert.match(page,/id="recovery"[^>]* hidden>.*id="retry".*data-panel="archive".*Open archive/)
  assert.match(ending,/id="replay">.*Replay/)
  for(const id of ['stage','back','chapters','archive','begin','play','speed','view','seek','when','rewind','motion','recovery','sheet','collection','divider','attribution','jump']){
    assert.ok(ids.includes(id),slug+' lacks '+id)
  }
  for(const [,id] of page.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)){
    assert.ok(ids.includes(id),slug+' lacks accessible target '+id)
  }
  for(let i=1;i<=chapters.length;i++){
    assert.ok(statSync('dist/'+slug+'/chapters/'+i+'.webp').size)
  }
}
console.log('Passed shared player markup, chapter images and timestamps')

// Drive the real player with a controllable clock and a scene whose setup
// can stall. No GPU, network, real timers or browser required.
async function playerChecks(){
  const {player}=await import('../engine/interface/player.js')
  const nodes=new Map(),frames=new Map(),timers=new Map(),listeners=new Map()
  let serial=0,time=100,focus,draw,wake,resolve,reloads=0
  const prepared=new Promise(done=>{resolve=done})
  const get=id=>{
    if(nodes.has(id))return nodes.get(id)
    const attrs=new Map(),classes=new Set()
    const node=Object.assign(new EventTarget(),{
      id,hidden:['ending','motion','recovery'].includes(id),textContent:'',children:[],
      classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
        toggle(k,on){if(on)classes.add(k);else classes.delete(k)}},
      style:{setProperty(){}},before(){},append(child){this.children.push(child)},
      setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k),hasAttribute:k=>attrs.has(k),
      querySelectorAll:()=>[],contains:()=>false,
      querySelector:s=>s.includes('#stage :focus')?focus:s==='i'||s==='span'?get(id+s):null,
      closest:s=>s.includes('textarea')&&id!=='body'?node:null,
      focus(){focus=node},blur(){focus=null},click(){this.onclick?.()},
      getBoundingClientRect:()=>({left:0,width:1000}),offsetWidth:44
    })
    nodes.set(id,node)
    return node
  }
  const doc={
    body:get('body'),get activeElement(){return focus||this.body},
    getElementById:get,createElement:()=>get('button'+serial++),
    querySelector:()=>null,querySelectorAll:()=>[],fonts:{ready:Promise.resolve()},
    addEventListener(key,fn){if(!listeners.has(key))listeners.set(key,[]);listeners.get(key).push(fn)}
  }
  function send(type,props={}){
    let prevented=false
    const e={target:doc.activeElement,preventDefault(){prevented=true},...props}
    for(const fn of listeners.get(type)||[])fn(e)
    return prevented
  }
  const key=(key,shiftKey=false)=>send('keydown',{key,shiftKey})
  const reduce=new EventTarget()
  const globals={
    document:doc,window:new EventTarget(),location:{hash:'',search:'',reload(){reloads++}},
    Image:class{style={}},
    ResizeObserver:class{observe(){}},matchMedia:q=>q.includes('reduced-motion')?reduce:new EventTarget(),
    requestAnimationFrame(fn){frames.set(++serial,fn);return serial},
    cancelAnimationFrame:id=>frames.delete(id),
    setTimeout(fn,delay){timers.set(++serial,{fn,delay});return serial},
    clearTimeout:id=>timers.delete(id)
  }
  const old=new Map(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
  function run(delay){
    for(const [id,t] of [...timers])if(t.delay===delay){timers.delete(id);t.fn()}
  }
  function tick(){
    assert.equal(frames.size,1,'Exactly one pending frame')
    const [id,fn]=frames.entries().next().value
    frames.delete(id)
    fn(time+=50)
  }
  const world=get('world'),seek=get('seek'),motion=get('motion')
  seek.max=100000
  seek.parentElement=get('scrub')
  get('divider').parentElement=get('guide')
  const lose=()=>{
    const e=new Event('webglcontextlost',{cancelable:true})
    world.dispatchEvent(e)
    assert.ok(e.defaultPrevented,'Loss handler installed before prepare')
    run(0)
  }
  const restore=()=>{world.dispatchEvent(new Event('webglcontextrestored'));run(0)}
  const scene={
    titleDuration:16,ready:true,
    prepare(refresh){wake=refresh;lose();return prepared},
    draw(state){draw=state}
  }
  try{
    Object.assign(globalThis,globals)
    player({scene,duration:100,sound:{update(){}},archive:{items:[]},views:[],layer:{id:'layer',icon:'frame'},
      chapters:[{p:0,name:'Start'},{p:.5,name:'Middle'}],marks:[[0,'A'],[.5,'B'],[1,'C']],
      describe:()=>({date:'March 1937',caption:'Caption'})})
    assert.equal(frames.size,0)
    assert.ok(get('recovery').hidden)
    assert.equal([...timers.values()].filter(t=>t.delay===10000).length,1)
    run(10000)
    assert.ok(!get('recovery').hidden)
    get('retry').click()
    assert.equal(reloads,1)
    resolve()
    await prepared
    assert.equal(frames.size,0,'Preparation cannot override context loss')
    assert.ok(motion.hidden)
    restore()
    assert.ok(get('recovery').hidden&&!motion.hidden)
    assert.equal(motion.textContent,'Pause motion')
    tick();tick()
    assert.ok(draw.titleTime>0)
    const held=draw.titleTime
    motion.click()
    assert.equal(motion.textContent,'Resume motion')
    if(frames.size)tick()
    assert.equal(draw.titleTime,held)
    assert.equal(frames.size,0)
    motion.click()
    tick();tick()
    assert.ok(draw.titleTime>held)
    reduce.matches=true
    reduce.dispatchEvent(new Event('change'))
    assert.ok(motion.hidden)
    assert.equal(frames.size,0)
    get('begin').click()
    tick();tick()
    send('pointermove',{movementX:2})
    run(2400)
    assert.equal(focus,get('play'))
    assert.ok(!doc.body.classList.contains('watching'))
    focus=null
    send('pointermove',{movementX:2})
    run(2400)
    assert.ok(doc.body.classList.contains('watching'),'Unfocused playback can still hide the controls')
    send('keydown',{key:'Tab'})
    assert.ok(!doc.body.classList.contains('watching'))
    const heldAt=draw.p
    lose()
    assert.equal(frames.size,0)
    run(10000)
    assert.ok(!get('recovery').hidden)
    restore();wake()
    tick()
    assert.equal(draw.p,heldAt,'No jump after restore')
    scene.ready=false
    tick()
    assert.equal(frames.size,0,'No buffering poll')
    scene.ready=true
    wake();wake()
    tick()
    seek.value=40000
    seek.oninput()
    assert.equal(draw.p,.4)
    assert.equal(frames.size,0)
    for(const node of [get('play'),get('textarea'),seek]){
      node.focus()
      for(const letter of ' kmhfac')assert.equal(key(letter),false)
    }
    key('Home')
    assert.equal(draw.p,0)
    key('ArrowLeft')
    assert.equal(draw.intro,false)
    key('ArrowRight')
    assert.equal(draw.p,.005)
    key('ArrowRight',true)
    assert.equal(draw.p,.5)
    key('End')
    assert.equal(draw.p,1)
    const mark=get('months').children[1]
    mark.focus();mark.click()
    assert.equal(focus,seek)
    assert.equal(draw.p,.5)
    seek.blur()
    get('stage').setAttribute('data-quiet','')
    assert.equal(key('k'),false)
    await studyChecks(doc,get)
  }finally{
    for(const [k,v] of old)if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]
  }
}
async function studyChecks(doc,get){
  doc.createElementNS=doc.createElement
  get('levels').querySelector=()=>get('svg')
  get('plate').replaceChildren=()=>{}
  get('model').getContext=()=>null
  doc.body.classList.add('title') // keep recording requests offline
  Object.assign(get('stage'),{clientWidth:390,clientHeight:844})
  const {stage}=await import('../projects/empire-state/interface/stage.js')
  const {timeAt,clock}=await import('../projects/empire-state/construction/timeline.js')
  const {moments,momentAt,gate}=await import('../projects/empire-state/cinematography/moments.js')
  const host=get('stage'),plate=get('plate')
  let edge
  host.style.setProperty=(key,value)=>{if(key==='--study-edge')edge=parseFloat(value)/100}
  for(const [w,h] of [[700,636],[700,637],[800,600],[900,700],[1024,768],[1280,800],
    [1440,1100],[1440,900],[390,844]]){
    Object.assign(host,{clientWidth:w,clientHeight:h})
    const view=stage(()=>{}),aspect=w/h
    for(const {start,stop} of moments){
      for(const fraction of [0,.25,.4,.49,.55,.65,.9,.95,.4]){
        const seconds=start+(stop-start)*fraction
        view.draw({t:timeAt(seconds/clock.duration),mode:'story'})
        const m=momentAt(seconds),g=gate(m,aspect)
        const [left,top,width,height]=['left','top','width','height'].map(k=>parseFloat(plate.style[k])/100)
        const label=w+'×'+h+' at '+seconds
        const unchanged=w===390||w===1440&&h===900
        if(unchanged)assert.equal(edge,1,label)
        else if(aspect>1.1)assert.ok(edge>=.33&&left>=edge-1e-8,label)
        else assert.ok(edge<=.55&&top+height<=edge+1e-8,label)
        // The photograph must still coincide with the model during the dissolve.
        if(unchanged||m.exposure>0){
          assert.ok(Math.abs(left+width/2-g.x)+Math.abs(top+height/2-g.y)+
            Math.abs(width-g.width)+Math.abs(height-g.height)<1e-7,label)
        }
      }
    }
  }
  const scene=stage(()=>{}),world=get('world')
  for(const mode of ['before preparation','video','still']){
    if(mode==='video'){
      await scene.prepare()
      world.children.at(-1).readyState=0
    }
    if(mode==='still')world.children.at(-1).dispatchEvent(new Event('error'))
    for(const seconds of [87,103,126,136,139,136,126,103,87,84]){
      scene.draw({t:timeAt(seconds/clock.duration),mode:'story',chapter:1,running:false})
      const active=seconds!==84&&seconds!==139
      assert.equal(!get('plate').hidden,active)
      for(const key of ['left','top','width','height'])assert.ok(!world.style[key],mode+' at '+seconds)
      if(mode!=='before preparation')assert.equal(!!world.children.at(-1).style.width,active)
    }
  }
}
const styles=readFileSync('dist/player.css','utf8')
const exhibitsCSS=readFileSync('dist/exhibits.css','utf8')
// The camera and Hine print already share a gate. A second transform at
// full iris crops the live canvas (390px became 421.2px at #t=87).
assert.doesNotMatch(styles,/[^{}]*#(?:world|plate)\b[^{}]*\{[^{}]*(?:transform|scale|translate|zoom)\s*:/)
assert.ok(styles.includes('max-width:calc(var(--study-edge) - var(--pad) - 16px)'))
assert.ok(styles.includes('max-height:calc(100% - var(--study-edge) - var(--base) - var(--offset) - 12px)'))
assert.match(styles,/@media\(any-pointer:coarse\)\s*\{\s*button,a\{min-width:44px!important;min-height:44px!important/)
assert.doesNotMatch(styles,/#stage\{[^}]*touch-action:none/)
assert.match(styles,/#surface\{[^}]*pinch-zoom/)
assert.match(styles,/#story,#ending\{[^}]*overflow:auto;overflow-wrap:anywhere/)
assert.match(styles,/prefers-reduced-motion:reduce[^}]+animation:none!important;transition:none!important/)
assert.match(exhibitsCSS,/#guide\{height:calc\(100% - 56px\)/)
await playerChecks()
console.log('Passed context loss, stalled load, title motion, focus and slider keyboard checks')
