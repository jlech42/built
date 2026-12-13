import {sound} from './sound.js'
import {month,pos,years,duration,liftTime,fromTick} from '../construction/timeline.js'
import {moments,momentAt,stamp} from '../cinematography/moments.js'
import {phaseAt,phases} from '../lift/motion.js'
import {chapters,events,about,references,link} from '../research/history.js?v=2'
import {titleStart,titleEnd} from '../cinematography/cinematography.js'
import {archive} from './archive.js'
import {plate} from './plates.js?v=2'
const $=id=>document.getElementById(id),$$=s=>document.querySelectorAll(s)
import {icon} from '../../../engine/interface/icons.js'
$$('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
let draw,failed=false,animatedTitle=false,titleTime=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const callout=$('scroll').querySelector('span')
callout.setAttribute('aria-live','polite')
document.body.classList.add('loading')
const collection=archive({draw:(...args)=>draw?.(...args),jump:t=>seek(pos(t)),pause:()=>{playing=false;goal=p;closeMenus();update()},icon})
import('../models/world.js?v=2').then(async m=>{
 await m.ready
 draw=m.draw
 animatedTitle=m.accelerated
 document.body.classList.remove('loading')
 painted=null;prevKey=''
 update()
}).catch(error=>{
 console.error('Unable to load the reconstruction.',error)
 failed=true;playing=false;draw=null
 document.body.classList.add('unavailable')
 document.body.classList.remove('loading')
 prevKey='';painted=null;update()
})
const range=$('seek'),dialog=$('panel'),article=dialog.querySelector('article')
const dates=Array.from({length:53},(_,i)=>new Date(1933,i,1).toLocaleDateString('en-US',{month:'long',year:'numeric'}))
const fmt=t=>t>=52.87?'May 28, 1937':t>=52.84?'May 27, 1937':t>=51.84?'April 27, 1937':dates[Math.floor(t)]
const chapterDate=t=>liftTime(t)!==null?'The lift · Spring 1935':fmt(t)
const sceneKey=new URLSearchParams(location.search).get('scene')
const namedScene=moments.find(({key})=>key===sceneKey)
let painted,playing=false,p=0,goal=0,intro=true,speed=1,mode=0,labels=false,index=0,prevKey='',start=performance.now()
const limit=x=>Math.max(0,Math.min(x,1))
const set=(el,k,v)=>el.setAttribute('aria-'+k,v)
const current=t=>chapters.findLastIndex(c=>c[0]<=t+.00001)
$('ruler').innerHTML='<i></i>'.repeat(126)
years.slice(0,-1).forEach((y,i)=>{
 const b=document.createElement('button');b.textContent=1933+i;b.style.left=y*100+'%';b.onclick=()=>seek(y);$('marks').append(b)
})
chapters.forEach(([t,title])=>{let b=document.createElement('b');b.style.left=pos(t)*100+'%';$('marks').append(b)})
function nearest(t){
 // Match the engineering subject of the shot, as well as the month.
 if(!intro&&mode===4&&t<29.74)return 2
 if(t>=16.22&&t<17.005)return 2
 if(t>=17.005&&t<17.87)return 3
 if(t>=41.55&&t<48.58)return 6
 if(t>=48.58)return 7
 if(t>=29.74)return 5
 return t<16.22?1:4
}
function update(){
 if($('collection').open){collection.paint();return}
 if(intro&&animatedTitle){
   draw(titleStart+(titleEnd-titleStart)*(titleTime/16),'title',false)
   if(!document.body.classList.contains('live-title'))document.body.classList.add('live-title')
 }
 const t=month(p),lift=mode===0?liftTime(t):null,phase=lift===null?-1:phaseAt(lift)
 const uiKey=[p,playing,intro,mode,labels].join(',')
 if(painted===uiKey){if(draw&&!intro)draw(t,mode,labels);return}
 painted=uiKey
 index=Math.max(0,current(t))
 $('timeline').style.setProperty('--p',p*100+'%')
 range.value=Math.round(p*100000)
 const state=playing?'pause':p>=1?'replay':'play',key=[intro,state,index,phase,fmt(t),events.findLastIndex(e=>e[0]<=t)].join('_')
 if(key!==prevKey){
 const showPoster=intro||!draw
 document.body.classList.toggle('running',!showPoster)
 $('title').hidden=!showPoster;$('story').hidden=$('tools').hidden=showPoster
 $('guides').style.visibility=showPoster?'hidden':'visible'
 $('scroll').classList.toggle('wait',!intro&&!draw&&!failed)
 callout.textContent=failed?'Reload the scene':!intro&&!draw?'Loading the 3D scene…':matchMedia('(pointer: coarse)').matches?'Swipe to explore':'Scroll to explore'
 const c=chapters[index],event=events.findLast(([d])=>d<=t&&d>c[0])
 document.body.classList.toggle('lifting',phase!==-1&&!showPoster)
 $('stamp').textContent=phase!==-1?'Spring 1935 · '+phases[phase][0]:index===0&&t<1?'January 5, 1933':fmt(t)
 const opening=t>=52.84
 $('compare').querySelector('span').textContent=opening?'Opening film':'Compare photo'
 set($('compare'),'label',opening?'Opening film':'Compare with a photograph')
 $('compare').querySelector('i').innerHTML=icon(opening?'film':'compare')
 $('heading').textContent=phase!==-1?'The lift':t>=51.84&&t<52.84?'The last rivet':c[1]
 $('caption').textContent=phase!==-1?phases[phase][1]:event?.[1]||c[2]
 $('play').innerHTML=icon(state);let title=state[0].toUpperCase()+state.slice(1);$('play').title=title+' (Space)';set($('play'),'label',title)
 set(range,'valuetext',intro?'Title':phase!==-1?chapterDate(t)+' · '+phases[phase][0]:fmt(t)+' · '+c[1])
 $$('#marks b').forEach((b,i)=>b.classList.toggle('done',i<=index&&!intro))
 $$('#marks button').forEach((b,i)=>b.classList.toggle('current',Math.floor(t/12)===i))
 prevKey=key
 }
 sound.update(p*duration,Boolean(playing&&draw),mode===0?1:.32)
 if(draw&&!intro)draw(t,mode,labels)
}
function frame(now){
 let delta=Math.min(.1,(now-start)/1000);start=now
 if(intro&&animatedTitle&&!reduced.matches&&!document.hidden&&!dialog.open&&!$('collection').open)titleTime=Math.min(16,titleTime+delta)
 if(playing&&draw&&!document.hidden){p=goal=limit(p+delta*speed/duration);if(p===1)playing=false}
 else if(p!==goal){p+=(goal-p)*(1-Math.exp(-delta*15));if(Math.abs(p-goal)<.00003)p=goal}
 update();requestAnimationFrame(frame)
}
function seek(x,title=false){playing=false;intro=title;p=goal=limit(x);if(title){titleTime=0;hide(false)}update()}
function play(){if(failed)return location.reload();if(playing)playing=false;else{if(p===1)p=0;intro=false;playing=true}goal=p;update()}
function scrollByTime(delta){
 if(!delta)return
 if(!goal&&delta<0){seek(0,true);return}
 intro=false;playing=false;goal=limit(goal+delta)
}
function popup(id,button){let open=$(id).hidden;closeMenus();$(id).hidden=!open;set($(button),'expanded',open)}
function closeMenus(){$('speeds').hidden=$('views').hidden=true;set($('speed'),'expanded',false);set($('view'),'expanded',false)}
document.addEventListener('click',e=>{if(!e.target.closest('#speed,#view'))closeMenus()})
$('play').onclick=play;$('scroll').onclick=()=>failed?location.reload():seek(0);$('home').onclick=()=>seek(0,true)
$('prev').onclick=()=>{if(intro)return seek(0);let i=index-(p-pos(chapters[index][0])<.005?1:0);if(i<0)seek(0,true);else seek(pos(chapters[i][0]))}
$('next').onclick=()=>{if(intro)return seek(0);seek(chapters[index+1]?pos(chapters[index+1][0]):1)}
// On touch devices the invisible native thumb can move a second time
// after pointermove. Let pointer capture own the whole width of the track.
for(const type of ['touchstart','touchmove'])range.addEventListener(type,e=>e.preventDefault(),{passive:false})
range.oninput=()=>seek(fromTick(+range.value))
function tip(e){
 let r=range.getBoundingClientRect(),u=limit((e.clientX-r.left)/r.width)
 $('tip').hidden=false;$('timeline').style.setProperty('--at',u*100+'%');const t=month(u),shot=!mode&&momentAt(t)
 $('tip').textContent=stamp(t)+'  ·  '+(shot?.name||chapterDate(t))
}
function scrub(e){
 const rect=range.getBoundingClientRect()
 seek((e.clientX-rect.left)/rect.width)
 tip(e)
}
range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))scrub(e);else tip(e)}
range.onpointerleave=range.onpointercancel=()=>{$('tip').hidden=true}
range.onpointerdown=e=>{
 e.preventDefault();range.setPointerCapture(e.pointerId);scrub(e)
}
range.onpointerup=e=>{
 if(range.hasPointerCapture(e.pointerId))range.releasePointerCapture(e.pointerId)
 $('tip').hidden=true
}
$('stage').addEventListener('wheel',e=>{
 if(e.target.closest(".popup"))return
 e.preventDefault();closeMenus()
 let dy=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?18:e.deltaMode===2?750:1)
 scrollByTime(Math.sign(dy)*Math.min(.04,Math.abs(dy)/7000))
},{passive:false})
let touch
$('stage').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&!e.target.closest('button,input,.popup'))touch=e})
$('stage').addEventListener('pointermove',e=>{if(touch&&touch.pointerId===e.pointerId){let x=e.clientX-touch.clientX,y=touch.clientY-e.clientY;scrollByTime((Math.abs(x)>Math.abs(y)?x:y)/2300);touch=e}})
window.onpointerup=window.onpointercancel=()=>touch=null
$('speed').onclick=()=>popup('speeds','speed')
$('view').onclick=()=>popup('views','view')
function menu(id,choices,fun){
 choices.forEach((s,i)=>{
 const b=document.createElement('button');b.textContent=s;if(!i)b.className='selected'
 b.onclick=()=>{$(id).querySelector('.selected')?.classList.remove('selected');b.className='selected';fun(s,i);closeMenus();update()};$(id).append(b)
 })
}
menu('speeds',['1×','0.5×','2×','4×'],s=>{speed=parseFloat(s);$('speed').textContent=s})
menu('views',['Director’s view','Fixed panorama','Marin tower','Roadway','Fort Point','Aerial view','Water level'],(s,i)=>{mode=i;$('view').querySelector('span').textContent=s})
$('measure').onclick=()=>{labels=!labels;set($('measure'),'pressed',labels);$('measure').title=(labels?'Hide':'Show')+' dimensions';update()}
$('sound').hidden=!(window.AudioContext||window.webkitAudioContext)
$('sound').onclick=()=>{let on=sound.toggle();$('sound').innerHTML=icon(on?'volume':'mute');set($('sound'),'pressed',on);set($('sound'),'label',on?'Mute sound':'Enable sound');$('sound').title=on?'Mute sound':'Enable sound'}
$('sound').title='Enable sound (M)'
function hide(v){
 const active=!!(v&&draw&&!intro)
 document.body.classList.toggle('clean',active)
 $('restore').hidden=!active
 if(active)closeMenus()
}
$('stage').addEventListener('dblclick',e=>{
 if(!e.target.closest('button,input,.popup'))hide(!document.body.classList.contains('clean'))
})
$('restore').onclick=()=>hide(false)
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}catch{if(intro)seek(0);hide(true)}
}
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');set($('full'),'label',document.fullscreenElement?'Exit fullscreen':'Fullscreen')}
function panel(name){
 if(name==='archive')return collection.open('photos',intro?5:nearest(month(p)))
 playing=false;goal=p;closeMenus();update()
 const c=chapters[index]
 const head=(s,k='Building the Golden Gate')=>'<div class="kicker">'+k+'</div><h2>'+s+'</h2>'
 const study='<p><a href="lift.html">The lift · Explore six camera angles and the concept art ↗</a></p>'
 if(name==='chapters'){
   const active=!mode&&momentAt(month(p))
   article.innerHTML=head('Chapters','Building the Golden Gate · '+stamp(52.91))+chapters.map(([t,s],i)=>{
     const row=`<button class="row ${index===i&&!intro&&!active?'active':''}" data-jump="${t}"><small>${fmt(t)}</small><strong>${s}</strong><time>${stamp(t)}</time></button>`
     return row+moments.filter(m=>m.start>=t&&m.start<(chapters[i+1]?.[0]||Infinity)).map(m=>
       `<button class="close-shot ${m===active?'active':''}" data-scene="${m.key}" data-jump="${m.start}"><i>${icon('play')}</i>${m.name}<time>${stamp(m.start)}</time></button>`
     ).join('')
   }).join('')+study
 }
 if(name==='about')article.innerHTML=head('The reconstruction')+about
 if(name==='detail')article.innerHTML=head(c[3],'Engineering notes')+plate(index)+'<p>'+c[4]+'</p><p>'+c[5]+'</p><p class="reference">'+link(...references[index])+'</p><button class="jump" data-close>Back to the bridge</button>'
 if(name==='detail'&&index===2)article.querySelector('h2').insertAdjacentHTML('afterend',study)
 dialog.setAttribute("aria-label",article.querySelector("h2").textContent);dialog.showModal();dialog.scrollTop=0
}
$$('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel))
$('detail').onclick=()=>panel('detail')
$('compare').onclick=()=>collection.open(index===7?'film':'photos',nearest(month(p)))
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{let b=e.target.closest('[data-jump]');if(b){dialog.close();if(b.dataset.scene)$('views').firstElementChild.click();seek(pos(+b.dataset.jump))}else if(e.target.closest('[data-close]')||e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
// Keep native button activation for visitors navigating with Tab. After a
// pointer selection, Space always controls playback, including on year markers.
let keyboardFocus=false
document.addEventListener('pointerdown',()=>keyboardFocus=false,true)
document.addEventListener('keydown',e=>{
 if(e.key==='Tab')keyboardFocus=true
 if(dialog.open||$('collection').open||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Escape'){hide(false);closeMenus();return}
 if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();scrollByTime((['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)*(e.shiftKey?.04:.006))}
 if(e.code==='Space'){
   if(keyboardFocus&&e.target.matches('button:focus-visible')&&!['play','scroll'].includes(e.target.id))return
   e.preventDefault();if(!e.repeat)play()
 }
 if(e.key==='Home'){e.preventDefault();seek(0,true)}
 if(e.key==='End'){e.preventDefault();seek(1)}
 if(e.key.toLowerCase()==='m'&&!e.repeat&&!$('sound').hidden)$('sound').click()
 if(e.key.toLowerCase()==='f')$('full').click()
 if(e.key.toLowerCase()==='h')hide(!document.body.classList.contains('clean'))
})
if(namedScene)seek(pos(namedScene.start))
update();requestAnimationFrame(frame)
