import {$,clamp,label,content} from './ui.js'
import {icon} from './icons.js'

// Both popovers use ordinary buttons. Tab, arrow navigation, and Escape
// all leave focus on a visible control, including after a camera switch.
export function menus(){
  let open
  function close(focus=false){
    if(!open)return
    open.list.hidden=true
    open.button.setAttribute('aria-expanded','false')
    if(focus)open.button.focus({preventScroll:true})
    open=null
  }
  for(const menu of document.querySelectorAll('.menu')){
    const button=menu.querySelector('button'),list=menu.querySelector('.popup')
    function show(){
      close()
      open={button,list}
      button.setAttribute('aria-expanded','true')
      list.hidden=false
      const active=list.querySelector('[aria-pressed=true]')||list.querySelector('button')
      active.focus({preventScroll:true})
      active.scrollIntoView({block:'nearest'})
    }
    button.onclick=()=>list.hidden?show():close()
    menu.onkeydown=e=>{
      if(e.key==='Escape'){close(true);e.stopPropagation();return}
      if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
      e.preventDefault()
      e.stopPropagation()
      if(list.hidden){show();return}
      const items=[...list.querySelectorAll('button:not([hidden])')]
      const step=e.key==='ArrowDown'?1:-1
      const index=(items.indexOf(document.activeElement)+step+items.length)%items.length
      items[e.key==='Home'?0:e.key==='End'?items.length-1:index].focus()
    }
  }
  for(const event of ['pointerdown','focusin']){
    document.addEventListener(event,e=>{
      if(open&&!open.button.parentElement.contains(e.target))close()
    })
  }
  return {close,get open(){return !!open}}
}

export function rates(change){
  const choices=[.5,1,1.5,2,4]
  $('speeds').innerHTML=choices.map(n=>
    '<button aria-pressed="'+(n===1)+'" data-rate="'+n+'">'+n+'×<i>'+icon('check')+'</i></button>'
  ).join('')
  const compact=matchMedia('(max-width:600px) and (max-aspect-ratio:11/10)')
  function layout(){
    const target=compact.matches?$('speeds'):$('tools')
    target.append($('clean'),$('full'))
    const title=compact.matches?'Playback and display':'Playback speed'
    $('speeds').setAttribute('aria-label',title)
    label($('speed'),title+' · '+$('speed').textContent)
  }
  compact.addEventListener('change',layout)
  layout()
  $('speeds').onclick=e=>{
    const b=e.target.closest('button')
    if(!b?.dataset.rate)return
    for(const item of $('speeds').querySelectorAll('[data-rate]'))item.setAttribute('aria-pressed',item===b)
    $('speed').textContent=b.textContent
    label($('speed'),$('speeds').getAttribute('aria-label')+' · '+b.textContent)
    change(Number(b.dataset.rate))
  }
}

export function cameras({views,layer},change){
  const options=[{id:'story',name:'Story view'},...views]
  const list=$('views')
  const button=$('view')
  let selected=options[0],angle=0,zoom=1,enabled=false,available=false
  list.innerHTML=options.map(({id,name})=>
    '<button data-camera="'+id+'">'+name+'<i>'+icon('check')+'</i></button>'
  ).join('')+'<button id="'+layer.id+'" class="layer"><i>'+icon(layer.icon)+'</i>'+layer.name+'<i>'+icon('check')+'</i></button>'
  const toggle=$(layer.id)
  const buttons=list.querySelectorAll('[data-camera]')
  // A shot can offer a subset of the registered cameras. Keep every ID
  // selectable for deep links, which arrive before the first scene draw.
  let visible
  function setViews(subset){
    if(visible!==subset){
      visible=subset
      buttons.forEach((item,i)=>{
        const hide=i!==0&&!subset.includes(options[i])
        if(hide&&item===document.activeElement)buttons[0].focus()
        item.hidden=hide
      })
    }
    if(selected.id!=='story'&&!subset.includes(selected))select('story')
  }
  function reset(){angle=0;zoom=1}
  function select(id){
    selected=options.find(v=>v.id===id)??options[0]
    if(layer.requiresOrbit&&!selected.orbit)enabled=false
    reset()
    sync()
  }
  function sync(){
    for(const item of buttons){
      item.setAttribute('aria-pressed',selected.id===item.dataset.camera)
    }
    toggle.setAttribute('aria-pressed',enabled)
    const text=selected.name+(enabled?' · '+layer.name:'')
    content(button.querySelector('span'),selected.name)
    label(button,'Change camera · '+text)
    if($('inspect').hasAttribute('aria-pressed'))$('inspect').setAttribute('aria-pressed',enabled)
    button.classList.toggle('active',selected.id!=='story'||enabled)
    $('orientation').hidden=!selected.orbit
    document.body.classList.toggle('orbit',!!selected.orbit)
  }
  function switchLayer(){
    if(!available)return
    enabled=!enabled
    if(enabled&&layer.requiresOrbit&&!selected.orbit)select(layer.requiresOrbit)
    sync()
    change()
  }
  function update(i,live){
    $('cameras').hidden=!live
    available=live&&(!layer.available||layer.available(i))
    toggle.hidden=!available
    if(!available&&enabled){enabled=false;sync()}
    if(!live&&selected.id!=='story')select('story')
  }
  list.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b===toggle)return switchLayer()
    select(b.dataset.camera)
    change()
  }
  function orbit(turn,factor=1){
    angle+=turn
    zoom=clamp(zoom*factor,.63,1.63)
    change()
  }
  $('turnLeft').onclick=()=>orbit(-Math.PI/8)
  $('turnRight').onclick=()=>orbit(Math.PI/8)
  $('zoomIn').onclick=()=>orbit(0,1.19)
  $('zoomOut').onclick=()=>orbit(0,1/1.19)
  $('reset').onclick=()=>{reset();change()}
  sync()
  return {
    update,select,orbit,reset,switchLayer,
    home(){enabled=false;select('story')},
    get manual(){return !!selected.orbit},
    get layer(){return enabled},
    get mode(){return selected.id},
    get state(){return {mode:selected.id,angle,zoom,layer:enabled,setViews}}
  }
}
