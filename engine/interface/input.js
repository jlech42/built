import {$,clamp} from './ui.js'

export function rewindCue(node,events=document,storage=()=>localStorage){
  const key='built.rewind',listeners=new AbortController()
  let saved=false,copy=''
  function remember(){
    if(saved)return true
    saved=true
    try{storage().setItem(key,'1');return true}catch{return false}
  }
  function cancel(){
    copy=''
    listeners.abort()
    node.textContent=''
  }
  function start(keyboard){
    if(listeners.signal.aborted)return
    try{if(storage().getItem(key))return}catch{return}
    copy=keyboard?'Left arrow rewinds, right arrow advances':'Drag to rewind or fast-forward'
    for(const type of ['pointerdown','keydown','wheel','click','input','visibilitychange']){
      events.addEventListener(type,dismiss,{capture:true,signal:listeners.signal})
    }
    events.addEventListener('pointermove',e=>{
      if(e.movementX||e.movementY)dismiss()
    },{signal:listeners.signal})
  }
  function offset(seconds,reduced){
    if(!copy||seconds<2.5)return 0
    if(seconds>=5.5||!remember()){cancel();return 0}
    if(!node.textContent)node.textContent=copy
    return reduced?0:2.4*Math.sin(Math.PI*(seconds-2.5)/3)**2
  }
  function dismiss(){if(copy||!saved){remember();cancel()}}
  return {start,cancel,offset,dismiss,get active(){return !!copy}}
}

// Passive viewing keeps the historical caption. H is a separate, explicit
// choice to hide everything, including that caption, even while paused.
export function playbackControls(menu){
  const root=document.body
  let running=false,keyboard=false,timer
  function reveal(){
    clearTimeout(timer)
    root.classList.remove('watching')
    if(!running||keyboard)return
    timer=setTimeout(()=>{
      if(menu.open||root.classList.contains('clean')||root.querySelector('dialog[open]'))return
      if(root.querySelector('#scrub:hover,button:active'))return
      root.classList.add('watching')
    },2400)
  }
  function point(e){
    if(e.type==='pointermove'&&!e.movementX&&!e.movementY&&e.pointerType==='mouse')return
    keyboard=false
    if(running)reveal()
  }
  for(const event of ['pointerdown','pointermove','pointerup','pointercancel']){
    document.addEventListener(event,point,true)
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab')keyboard=true
    reveal()
  },true)
  document.addEventListener('focusin',reveal)
  return playing=>{
    if(playing===running)return
    running=playing
    reveal()
  }
}

export function controls({toggle,skip,go,home,shift,clean,menu,view,dismissEnding}){
  const stage=$('stage'),surface=$('surface')
  const tidy=()=>document.body.classList.contains('clean')
  const title=()=>document.body.classList.contains('title')
  let drag,keyboard=false
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||e.target.closest('.popup'))return
    e.preventDefault()
    menu.close()
    const dx=e.deltaX,dy=e.deltaY
    if(view.manual&&Math.abs(dx)>Math.abs(dy))view.orbit(dx*.0032)
    else{
      const step=(Math.abs(dx)>Math.abs(dy)?dx:dy)*(e.deltaMode===1?.42:e.deltaMode===2?10:.024)
      shift(clamp(step,-12,12))
    }
  },{passive:false})
  surface.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,menu:menu.open}
    surface.setPointerCapture(e.pointerId)
  }
  surface.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.axis){
      if(Math.hypot(dx,dy)<6)return
      drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y'
    }
    drag.x=e.clientX;drag.y=e.clientY
    if(drag.axis==='x'&&view.manual)view.orbit(dx/innerWidth*4.8)
    else shift((drag.axis==='x'?dx/innerWidth:-dy/innerHeight)*40)
  }
  surface.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.axis&&!drag.menu&&!title()){
      if(tidy())clean(false)
      else toggle()
    }
    drag=null
  }
  surface.onpointercancel=surface.onlostpointercapture=()=>{drag=null}

  // Space activates a keyboard-focused button, but still toggles the story
  // after clicking other controls with the mouse.
  document.addEventListener('pointerdown',()=>keyboard=false,true)
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab')keyboard=true
    if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return
    const key=e.key.toLowerCase()
    if(key==='tab'){if(tidy())clean(false);return}
    if(key==='escape'){menu.close(true);clean(false);dismissEnding();return}
    if(key===' '&&(keyboard||menu.open||e.target.closest('#ending'))&&e.target.closest('button,a'))return
    if(['arrowleft','arrowup','arrowdown','arrowright'].includes(key)){
      const direction=key==='arrowright'||key==='arrowup'?1:-1
      if(e.shiftKey)skip(direction)
      else shift(direction*(e.target===$('seek')?.5:3),true)
    }else if(key==='home')home()
    else if(key==='end')go(1)
    else if([' ','k','m','h','f','a','c'].includes(key)){
      if(!e.repeat){
        if(key===' '||key==='k')toggle()
        if(key==='h'&&!title())clean(!tidy())
        if(key==='m'&&!$('sound').hidden)$('sound').click()
        if(key==='f'&&!$('full').hidden)$('full').click()
        if(key==='a'||key==='c'){
          clean(false)
          const button=$(key==='a'?'archive':'chapters')
          if(!button.hidden)button.click()
        }
      }
    }else return
    e.preventDefault()
  })
}
