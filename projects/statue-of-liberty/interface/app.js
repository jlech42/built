import {comparison} from './compare.js'
import {sound} from './audio.js'
import {world} from '../models/world.js'
import {chapters,clock,stage} from '../construction/sequence.js'
import {icon} from '../../../engine/interface/icons.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),dialog=document.querySelector('dialog'),article=document.querySelector('article')
let fallback=false,request
$('audio').innerHTML=icon('mute')
$('audio').hidden=!(window.AudioContext||window.webkitAudioContext)
$('audio').title='Sound (M)'
$('audio').onclick=()=>{
 const audible=sound.toggle()
 $('audio').setAttribute('aria-pressed',audible)
 $('audio').ariaLabel=audible?'Mute sound':'Enable sound'
 $('audio').innerHTML=icon(audible?'volume':'mute')
 update()
}
document.addEventListener('visibilitychange',()=>{last=null;update()})
let p=0,intro=true,playing=false,angle=0,zoom=1,cut=false,speed=1,draw,last,prevKey,drag
const rates=[1,1.5,2,.5]
const bounded=v=>Math.min(1,Math.max(0,v))
for(const [id,key] of Object.entries({prev:'prev',next:'next',expand:'full'}))$(id).innerHTML=icon(key)
function marks(){
 $('marks').innerHTML=[1875,1878.45,1881,1884.51,1885.458,1886.304,1886.83].filter((_,k)=>innerWidth>560||![1,4,5].includes(k)).map(t=>`<span style="left:${100*clock.pos(t)}%">${Math.floor(t)===1886&&t<1886.8?'Apr ’86':Math.floor(t)}</span>`).join('')
}
function update(){
 const {i,t}=stage(p),[,,label,title,text]=chapters[i]
 sound.update(p*clock.duration,playing&&!document.hidden,Math.min(1,zoom))
 const key=[intro,i,playing,cut,p===1].join()
 if(key!==prevKey){
   document.body.classList.toggle('intro',intro)
   $('label').textContent=intro?'1875 — 1886':label
   document.querySelector('h1').innerHTML=intro?'Statue of <br><em>Liberty</em>':title
   $('text').textContent=intro?'':text
   $('play').innerHTML=icon(playing?'pause':p===1?'replay':'play')
   $('play').ariaLabel=playing?'Pause':p===1?'Replay':'Play'
   $('cut').hidden=!intro&&!(i>=13||[3,4,5].includes(i))
   $('cut').setAttribute('aria-pressed',cut)
   prevKey=key
 }
 $('seek').value=Math.round(p*100000)
 $('seek').style.setProperty('--p',p*100+'%')
 $('date').textContent=intro?'1875 – 1886':label.split(' · ')[1]
 $('seek').setAttribute('aria-valuetext',label)
 if(fallback){
   const path='statue-of-liberty/still'+(intro?0:i+1)+'.webp'
   if($('still').getAttribute('src')!==path)$('still').src=path
 }else draw?.(p,intro,angle,cut,zoom)
}
function pause(){playing=false;last=null;cancelAnimationFrame(request)}
function seek(v){
 pause()
 if(stage(bounded(v)).i!==stage(p).i)reset()
 p=bounded(v);intro=false;update()
}
function toggle(){
 if(playing)pause()
 else{if(intro||p===1){p=0;reset()}intro=false;playing=true;request=requestAnimationFrame(frame)}
 update()
}
function frame(now){
 if(!playing)return
 const next=bounded(p+Math.max(0,Math.min(.15,(now-(last??now))*.001))*speed/clock.duration)
 if(stage(next).i!==stage(p).i)reset()
 last=now;p=next
 if(p===1)pause()
 else request=requestAnimationFrame(frame)
 update()
}
function reset(){angle=0;zoom=1;cut=false}
$('seek').oninput=e=>seek(+e.target.value/100000)
$('play').onclick=$('begin').onclick=toggle
$('prev').onclick=()=>seek(clock.pos(chapters[Math.max(0,stage(p).i-1)][0]))
$('next').onclick=()=>seek(intro?0:clock.pos(chapters[stage(p).i+1]?.[0]??1886.83))
$('speed').onclick=()=>{speed=rates[(rates.indexOf(speed)+1)%rates.length];$('speed').textContent=speed+'×'}
$('expand').hidden=!document.fullscreenEnabled
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('cut').onclick=()=>{cut=!cut;update()}
$('reset').onclick=()=>{reset();update()}
window.onresize=()=>{marks();update()}
window.addEventListener('wheel',e=>{if(!dialog.open&&!e.ctrlKey&&e.deltaY){e.preventDefault();seek(p+Math.max(-.035,Math.min(.035,e.deltaY*(e.deltaMode?16:1)*.00018)))}},{passive:false})
window.onkeydown=e=>{
 if(dialog.open||e.target.tagName==='INPUT'&&e.code!=='Space'||e.target.tagName==='BUTTON'&&e.code==='Space')return
 if(e.key.toLowerCase()==='m'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&!$('audio').hidden)$('audio').click()
 if(e.code==='Space'){e.preventDefault();toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')seek(p+(e.key==='ArrowLeft'?-.012:.012))
 if(e.key==='Home'){pause();reset();intro=true;p=0;update()}
}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,zoom];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!drag)return
 angle=drag[2]-(e.clientX-drag[0])*.009
 zoom=Math.max(.65,Math.min(1.65,drag[3]+(e.clientY-drag[1])*.003))
 update()
}
canvas.onpointerup=canvas.onpointercancel=()=>drag=null
function open(html){
 pause();update();article.innerHTML=html;dialog.showModal();dialog.scrollTop=0
}
$('close').onclick=()=>dialog.close()
$('chapters').onclick=()=>open('<h2>Chapters</h2>'+chapters.map(([t,,label,title],i)=>`<button data-jump="${t}">${i+1}. ${title}<small>${label}</small></button>`).join(''))
const photos=[
 [14921,1882.87,'The rising robe','Paris, 1881–83 · Pierre Petit','The lower folds are already in place inside the wooden staging. The rectangular tower of iron still rises above them.'],
 [14922,1882.75,'The workshop yard','Paris, 1881–83','Look at the ground beside the scaffold. The head and torch are waiting there while the lower half of the body stands upright.'],
 [14924,1878.45,'At the exposition','Paris, 1878','A visitor could see the face up close years before it rose above New York Harbor.']
]
function archive(k){
 const [id,t,title,credit,desc]=photos[k]
 open(`<h2>${title}</h2><img src="statue-of-liberty/${id}.jpg" alt="${desc}"><p>${desc}</p><p><small>${credit}<br><a target="_blank" rel="noopener" href="https://www.loc.gov/resource/ds.${id}/">Library of Congress · ds.${id} ↗</a></small></p><button data-compare="${k}">Compare with reconstruction <span>→</span></button>`+photos.map((ph,i)=>i===k?'':`<button data-photo="${i}">${ph[2]} <small>${ph[3]}</small></button>`).join(''))
}
$('compare').onclick=()=>comparison(open,photos,0)
$('archive').onclick=()=>archive(0)
article.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.jump){dialog.close();reset();seek(clock.pos(+b.dataset.jump))}
 if(b.dataset.photo)archive(+b.dataset.photo)
 if(b.dataset.compare){
   comparison(open,photos,+b.dataset.compare)
 }
}
$('notes').onclick=()=>open(`<h2>Building Liberty</h2>
<p>${fallback?'This browser is showing one still per chapter.':''} Play or scroll through the years. Drag sideways to orbit and vertically to zoom. Use Cutaway to uncover the iron support. Space toggles play, the arrow keys seek and Home returns to the portrait.</p>
<p>The milestones follow the National Park Service. The installation sequence follows the <a href="https://www.nps.gov/stli/learn/historyculture/liberty-island-a-chronology.htm">NPS chronology</a> and the <a href="https://www.npshistory.com/handbooks/historical/11/hh11g.htm">historical handbook</a>. The intermediate dates, lifts, dismantling, color, vessel, scenery and weather are interpretations. The opening study shows the proposed figure. Exhibition pieces and sounds are illustrative. The foundation started in 1883 and pedestal work overlapped the Paris assembly. We join it in 1885.</p>
<p>The figure uses a scaled, cropped and simplified scan of a replica. Fine details, including the torch, differ from the 1886 original. The iron and stonework are schematic. Photographs come from the Library of Congress.</p>
<p>Hammer blows on wood and metal combine to suggest copper being shaped over a timber form. <a href="sound-credits.html" target="_blank" rel="noopener">Sound credits ↗</a></p>
<p><a href="https://zenodo.org/records/10307962" target="_blank" rel="noopener">Statue of Liberty 3D Scan · gomeasure3d</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
<p><a href="https://www.nps.gov/stli/learn/historyculture/places_creating_statue.htm">NPS · Construction history</a><br><a href="https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm">Dimensions and materials</a><br><a href="https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/66000058.pdf#page=9">National Register · Pedestal</a></p>`)
marks();update()
if(location.hash==='#compare')comparison(open,photos,0)
function stills(){
 fallback=true
 document.body.classList.add('fallback')
 $('still').hidden=false
 update()
}
canvas.addEventListener('webglcontextlost',stills)
try{draw=await world(canvas);update();$('still').hidden=!fallback}
catch(err){console.warn(err);stills()}
