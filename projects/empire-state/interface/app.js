import {clock,day,end,opening,dateLabel,timeAt} from '../construction/timeline.js'
import {chapterAt,captionAt,chapters} from '../research/history.js'
import {clamp} from '../research/survey.js'
import {$,icons,label} from './icons.js'
import {guideCaption} from '../cinematography/levels.js'
import {stage} from './stage.js'
import {sound} from './audio.js'
import {exhibits} from './archive.js'

icons()
const scene=stage(returnToFilm)
const {duration}=clock,root=document.body,seek=$('seek')
const appearance=window.matchMedia('(prefers-reduced-motion: reduce)')
let seconds=0,running=false,intro=true,mode='story',angle=0,zoom=1,frame=false
let last=0,target=null,raf=0,speed=1,notice,previousChapter=-1,previousDate,previousCaption
const at=()=>timeAt(seconds/duration)
const hasDialog=()=>!!document.querySelector('dialog[open]')
const exhibit=exhibits({getTime:at,exitTitle:home,openDate(t,guide=false){
  cutaway(false,false)
  camera(guide&&scene.live?'guide':'story',false)
  go(clock.onScreen(t))
},pause})
const interactive=evt=>evt.target.closest?.('button,a,input,dialog')
const format=n=>String(n).padStart(2,'0')
$('duration').textContent=Math.floor(duration/60)+':'+format(duration%60)
$('markers').innerHTML=chapters.map(c=>'<b style="left:'+100*clock.pos(c.t)+'%"></b>').join('')
const months=[[0,'Mar 1930'],[33,'Apr'],[day(601),'Jun'],[day(706),'Jul'],[day(806),'Aug'],[day(922),'Sep'],[day(1101),'Nov'],[day(113),'Jan 1931'],[end,'May 1931']]
$('months').innerHTML=months.map(([t,title],i)=>'<span class="'+(i%2?'sparse':'')+'" style="left:'+100*clock.pos(t)+'%">'+title+'</span>').join('')
if(matchMedia('(pointer:coarse)').matches)$('scroll').querySelector('span').textContent='Swipe to explore'
function hint(text){
  clearTimeout(notice)
  $('hint').textContent=text
  $('hint').hidden=false
  notice=setTimeout(()=>{$('hint').hidden=true},2400)
}
function schedule(){
  if(!raf)raf=requestAnimationFrame(animate)
}
function animate(now){
  raf=0
  const dt=last?Math.min(.125,(now-last)/1000):0
  last=now
  if(running&&scene.ready){
    seconds=Math.min(duration,seconds+dt*speed)
    if(seconds>=duration)running=false
  }else if(target!==null){
    const step=appearance.matches?1:1-Math.exp(-dt*17)
    seconds+=(target-seconds)*step
    if(Math.abs(seconds-target)<.006){seconds=target;target=null}
  }
  draw()
  if(running||target!==null)schedule()
  else last=0
}
function playIcon(){
  const text=running?'Pause':seconds>=duration?'Replay':'Play'
  if($('play').title!==text)label('play',text,text.toLowerCase())
}
function draw(){
  const t=at(),c=chapterAt(t)
  const value=Math.round(seconds/duration*100000)
  seek.value=value
  $('scrub').style.setProperty('--p',value/1000+'%')
  if(c.i!==previousChapter){
    $('heading').textContent=c.name
    $('stamp').textContent='Chapter '+format(c.i+1)+' / '+format(chapters.length)
    $('next').disabled=c.i===chapters.length-1
    $('compare').hidden=![2,3,6,7].includes(c.i)
    previousChapter=c.i
  }
  const guide=mode==='guide'
  $('levelButton').hidden=!guide&&![4,5].includes(c.i)
  const caption=guide?guideCaption(t):captionAt(t)
  if(caption!==previousCaption){$('caption').textContent=caption;previousCaption=caption}
  if(previousDate!==Math.floor(t)){
    previousDate=Math.floor(t)
    $('heading').textContent=t>=opening?'Opening day':t>=day(1027)&&t<day(1111)?'The stone eagles':
      previousDate===day(1216)?'A port in the sky':c.name
    $('date').textContent=dateLabel(t,innerWidth<=760)
    seek.setAttribute('aria-valuetext',dateLabel(t)+' · '+c.name)
  }
  playIcon()
  scene.draw({t,chapter:c.i,running,speed,mode,angle,zoom,frame})
  sound.update(seconds,running&&scene.ready&&!document.hidden,mode==='wide'||mode==='guide'?.38:1)
}
function pause(paint=true){
  running=false
  sound.update(seconds,false)
  target=null
  last=0
  if(raf)cancelAnimationFrame(raf)
  raf=0
  if(!intro&&paint)draw()
}
function titleMode(on){
  intro=on;root.classList.toggle('title',on)
  $('story').hidden=$('controls').hidden=on
  $('intro').hidden=!on
  $('hint').hidden=true
  $('tip').hidden=true
  if(on){clean(false);camera('story',false);cutaway(false,false)}
}
function home(){
  pause()
  seconds=0
  titleMode(true)
  draw()
  $('begin').focus({preventScroll:true})
}
function go(sec,play=false){
  pause(false)
  if(intro)titleMode(false)
  seconds=clamp(sec,0,duration)
  running=play
  draw()
  if(play)schedule()
}
function toggle(){
  if(running){pause();return}
  const start=intro||seconds>=duration?0:seconds
  const focus=$('begin')===document.activeElement
  go(start,true)
  if(focus)$('play').focus({preventScroll:true})
}
function shift(delta){
  if(!delta)return
  if(intro&&delta<0)return
  if(intro)titleMode(false)
  if(running)pause()
  target=clamp((target??seconds)+delta,0,duration)
  schedule()
}
function skip(direction){
  const next=chapters.find(c=>clock.onScreen(c.t)>seconds+.04)
  const prev=chapters.findLast(c=>clock.onScreen(c.t)<seconds-.85)
  if(direction<0&&!prev){home();return}
  go(clock.onScreen((direction>0?next:prev)?.t??end),running)
}
$('begin').onclick=$('play').onclick=toggle
$('scroll').onclick=()=>{go(0);$('play').focus({preventScroll:true})}
$('prev').onclick=()=>skip(-1)
$('next').onclick=()=>skip(1)
$('home').onclick=home
for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>exhibit.open(b.dataset.panel)
$('compare').onclick=()=>exhibit.item(chapterAt(at()).i<6?'june':'october')
$('speed').onclick=()=>{
  const rates=[.5,1,1.5,2]
  speed=rates[(rates.indexOf(speed)+1)%rates.length]
  $('speed').textContent=speed+'×'
  label('speed','Playback speed '+speed+'×')
  draw()
}
$('sound').hidden=!(window.AudioContext||window.webkitAudioContext)
$('sound').onclick=()=>{
  try{
    const on=sound.toggle()
    $('sound').setAttribute('aria-pressed',on)
    label('sound',on?'Mute sound':'Enable sound',on?'sound':'mute')
    if(!running)hint(on?'Sound on during playback':'Sound off')
  }catch{hint('Sound is unavailable in this browser.')}
}
function clean(on){
  root.classList.toggle('clean',on)
  $('restore').hidden=!on
  $('clean').setAttribute('aria-pressed',on)
  if(on)menu(false)
}
$('clean').onclick=()=>clean(true)
$('restore').onclick=()=>clean(false)
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{hint('Fullscreen is unavailable here.')}
}
document.addEventListener('fullscreenchange',()=>{
  const active=!!document.fullscreenElement
  label('full',active?'Exit fullscreen':'Enter fullscreen',active?'shrink':'expand')
})
function menu(open){
  $('angles').hidden=!open
  $('view').setAttribute('aria-expanded',open)
}
function camera(name,paint=true){
  mode=name;angle=0;zoom=1
  menu(false)
  const manual=mode==='wide'||mode==='work'
  root.classList.toggle('orbit',manual)
  root.classList.toggle('guide',mode==='guide')
  $('levels').hidden=mode!=='guide'
  $('orientation').hidden=!manual
  $('levelButton').querySelector('span').textContent=mode==='guide'?'Story view':'Floor guide'
  for(const b of $('angles').querySelectorAll('button')){
    b.classList.toggle('active',b.dataset.camera===mode)
    if(b.classList.contains('active')){
      $('view').querySelector('span').textContent=b.textContent
      label('view','Change camera · '+b.textContent)
    }
  }
  if(paint)draw()
}
function cutaway(on,paint=true){
  frame=on
  $('frame').setAttribute('aria-pressed',frame)
  label('frame',frame?'Restore exterior':'Show steel frame')
  $('frame').querySelector('span').textContent=frame?'Show exterior':'Steel frame'
  // A wide view keeps the structural layers visible, even in a close shot.
  if(frame&&(mode==='story'||mode==='guide'))camera('wide',false)
  if(paint)draw()
}
function returnToFilm(){
  // A lost GL context may have been showing the cutaway, orbit or labels.
  // Keep the time but switch the controls and caption to match the film.
  cutaway(false,false)
  camera('story',false)
  if(!intro)draw()
}
function orbit(turn,resize=1){
  if(intro||!scene.live)return
  if(mode==='story'||mode==='guide')camera('wide',false)
  angle+=turn
  zoom=clamp(zoom*resize,.63,1.63)
  draw()
}
$('levelButton').onclick=()=>{
  cutaway(false,false)
  camera(mode==='guide'?'story':'guide')
}
$('frame').onclick=()=>cutaway(!frame)
$('view').onclick=()=>menu($('angles').hidden)
for(const b of $('angles').querySelectorAll('button'))b.onclick=()=>{
  if(['story','guide'].includes(b.dataset.camera))cutaway(false,false)
  camera(b.dataset.camera)
  $('view').focus({preventScroll:true})
}
$('turnLeft').onclick=()=>orbit(-Math.PI/8)
$('turnRight').onclick=()=>orbit(Math.PI/8)
$('zoomIn').onclick=()=>orbit(0,.84)
$('zoomOut').onclick=()=>orbit(0,1.19)
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#cameras'))menu(false)
})
camera('story',false)
function fraction(e){
  const {left,width}=seek.getBoundingClientRect()
  return clamp((e.clientX-left)/width)
}
function tooltip(e){
  if(running||e.pointerType==='touch')return
  const pos=fraction(e)
  const tip=$('tip')
  tip.hidden=false
  const t=timeAt(pos)
  tip.textContent=dateLabel(t,true)+' · '+chapterAt(t).name
  const half=tip.offsetWidth/2
  tip.style.left=clamp(pos*seek.clientWidth,half,seek.clientWidth-half)+'px'
}
seek.oninput=()=>go(Number(seek.value)/100000*duration)
seek.onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  seek.focus({preventScroll:true})
  seek.setPointerCapture(e.pointerId)
  go(fraction(e)*duration)
}
seek.onpointermove=e=>{
  if(seek.hasPointerCapture(e.pointerId))go(fraction(e)*duration)
  tooltip(e)
}
seek.onpointercancel=seek.onpointerleave=seek.onpointerup=()=>{$('tip').hidden=true}
$('stage').addEventListener('wheel',e=>{
  if(hasDialog()||e.ctrlKey)return
  e.preventDefault()
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY)&&root.classList.contains('orbit'))orbit(e.deltaX*.0032)
  else shift(clamp((e.deltaY||e.deltaX)*(e.deltaMode===1?.64:e.deltaMode===2?9:.021),-14,14))
},{passive:false})
let drag
const surface=$('surface')
surface.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return
  drag={x:e.clientX,y:e.clientY,axis:null,id:e.pointerId,menuWasOpen:!$('angles').hidden}
  surface.setPointerCapture(e.pointerId)
}
surface.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.axis){
    if(Math.hypot(dx,dy)<5)return
    drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
  }
  drag.x=e.clientX;drag.y=e.clientY
  if(drag.axis==='x'&&root.classList.contains('orbit'))orbit(dx/innerWidth*4.8)
  else shift((drag.axis==='x'?dx/innerWidth:-dy/innerHeight)*37)
}
surface.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.axis&&!intro&&!drag.menuWasOpen){
    if(root.classList.contains('clean'))clean(false)
    else if($('angles').hidden)toggle()
  }
  drag=null
}
surface.onpointercancel=()=>{drag=null}
document.addEventListener('keydown',e=>{
  if(hasDialog()||e.metaKey||e.altKey||e.ctrlKey)return
  const k=e.key
  if(k==='Escape'){clean(false);menu(false);return}
  if(k==='Tab'){if(!intro)clean(false);return}
  if(k===' '&&interactive(e)&&e.target!==seek)return
  if(k===' '||k.toLowerCase()==='k')toggle()
  else if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k)){
    const forward=k==='ArrowRight'||k==='ArrowUp'
    if(e.shiftKey)skip(forward?1:-1)
    else go(seconds+(forward?1:-1)*(e.target===seek?.55:3))
  }else if(k==='Home')go(0)
  else if(k==='End')go(duration)
  else if(k.toLowerCase()==='h'&&!intro)clean(!root.classList.contains('clean'))
  else if(k.toLowerCase()==='m'&&!e.repeat&&!$('sound').hidden)$('sound').click()
  else if(k.toLowerCase()==='f'&&!$('full').hidden)$('full').click()
  else if(k.toLowerCase()==='c')exhibit.open('chapters')
  else if(k.toLowerCase()==='a')exhibit.open('archive')
  else return
  e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('resize',()=>{previousDate=null;if(!intro)draw()})
// Keep the illustrated title and navigation available while WebGL warms up.
const prepare=()=>scene.prepare().then(followLink)
if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:340})
else setTimeout(prepare,60)

// Stable editorial links can open a paused shot or an archive item. The
// player leaves normal scrolling out of browser history.
function followLink(){
  const link=new URLSearchParams(location.hash.slice(1))
  const time=Number(link.get('t'))
  const name=link.get('view')
  if(link.has('t')&&Number.isFinite(time)){
    cutaway(false,false)
    camera(['wide','work','guide'].includes(name)&&scene.live?name:'story',false)
    go(time)
  }
  if(link.has('archive'))exhibit.item(link.get('archive'))
}
window.addEventListener('hashchange',followLink)
