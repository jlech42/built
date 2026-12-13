import {setDivider} from '../../../engine/archive/divider.js'
import {photos,sources,link} from '../research/history.js?v=2'
import {cameras} from '../cinematography/cameras.js'

// The original image occupies one side of a clip. The other side is the same
// live 3D scene as the timeline, observed through a fitted perspective lens.
export function archive({draw,jump,pause,icon}){
 const $=s=>document.getElementById(s), frame=$('collection'), display=$('exhibit'), world=$('world')
 let current=5,tab='photos',matched=false,split=50,mono=false,prior,large=false,zoom=1,panX=0,panY=0,zx=1,zy=1
 const entries=photos.map((p,i)=>`<button data-image="${i}" title="${p.title} · ${p.date}" aria-label="${p.title}, ${p.date}"><img src="archive${p.id}.jpg" alt="" loading="lazy"></button>`).join('')
 const mediaButton=(label,month)=>`<button class="enter" data-month="${month}">${icon('play')}${label}</button>`
 const external=(title,url)=>`<p class="credit">${link(title,url)}</p>`
 function restore(){
   if(world.parentNode!==$('stage'))$('stage').prepend(world)
   matched=false;world.classList.remove('monochrome')
   display.querySelector('video')?.pause()
 }
 function paint(){
   if(!matched||!frame.open)return
   const p=photos[current]
   draw(p.t,0,false,cameras[p.id])
 }
 function setZoom(scale=1,x=.5,y=.5){
   zoom=scale
   const side=photos[current].crop||[0,0,1,1]
   const [cx,cy,cw,ch]=side
   const area=$('lightbox'),plate=$('imageFrame')
   const ratio=photos[current].ratio*cw/ch
   const width=Math.floor(Math.min(area.clientWidth,area.clientHeight*ratio))
   if(width<1)return
   const height=width/ratio
   const vw=Math.min(area.clientWidth,width*scale),vh=Math.min(area.clientHeight,height*scale)
   plate.style.width=vw+'px';plate.style.height=vh+'px'
   zx=width*scale/vw;zy=height*scale/vh
   panX=Math.max(0,Math.min(zx-1,x*zx-.5))
   panY=Math.max(0,Math.min(zy-1,y*zy-.5))
   const left=-cx/cw*zx-panX,top=-cy/ch*zy-panY
   const css='width:'+100*zx/cw+'%;height:'+100*zy/ch+'%;left:'+100*left+'%;top:'+100*top+'%'
   $('replica').style.cssText=css
   display.querySelector('.print img').style.cssText=css
   $('imageFrame').classList.toggle('zoomed',zoom>1)
   $('zoom').textContent=scale>1?'1×':'2×'
   $('zoom').setAttribute('aria-label',scale>1?'Reset zoom':'Zoom in')
   $('zoom').title=scale>1?'Reset zoom':'Zoom in'
   $('imageFrame').title=zoom>1?'Drag the image to pan':''
   paint()
 }
 function expand(on){
   large=on
   frame.classList.toggle('large',on)
   display.scrollTop=0
   setZoom()
   const button=on?$('leaveInspect'):$('inspect')
   button.focus({preventScroll:true})
 }
 function resize(){
   const area=$('lightbox')
   if(!area||!frame.open)return
   setZoom(zoom,(.5+panX)/zx,(.5+panY)/zy)
 }
 function setSplit(value){
   split=setDivider($,value)
 }
 function setMono(){
   world.classList.toggle('monochrome',mono)
   $('mono')?.setAttribute('aria-pressed',mono)
   $('gray')?.setAttribute('aria-pressed',mono)
 }
 function photo(){
   const p=photos[current]
   zoom=1;panX=panY=0;zx=zy=1
   const [cx,cy,cw,ch]=p.crop||[0,0,1,1]
   matched=!!cameras[p.id]
   const layout=`width:${100/cw}%;height:${100/ch}%;top:${-cy/ch*100}%;left:${-cx/cw*100}%`
   display.innerHTML=`<div class="showcase"><div id="lightbox"><div id="imageFrame" class="${matched?'comparison':'original'}">
     <div id="replica" style="${layout}"></div>
     <div class="print"><img style="${layout}" alt="${p.title}. ${p.text}" src="archive${p.id}.jpg"></div>
     ${matched?`<span id="photoLabel">Photograph</span><span id="modelLabel">3D model</span>
       <div class="seam"><i>${icon('drag')}</i></div><input type="range" min="0" max="100" step="0.1" id="divider" aria-label="Reveal photograph or 3D model">`:''}
     <button id="inspect" aria-label="Enlarge photograph" title="Enlarge photograph">${icon('full')}</button>
   </div></div>
   <div class="viewerTools">
     <div class="spool"><button data-delta="-1" aria-label="Previous photograph">${icon('left')}</button>
     <span>${current+1} / ${photos.length}</span><button data-delta="1" aria-label="Next photograph">${icon('right')}</button></div>
     <div class="subject">${p.title}<small>${p.date}</small></div>
     <div class="lens">${matched?`<button id="gray" aria-label="Black and white model" aria-pressed="${mono}" title="Black and white model">${icon('tone')}</button>`:''}
     <button id="zoom" title="Zoom in" aria-label="Zoom in">2×</button>
     <button id="leaveInspect" aria-label="Return to archive" title="Return to archive">${icon('exit')}</button></div>
   </div>
   <div class="contact" aria-label="Photographs">${entries}</div></div>
   <div class="context"><div class="kicker">${p.date}</div><h2>${p.title}</h2>
   ${matched?`<div class="instructions">${icon('drag')} Drag to compare</div>`:''}
   <p>${p.text}</p>${external(p.source,p.url)}
   ${matched?`<button id="mono" aria-pressed="${mono}">${icon('tone')} Black &amp; white model</button>`:''}
   ${mediaButton('View in timeline',p.t)}
   <div class="paging"><button data-delta="-1" aria-label="Previous photograph">${icon('left')}</button><span>${current+1} / ${photos.length}</span><button data-delta="1" aria-label="Next photograph">${icon('right')}</button></div>
   </div>`
   const active=display.querySelector('[data-image="'+current+'"]')
   active.setAttribute('aria-pressed','true')
   const strip=active.parentNode
   strip.scrollLeft=active.offsetLeft-strip.offsetLeft-(strip.clientWidth-active.clientWidth)*.5
   if(matched){
     $('replica').append(world)
     setMono()
     const slide=$('divider')
     setSplit(p.split??50)
     // A native range uses an inset thumb. Keep touch on the same
     // edge-to-edge scale as mouse and pen without changing key input.
     for(const type of ['touchstart','touchmove'])slide.addEventListener(type,e=>e.preventDefault(),{passive:false})
     slide.oninput=()=>setSplit(+slide.value)
   }
   const plate=$('imageFrame'),slide=$('divider')
   let drag=null
   const point=e=>{
     const b=plate.getBoundingClientRect()
     return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,b.width]
   }
   plate.onpointerdown=e=>{
     if(e.target.closest('button')||(!matched&&zoom===1)||drag)return
     const [x,y,w]=point(e)
     const pan=zoom>1&&(!matched||Math.abs(x-split/100)*w>23)
     drag={id:e.pointerId,x,y,panX,panY,pan}
     e.preventDefault()
     plate.setPointerCapture(e.pointerId)
     if(!pan){slide.focus({preventScroll:true});setSplit(x*100)}
   }
   plate.onpointermove=e=>{
     const [x,y,w]=point(e)
     if(zoom>1)plate.classList.toggle('grab',!!(drag?drag.pan:!matched||Math.abs(x-split/100)*w>23))
     if(drag?.id!==e.pointerId)return
     if(drag.pan)setZoom(zoom,(.5+drag.panX+drag.x-x)/zx,(.5+drag.panY+drag.y-y)/zy)
     else setSplit(x*100)
   }
   plate.onpointerup=plate.onpointercancel=plate.onlostpointercapture=e=>{
     if(drag?.id!==e.pointerId)return
     drag=null
     if(plate.hasPointerCapture(e.pointerId))plate.releasePointerCapture(e.pointerId)
   }
   resize()
 }
 function film(){
   display.innerHTML=`<div class="showcase film"><video controls playsinline preload="metadata" poster="film.jpg" aria-label="Silent archival footage of pedestrians and automobiles on the bridge in May 1937"><source src="opening.mp4" type="video/mp4"></video></div>
     <div class="context"><div class="kicker">May 1937</div><h2>Opening days</h2>
     <div class="instructions">${icon('film')} 56 seconds · Silent excerpt</div>
     <p>Look for the curved streetlights, the painted lanes and the queues of cars. In the final shots, a crowd on foot disappears into the fog around a tower.</p>
     <p>Pedestrians crossed on May 27. Motor traffic followed on May 28. The surviving reel cuts between the two days. Its catalog lists 1936, a year before the bridge opened.</p>
     ${external('Full reel · Prelinger Archives',sources.reel)}
     ${external('Opening dates · Bridge District',sources.key)}
     ${mediaButton('View opening day',52.84)}</div>`
 }
 function plans(){
   display.innerHTML=`<div class="showcase plans"><a href="strauss.jpg" target="_blank" rel="noopener" aria-label="Enlarge original patent drawing"><img src="strauss.jpg" alt="Patent drawing of the tower, upper crossbeams and two levels of X-bracing beneath the roadway."></a></div>
     <div class="context"><div class="kicker">September 22, 1936</div><h2>Inside the tower</h2>
     <p>Joseph Strauss drew the tower with some of its steel skin removed. The open lattice at the top left of the sheet shows what lies inside the ribbed horizontal beams.</p>
     <p>The plan at upper right shows how steel cells fit together to make a leg. Below the road, two sets of X-braces join the legs.</p>
     ${external('Tower patent · US 2,054,995',sources.patent)}
     ${external('1937 plan and elevation · pages 155–156',sources.drawings)}
     ${external('Tower fabrication · July 1935',sources.tower)}
     ${external('Fender sections · January 1935',sources.fender)}
     ${mediaButton('View tower erection',12.13)}</div>`
 }
 function open(which='photos',index=current){
   if(!frame.open){
     prior=document.activeElement
     pause()
     frame.showModal()
   }
   restore()
   if(which!=='photos'||!large){large=false;frame.classList.remove('large')}
   tab=which;current=(index+photos.length)%photos.length
   frame.querySelectorAll('[data-section]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.section===tab))
   if(tab==='photos')photo()
   else if(tab==='film')film()
   else plans()
   display.scrollTop=0;frame.scrollTop=0
 }
 frame.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.id==='exitArchive'){frame.close();return}
   if(b.id==='inspect'){expand(true);return}
   if(b.id==='leaveInspect'){expand(false);return}
   if(b.id==='zoom'){setZoom(zoom>1?1:2);return}
   if(b.id==='gray'||b.id==='mono'){mono=!mono;setMono();return}
   if(b.dataset.section)open(b.dataset.section)
   if(b.dataset.image!=null)open('photos',+b.dataset.image)
   if(b.dataset.month!=null){frame.close();restore();jump(+b.dataset.month)}
   if(b.dataset.delta){
     open('photos',current+Number(b.dataset.delta))
     display.querySelector((large?'.spool ':'.paging ')+'[data-delta="'+b.dataset.delta+'"]').focus({preventScroll:true})
   }
 }
 frame.onkeydown=e=>{
   if(tab!=='photos'||e.target.matches('input,video')||e.altKey||e.metaKey||e.ctrlKey)return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault()
     open(tab,current+(e.key==='ArrowRight'?1:-1))
     $(large?'leaveInspect':'exitArchive').focus({preventScroll:true})
   }
 }
 frame.oncancel=e=>{if(large){e.preventDefault();expand(false)}}
 frame.onclose=()=>{
   large=false;frame.classList.remove('large')
   restore()
   display.innerHTML=''
   if(prior?.isConnected)prior.focus({preventScroll:true})
 }
 new ResizeObserver(resize).observe(display)
 return {open,paint}
}
