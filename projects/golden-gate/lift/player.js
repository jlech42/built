import {icon} from '../../../engine/interface/icons.js'
import {duration,phaseAt,cameras,phases,clock,directedView,titleTime} from './motion.js'
import {gallery} from './gallery.js'
import {study} from './sound.js'
import {soundtrack} from '../../../engine/audio/soundtrack.js'

const $=id=>document.getElementById(id)
const canvas=$('scene'), film=$('film'), seek=$('seek'), status=$('status')
const modal=()=>document.querySelector('dialog[open]')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const params=new URLSearchParams(location.search)
const showGallery=gallery($)
const clamp=t=>Math.max(0,Math.min(duration,t))
const format=t=>'0:'+String(Math.floor(t)).padStart(2,'0')
let title=true, playing=false, ready=false, recorded=false, scene
let t=0, target=0, mode=0, painted='', frame=0, last=0, quality=1, changed=0
const track=soundtrack(study)
const webAudio=!!(window.AudioContext||window.webkitAudioContext)
let sound=false
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
$('clean').innerHTML=icon('show').replace('</svg>','<path d="M3 3l18 18"/></svg>')
for(let i=1;i<phases.length;i++){
  const mark=document.createElement('i')
  mark.style.left=clock.pos(i)*100+'%'
  $('rail').append(mark)
}
function hide(value){
  $('restore').hidden=!value
  document.querySelector('header').hidden=value
  document.querySelector('footer').hidden=value
  if(value)$('restore').focus({preventScroll:true})
}
function menu(open){
  $('angles').hidden=!open
  $('camera').setAttribute('aria-expanded',open)
}
function select(value){
  mode=value
  $('chosen').textContent=cameras[mode]
  $('camera').setAttribute('aria-label','Camera · '+cameras[mode])
  $('angles').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  menu(false);request()
}
cameras.forEach((name,i)=>{
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>{select(i);$('camera').focus({preventScroll:true})}
  $('angles').append(b)
})
function sync(){
  document.body.classList.toggle('opening',title)
  $('title').hidden=!title
  $('hint').hidden=!title||!ready
  $('timebar').hidden=title
  const state=playing?'pause':target===duration?'replay':'play'
  $('play').innerHTML=icon(state)
  $('play').setAttribute('aria-label',state[0].toUpperCase()+state.slice(1))
  if(!playing){
    if(recorded)film.pause()
    else track.update(t,false)
  }
  request()
}
let lastCaption
function update(){
  const current=recorded?directedView(t):mode||directedView(t)
  document.body.classList.toggle('staging',current===1)
  const index=phaseAt(t)
  const mast=current===6&&index===1
  const caption=mast?'A signalman relays instructions to the operator on the ground.':phases[index][1]
  if(caption!==lastCaption){
    $('section').textContent='0'+(index+1)+' / 04'
    $('action').textContent=phases[index][0]
    $('explain').textContent=caption
    lastCaption=caption
  }
  $('track').style.setProperty('--progress',t*100/duration+'%')
  seek.value=t
  seek.setAttribute('aria-valuetext',format(t)+' · '+phases[index][0])
  $('elapsed').textContent=format(t)
}
function resize(){
  if(scene)scene.resize(innerWidth,innerHeight,quality)
  painted='';request()
}
function request(){
  if(!frame&&ready&&!document.hidden)frame=requestAnimationFrame(paint)
}
function paint(now){
  frame=0
  if(!ready)return
  const dt=Math.min(.18,Math.max(0,(now-last)*.001))
  last=now
  if(playing){
    t=target=recorded?clamp(film.currentTime):clamp(t+dt)
    if(t>=duration){playing=false;hide(false);sync()}
  }else if(t!==target){
    t+=(target-t)*(1-Math.exp(-dt*15))
    if(Math.abs(target-t)<.003||reduced)t=target
  }
  const time=title?titleTime:t, view=title?1:mode
  const key=title?'opening':time+':'+view
  if(key!==painted){
    if(recorded){
      if(!playing&&Math.abs(time-film.currentTime)>.01)film.currentTime=time
    }else scene.draw(time,view)
    if(!title)update()
    painted=key
  }
  if(playing&&!recorded)track.update(t,true)
  if(playing||target!==t){
    if(!recorded&&dt>.043&&quality>.6){
      if(++changed>9){changed=0;quality=Math.max(.56,quality*.78);resize()}
    }else changed=0
    request()
  }else if(quality!==1){
    quality=1;resize()
  }
}
function pause(){
  playing=false;target=t;sync()
}
function jump(value,smooth=false){
  if(!ready)return
  title=playing=false
  target=clamp(value)
  if(!smooth||reduced)t=target
  sync()
}
async function toggle(){
  if(!ready)return
  if(playing){pause();return}
  if(title||t===duration)t=0
  title=false;playing=true;target=t
  last=performance.now();sync()
  if(!recorded)track.update(t,true)
  else{
    film.currentTime=t
    try{await film.play()}catch(e){if(e.name!=='AbortError'){pause();status.textContent='Press play to resume the film.'}}
  }
}
function rewind(){
  t=target=0;title=true;select(0);hide(false);pause()
}
$('play').onclick=$('start').onclick=toggle
$('rewind').onclick=()=>{$('journal').close();rewind();$('start').focus()}
$('clean').onclick=()=>hide(true)
$('restore').onclick=()=>hide(false)
$('camera').onclick=()=>menu($('angles').hidden)
seek.oninput=()=>jump(+seek.value)
$('concepts').onclick=()=>{pause();showGallery()}
$('notes').onclick=()=>{pause();$('journal').showModal();$('journal').scrollTop=0}
$('lookout').onclick=()=>{
  $('journal').close();select(cameras.indexOf('Mast'));jump(14.4);toggle()
}
$('demo').onclick=()=>{
  $('journal').close();select(2);jump(0);toggle()
}
for(const b of document.querySelectorAll('.close'))b.onclick=()=>b.closest('dialog').close()
$('journal').onclick=e=>{if(e.clientX<$('journal').getBoundingClientRect().left)$('journal').close()}
document.addEventListener('click',e=>{if(!e.target.closest('.views'))menu(false)})
$('audio').hidden=!webAudio
$('audio').onclick=()=>{
  sound=recorded?!sound:track.toggle()
  if(recorded)film.muted=!sound
  $('audio').innerHTML=icon(sound?'volume':'mute')
  $('audio').setAttribute('aria-pressed',sound)
  $('audio').setAttribute('aria-label',sound?'Mute sound':'Enable sound')
}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()}
  catch{status.textContent='Full screen is unavailable in this window.'}
}
document.addEventListener('fullscreenchange',()=>{
  $('full').innerHTML=icon(document.fullscreenElement?'exit':'full')
  $('full').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')
})
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;pause()}else request()
})
window.addEventListener('pagehide',pause)
document.addEventListener('wheel',e=>{
  if(modal()||e.ctrlKey||!ready||e.target.closest?.('#angles'))return
  e.preventDefault()
  const pixels=(e.deltaMode===1?18:e.deltaMode===2?innerHeight:1)*e.deltaY
  if(pixels)jump(target+pixels*.013,true)
},{passive:false})
let drag=null
$('view').onpointerdown=e=>{
  if(e.button!==0||!ready)return
  if(!e.isPrimary)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:t,moved:false}
  $('view').setPointerCapture(e.pointerId)
}
$('view').onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=drag.y-e.clientY
  if(Math.abs(dx)+Math.abs(dy)>5)drag.moved=true
  if(drag.moved)jump(drag.at+duration*(Math.abs(dx)>Math.abs(dy)?dx/innerWidth:dy/innerHeight))
}
$('view').onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  if(!drag.moved&&$('angles').hidden)toggle()
  drag=null
}
$('view').onpointercancel=()=>{drag=null}
let tabbed=false
document.addEventListener('pointerdown',()=>tabbed=false)
document.addEventListener('keydown',e=>{
  if(e.key==='Tab')tabbed=true
  if(e.ctrlKey||e.altKey||e.metaKey||modal())return
  const key=e.key.toLowerCase()
  if(key==='escape'){
    if(!$('angles').hidden){menu(false);$('camera').focus()}
    else hide(false)
    return
  }
  if(key===' '){
    if(tabbed&&e.target.matches('button'))return
    e.preventDefault()
    if(!e.repeat)toggle()
  }
  if(['arrowright','arrowleft','arrowup','arrowdown'].includes(key)){
    e.preventDefault()
    jump(target+(['arrowright','arrowup'].includes(key)?1:-1)*(e.shiftKey?5:1))
  }
  if(key==='home'||key==='end'){e.preventDefault();jump(key==='home'?0:duration)}
  if(key==='m'&&!e.repeat&&!$('audio').hidden)$('audio').click()
  if(key==='f'&&!$('full').hidden)$('full').click()
  if(key==='h'&&!title)hide($('restore').hidden)
})
async function fallback(){
  recorded=true
  scene=null
  painted=''
  canvas.hidden=true
  document.querySelector('.views').hidden=true
  $('demo').hidden=true
  $('lookout').hidden=true
  $('audio').hidden=false
  film.muted=!sound
  status.textContent='Recorded view'
  film.onended=()=>{t=target=duration;pause();hide(false)}
  // A static preview server may not support HTTP range requests. Using a
  // local blob keeps every frame seekable, including the opening still.
  const response=await fetch('lift/film.mp4')
  if(!response.ok)throw Error('Missing film')
  const url=URL.createObjectURL(await response.blob())
  await new Promise((resolve,reject)=>{
    film.onloadeddata=resolve
    film.onerror=reject
    film.src=url
    film.load()
  })
  film.currentTime=title?titleTime:t
  film.hidden=false
  film.addEventListener('error',()=>{pause();status.textContent='The film could not continue. You can still open the concept frames.'})
}
async function useRecording(){
  ready=false
  $('start').disabled=true
  $('audio').disabled=true
  $('begin').textContent='Loading the film…'
  try{
    await fallback()
    $('audio').disabled=false
    return true
  }catch{
    film.hidden=true
    status.textContent='Scene unavailable. The five concept frames are still available.'
    $('begin').textContent='View concepts'
    $('start').onclick=()=>showGallery()
    $('start').disabled=false
    $('audio').hidden=true
    title=true
    hide(false)
    sync()
    return false
  }
}
async function init(){
  try{
    const {createScene}=await import('./render.js')
    scene=await createScene(canvas)
    resize()
    scene.draw(titleTime,1)
    painted='opening'
  }catch(error){
    console.warn('Unable to initialize the 3D view.',error)
    if(!await useRecording())return
  }
  canvas.addEventListener('webglcontextlost',async()=>{
    if(recorded)return
    pause()
    if(!await useRecording())return
    mode=0
    ready=true
    $('start').disabled=false
    $('begin').textContent='Play the lift'
    sync()
  },{once:true})
  ready=true
  $('demo').disabled=false
  $('lookout').hidden=recorded
  $('start').disabled=false
  $('begin').textContent='Play the lift'
  select(0)
  if(params.has('at')){
    select(recorded?0:Math.max(0,Math.min(cameras.length-1,Math.trunc(+params.get('view'))||0)))
    jump(Number(params.get('at'))||0)
  }
  sync()
}
function openLinkedPanel(){
  const hash=location.hash
  modal()?.close()
  if(hash==='#concepts'||hash==='#notes'){
    pause()
    if(hash==='#concepts')showGallery(0)
    else $('journal').showModal()
  }
}
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{
  if(!modal()&&['#concepts','#notes'].includes(location.hash))
    history.replaceState(null,'',location.pathname+location.search)
})
window.addEventListener('hashchange',openLinkedPanel)
openLinkedPanel()
init()
