import {setDivider} from './divider.js'
import {$,clamp,external,pad,recordLink} from '../interface/ui.js'
import {bindRange} from '../interface/range.js'

const sections={photos:'Photos',plans:'Drawings',film:'Film'}

// A match can be a static render or a camera on the live scene. Apply the
// original crop and every subsequent pan to the print and model together.
export function gallery({items,renderMatch}, {pause,jump,refresh,available,matchReady}){
  const dialog=$('collection'),frame=$('imageFrame'),mount=$('mount')
  const replica=$('replica'),print=$('print'),divider=$('divider'),world=$('world')
  const groups=new Map()
  for(const item of items){
    const key=item.section||'photos'
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(item)
  }
  const tabs=$('sections')
  let current,group,index,mono=false,large=false,scale=1,jumpOnClose=false
  let panX=0,panY=0,sx=1,sy=1,split=50
  tabs.innerHTML=Array.from(groups.keys()).map(key=>
    '<button id="'+key+'" data-section="'+key+'">'+sections[key]+'</button>'
  ).join('')
  tabs.hidden=groups.size===1
  function comparison(on){
    $('guide').hidden=replica.hidden=$('gray').hidden=!on
    frame.classList.toggle('matched',on)
    const instruction=$('description').querySelector('.instruction')
    if(instruction)instruction.hidden=!on
  }
  function paint(){
    if(!dialog.open||!current)return
    $('jump').hidden=current.p==null||!available()
    if(world.parentElement!==replica)return
    // The print can open before the live model is ready. Show the whole
    // photograph until there is a real second view to compare with it.
    const ready=matchReady()
    comparison(ready)
    if(ready)renderMatch(current)
  }
  function restore(){
    if(world.parentElement===replica)$('stage').prepend(world)
    const video=mount.querySelector('video')
    if(video){video.pause();video.remove()}
  }
  function fit(next=scale,x=(.5+panX)/sx,y=(.5+panY)/sy){
    if(!dialog.open||!current||current.video)return
    const [cx,cy,cw,ch]=current.crop||[0,0,1,1]
    const ratio=current.ratio*cw/ch
    const w=Math.min(mount.clientWidth,mount.clientHeight*ratio),h=w/ratio
    if(w<=0)return
    scale=clamp(next,1,4)
    const width=Math.min(mount.clientWidth,w*scale),height=Math.min(mount.clientHeight,h*scale)
    frame.style.width=width+'px'
    frame.style.height=height+'px'
    sx=w*scale/width
    sy=h*scale/height
    panX=clamp(x*sx-.5,0,sx-1)
    panY=clamp(y*sy-.5,0,sy-1)
    const css='width:'+100*sx/cw+'%;height:'+100*sy/ch+'%;left:'+100*(-cx/cw*sx-panX)+'%;top:'+100*(-cy/ch*sy-panY)+'%'
    print.style.cssText=replica.style.cssText=css
    frame.classList.toggle('zoomed',scale>1)
    $('smaller').disabled=scale<=1
    $('larger').disabled=scale>=4
    paint()
  }
  function expand(on){
    large=on
    dialog.classList.toggle('large',on)
    $('zoom').hidden=!on
    $('enlarge').hidden=on||!!current.video
    fit(1,.5,.5)
    if(dialog.open)$(on?'leaveInspect':'enlarge').focus({preventScroll:true})
  }
  function monochrome(on){
    mono=on
    replica.classList.toggle('mono',on)
    $('gray').setAttribute('aria-pressed',on)
  }
  let instructed=false
  function plate(item){
    comparison(!!item.match)
    const [,,w,h]=item.crop||[0,0,1,1]
    mount.style.setProperty('--ratio',item.ratio*w/h)
    print.src=item.src
    print.alt=item.alt||item.name+' · '+item.date
    replica.replaceChildren()
    if(item.match){
      if(typeof item.match==='string'){
        const model=new Image()
        model.alt='Reconstructed view · '+item.name
        model.onerror=()=>{if(model.parentElement===replica)comparison(false)}
        model.src=item.match
        replica.append(model)
      }else replica.append(world)
      split=setDivider($,item.split??50)
      monochrome(mono)
    }
    fit(1,.5,.5)
  }
  function film(item){
    $('gray').hidden=true
    const video=document.createElement('video')
    video.controls=true
    video.playsInline=true
    video.preload='metadata'
    video.poster=item.src
    video.src=item.video
    video.setAttribute('aria-label',item.alt)
    mount.append(video)
  }
  const stacked=matchMedia('(max-aspect-ratio:11/10)')
  function credit(){
    const byline=$('attribution')
    if(!stacked.matches&&byline.firstElementChild)$('description').querySelector('.sources').prepend(byline)
    else $('returnRow').prepend(byline)
  }
  stacked.addEventListener('change',credit)
  function show(id,fromRecord=false){
    const item=items.find(p=>p.id===id)
    if(!item)return
    if(!dialog.open){
      jumpOnClose=fromRecord
      pause()
      dialog.showModal()
      monochrome(false)
    }
    restore()
    current=item
    const section=item.section||'photos'
    const change=group!==groups.get(section)
    group=groups.get(section)
    index=group.indexOf(item)
    for(const tab of tabs.children)tab.setAttribute('aria-pressed',section===tab.dataset.section)
    const contact=$('contact')
    if(change){
      contact.innerHTML=group.map((entry,i)=>
        '<button data-item="'+i+'" aria-label="'+entry.name+'"><img loading="lazy" src="'+entry.src+'" alt=""></button>'
      ).join('')
    }
    contact.hidden=document.querySelector('.paging').hidden=group.length<2
    for(const [i,b] of [...contact.children].entries())b.setAttribute('aria-pressed',i===index)
    const thumb=contact.children[index]
    contact.scrollLeft=thumb.offsetLeft-(contact.clientWidth-thumb.offsetWidth)/2
    $('count').textContent=pad(index+1)+' / '+pad(group.length)
    $('returnRow').prepend($('attribution'))
    $('attribution').textContent=item.credit||''
    if(!item.credit&&item.links.length)$('attribution').innerHTML=external(...item.links[0])
    $('description').innerHTML='<div class="eyebrow">'+item.date+'</div><h3>'+item.name+'</h3>'+
      (item.match?'<p class="instruction">'+(instructed?'':'Drag the divider to compare. ')+(item.note||'The camera match is approximate.')+'</p>':'')+
      '<p>'+item.caption+'</p>'+
      '<div class="sources">'+item.links.slice(item.credit?0:1).map(([url,text])=>external(url,text)).join('')+' '+
      recordLink('plate-'+item.id)+'</div>'
    credit()
    $('jump').hidden=item.p==null||!available()
    frame.hidden=$('enlarge').hidden=!!item.video
    if(item.video)film(item)
    else plate(item)
    $('wallText').scrollTop=$('spread').scrollTop=0
  }
  function step(delta){show(group[(index+delta+group.length)%group.length].id)}
  tabs.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||b.getAttribute('aria-pressed')==='true')return
    const list=groups.get(b.dataset.section)
    show((list.find(item=>item.featured)||list[0]).id)
  }
  $('contact').onclick=e=>{
    const b=e.target.closest('button')
    if(b)show(group[b.dataset.item].id)
  }
  $('nextPrint').onclick=()=>step(1)
  $('previousPrint').onclick=()=>step(-1)
  $('gray').onclick=()=>monochrome(!mono)
  $('enlarge').onclick=()=>expand(true)
  $('leaveInspect').onclick=()=>expand(false)
  $('smaller').onclick=()=>fit(scale/1.55)
  $('fit').onclick=()=>fit(1,.5,.5)
  $('larger').onclick=()=>fit(scale*1.55)
  $('exitArchive').onclick=()=>dialog.close()
  $('jump').onclick=()=>{
    jumpOnClose=false
    dialog.close()
    if($('sheet').open)$('sheet').close()
    restore()
    jump(current.p)
  }
  // At higher magnifications, drag the divider to wipe or the image to pan.
  function pan(e){
    if(scale<=1)return
    const w=frame.clientWidth,h=frame.clientHeight
    const seam=frame.getBoundingClientRect().left+w*split/100
    if(!$('guide').hidden&&Math.abs(e.clientX-seam)<24)return
    const x=panX,y=panY
    return event=>fit(scale,(.5+x+(e.clientX-event.clientX)/w)/sx,(.5+y+(e.clientY-event.clientY)/h)/sy)
  }
  const wipe=value=>{instructed=true;split=setDivider($,value)}
  bindRange(divider,{change:wipe,pan,scroll:()=>!large})
  divider.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.ctrlKey||e.metaKey||e.altKey)return
    e.preventDefault()
    wipe(split+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?10:1))
  }
  let drag
  frame.onpointerdown=e=>{
    if(!$('guide').hidden||scale<=1||!e.isPrimary||e.button!==0)return
    e.preventDefault()
    frame.setPointerCapture(e.pointerId)
    drag=pan(e)
  }
  frame.onpointermove=e=>{if(frame.hasPointerCapture(e.pointerId))drag?.(e)}
  frame.onlostpointercapture=()=>{drag=null}
  dialog.onkeydown=e=>{
    if(e.target.matches('input,video')||e.altKey||e.ctrlKey||e.metaKey||large)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      step(e.key==='ArrowRight'?1:-1)
    }
  }
  dialog.oncancel=e=>{if(large){e.preventDefault();expand(false)}}
  dialog.onclose=()=>{
    if(dialog.open)return
    if(large)expand(false)
    restore()
    if(jumpOnClose&&current.p!=null&&available())jump(current.p)
    else refresh()
  }
  new ResizeObserver(()=>fit()).observe(mount)
  return {show,paint}
}
