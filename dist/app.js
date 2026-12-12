import {chapters,events,photos,about} from './history.js'
import {plate} from './plates.js'
const $=id=>document.getElementById(id),$$=s=>document.querySelectorAll(s)
const icons={
list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
archive:'M3 5h18v4H3zM5 9v11h14V9M10 13h4',
mute:'M11 4 5.5 9H2v6h3.5l5.5 5zM16 10l5 5m0-5-5 5',
volume:'M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8M18 5q7 7 0 14',
info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 11v5m0-9v.6',
play:'M6 4.1q0-1.4 1.4-.65l13 7.7q1.4.85 0 1.7l-13 7.7Q6 21.3 6 19.9Z',
pause:'M6 4h4v16H6zM14 4h4v16h-4z',prev:'M4 5h1.5v14H4zM19 5 8 12l11 7z',next:'M20 5h-1.5v14H20zM5 5l11 7-11 7z',
replay:'M3 12a9 9 0 1 0 3-6.7L3 8m0-6v6h6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
plus:'M5 12h14M12 5v14',close:'M5 5l14 14M5 19 19 5',down:'M5 9l7 7 7-7',
cam:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
measure:'M2 15 15 2l7 7-13 13zM6 11l3 3m0-6 2 2m1-5 3 3',
show:'M1 12Q12-4 23 12 12 28 1 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'}
function icon(n){return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" fill="'+(['play','pause','prev','next'].includes(n)?'currentColor':'none')+'"><path d="'+icons[n]+'"/></svg>'}
$$('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
let draw,ready=import('./world.js').then(m=>{draw=m.draw;update()})
const range=$('seek'),dialog=$('panel'),article=dialog.querySelector('article')
const years=[0,.185,.37,.59,.838,1],months=[.13,12,24,36,48,52.84,52.87,52.91],points=[...years.slice(0,-1),.946,.972,1]
function interpolate(x,xs,ys){let j=xs.findIndex(a=>a>x);if(j<1)return ys.at(-1);return ys[j-1]+(ys[j]-ys[j-1])*(x-xs[j-1])/(xs[j]-xs[j-1])}
const month=p=>Number(interpolate(p,points,months).toFixed(8)),pos=t=>interpolate(t,months,points)
const dates=Array.from({length:53},(_,i)=>new Date(1933,i,1).toLocaleDateString('en-US',{month:'long',year:'numeric'}))
const fmt=t=>t>=52.87?'May 28, 1937':t>=52.84?'May 27, 1937':dates[Math.floor(t)]
let painted,playing=false,p=0,goal=0,intro=true,speed=1,mode=0,labels=false,index=0,prevKey='',start=performance.now()
const limit=x=>Math.max(0,Math.min(x,1))
const set=(el,k,v)=>el.setAttribute('aria-'+k,v)
const current=t=>chapters.findLastIndex(c=>c[0]<=t+.00001)
$('ruler').innerHTML='<i></i>'.repeat(126)
years.slice(0,-1).forEach((y,i)=>{
 const b=document.createElement('button');b.textContent=1933+i;b.style.left=y*100+'%';b.onclick=()=>seek(y);$('marks').append(b)
})
chapters.forEach(([t,title])=>{let b=document.createElement('b');b.style.left=pos(t)*100+'%';$('marks').append(b)})
function update(){
 const t=month(p)
 const uiKey=[p,playing,intro,mode,labels].join(',')
 if(painted===uiKey){if(draw&&!intro)draw(t,mode,labels);return}
 painted=uiKey
 index=Math.max(0,current(t))
 $('timeline').style.setProperty('--p',p*100+'%')
 range.value=Math.round(p*100000)
 const state=playing?'pause':p>=1?'replay':'play',key=[intro,state,index,fmt(t),events.findLastIndex(e=>e[0]<=t)].join('_')
 if(key!==prevKey){
 document.body.classList.toggle('running',!intro);$('title').hidden=!intro;$('story').hidden=$('tools').hidden=intro
 $('guides').style.visibility=intro?'hidden':'visible'
 const c=chapters[index],event=events.findLast(([d])=>d<=t&&d>c[0])
 $('stamp').textContent=index===0&&t<1?'January 5, 1933':fmt(t)
 $('heading').textContent=c[1];$('caption').textContent=event?.[1]||c[2]
 $('play').innerHTML=icon(state);let title=state[0].toUpperCase()+state.slice(1);$('play').title=title+' (Space)';set($('play'),'label',title)
 set(range,'valuetext',intro?'Title':fmt(t)+' · '+c[1])
 $$('#marks b').forEach((b,i)=>b.classList.toggle('done',i<=index&&!intro))
 $$('#marks button').forEach((b,i)=>b.classList.toggle('current',Math.floor(t/12)===i))
 prevKey=key
 }
 window.soundscape.update((t-.13)/52.78,playing)
 if(draw&&!intro)draw(t,mode,labels)
}
function frame(now){
 let delta=Math.min(.1,(now-start)/1000);start=now
 if(playing&&draw&&!document.hidden){p=goal=limit(p+delta*speed/205);if(p===1)playing=false}
 else if(p!==goal){p+=(goal-p)*(1-Math.exp(-delta*15));if(Math.abs(p-goal)<.00003)p=goal}
 update();requestAnimationFrame(frame)
}
function seek(x,title=false){playing=false;intro=title;p=goal=limit(x);if(title)hide(false);update()}
function play(){if(playing)playing=false;else{if(p===1)p=0;intro=false;playing=true}goal=p;update()}
function scrollByTime(delta){
 if(!delta)return
 if(!goal&&delta<0){seek(0,true);return}
 intro=false;playing=false;goal=limit(goal+delta)
}
function popup(id,button){let open=$(id).hidden;closeMenus();$(id).hidden=!open;set($(button),'expanded',open)}
function closeMenus(){$('speeds').hidden=$('views').hidden=true;set($('speed'),'expanded',false);set($('view'),'expanded',false)}
document.addEventListener('click',e=>{if(!e.target.closest('#speed,#view'))closeMenus()})
$('play').onclick=play;$('scroll').onclick=()=>seek(0);$('home').onclick=()=>seek(0,true)
$('prev').onclick=()=>{if(intro)return seek(0);let i=index-(p-pos(chapters[index][0])<.005?1:0);if(i<0)seek(0,true);else seek(pos(chapters[i][0]))}
$('next').onclick=()=>{if(intro)return seek(0);seek(chapters[index+1]?pos(chapters[index+1][0]):1)}
range.oninput=()=>seek(+range.value/100000)
function tip(e){
 let r=range.getBoundingClientRect(),u=limit((e.clientX-r.left)/r.width)
 $('tip').hidden=false;$('timeline').style.setProperty('--at',u*100+'%');$('tip').textContent=fmt(month(u))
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
menu('views',['Director’s view','Fixed panorama','Marin tower','Roadway'],(s,i)=>{mode=i;$('view').querySelector('span').textContent=s})
$('measure').onclick=()=>{labels=!labels;set($('measure'),'pressed',labels);$('measure').title=(labels?'Hide':'Show')+' dimensions';update()}
$('sound').onclick=()=>{let on=soundscape.toggle();$('sound').innerHTML=icon(on?'volume':'mute');set($('sound'),'pressed',on);set($('sound'),'label',on?'Mute sound':'Enable sound');$('sound').title=on?'Mute sound':'Enable sound'}
$('sound').title='Enable sound'
function hide(v){document.body.classList.toggle('clean',v&&!intro);$('restore').hidden=!v||intro}
$('restore').onclick=()=>hide(false)
$('full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}catch{if(intro)seek(0);hide(true)}
}
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');set($('full'),'label',document.fullscreenElement?'Exit fullscreen':'Fullscreen')}
function panel(name){
 playing=false;goal=p;closeMenus();update()
 const c=chapters[index]
 const head=(s,k='Building the Golden Gate')=>'<div class="kicker">'+k+'</div><h2>'+s+'</h2>'
 if(name==='chapters')article.innerHTML=head('Chapters')+chapters.map(([t,s],i)=>`<button class="row ${index===i&&!intro?'active':''}" data-jump="${t}"><small>${fmt(t)}</small><strong>${s}</strong><i>${icon('play')}</i></button>`).join('')
 if(name==='archive')article.innerHTML=head('Photo archive')+photos.map(([date,cap,credit,url,t],i)=>`<figure><small>${date}</small><img src="archive${i+1}.jpg" alt="${cap}"><figcaption>${cap}<br><a target="_blank" rel="noopener" href="${url}">${credit}</a></figcaption><button class="jump" data-jump="${t}">View in timeline</button></figure>`).join('')
 if(name==='about')article.innerHTML=head('The reconstruction')+about
 if(name==='detail')article.innerHTML=head(c[3],'Engineering notes')+plate(index)+'<p>'+c[4]+'</p><p>'+c[5]+'</p><button class="jump" data-close>Back to the bridge</button>'
 dialog.setAttribute("aria-label",article.querySelector("h2").textContent);dialog.showModal();dialog.scrollTop=0
}
$$('[data-panel]').forEach(b=>b.onclick=()=>panel(b.dataset.panel))
$('detail').onclick=()=>panel('detail')
$('close').onclick=()=>dialog.close()
dialog.onclick=e=>{let b=e.target.closest('[data-jump]');if(b){dialog.close();seek(pos(+b.dataset.jump))}else if(e.target.closest('[data-close]')||e.clientX<dialog.getBoundingClientRect().left)dialog.close()}
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='Escape'){hide(false);closeMenus();return}
 if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();scrollByTime((['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)*(e.shiftKey?.04:.006))}
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.key==='Home'){e.preventDefault();seek(0,true)}
 if(e.key==='End'){e.preventDefault();seek(1)}
 if(e.key.toLowerCase()==='f')$('full').click()
 if(e.key.toLowerCase()==='h')hide(!document.body.classList.contains('clean'))
})
update();requestAnimationFrame(frame)
