import {$,content,clamp,label} from './ui.js'
import {icon} from './icons.js'
import {timeline,frameDate} from './timeline.js'
import {menus,rates,cameras} from './views.js'
import {controls,playbackControls,rewindCue} from './input.js'
import {exhibits} from './exhibits.js'

// One normalized playhead. Projects translate it into their own dates,
// illustrations and sounds. Nothing in the transport advances the model
// while a panel is open, a recording is buffering, or the tab is hidden.
export function player(project){
  const {duration,chapters,scene,sound}=project
  const root=document.body,reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let p=0,intro=true,playing=false,speed=1,target=null,prepared=false,failed=false
  let raf=0,last=0,titleTime=0,notice,previousIndex=-1,previousAction
  const menu=menus()
  const motion=$('motion'),recovery=$('recovery'),world=$('world')
  let paused=false,lost,deadline
  const ready=()=>prepared&&!lost&&(scene.ready!==false||intro&&scene.live===false)
  const moving=()=>intro&&!paused&&!reduce.matches&&titleTime<scene.titleDuration
  function wake(){
    if(lost?.hidden)lost=null
    titleControl()
    paint()
    if(playing||moving()||target!==null)schedule()
  }
  // Capture also covers canvases inserted during prepare. Let projects
  // substitute video or stills before deciding whether to wait for GL.
  world.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=e.target
    setTimeout(wake,0)
  },true)
  world.addEventListener('webglcontextrestored',()=>{lost=null;setTimeout(wake,0)},true)
  for(const type of ['waiting','canplay','loadeddata','error'])world.addEventListener(type,e=>{
    if(e.target.tagName==='VIDEO')setTimeout(wake,0)
  },true)
  $('retry').onclick=()=>location.reload()
  function titleControl(){
    const hide=!intro||!ready()||reduce.matches||!(titleTime<scene.titleDuration)
    if(hide&&document.activeElement===motion)$(intro?'begin':'play').focus()
    motion.hidden=hide
    if(!hide)motion.textContent=paused?'Resume motion':'Pause motion'
  }
  motion.onclick=()=>{paused=!paused;titleControl();if(!paused)schedule()}

  const ending=$('ending')
  function dismissEnding(){
    if(ending.hidden)return
    if(ending.contains(document.activeElement))$('play').focus({preventScroll:true})
    ending.hidden=true
  }
  const showPlayback=playbackControls(menu)
  const cue=rewindCue($('rewind'))
  const rail=timeline(project,where=>{cue.dismiss();go(where)})
  const view=cameras(project,()=>{menu.close(true);paint()})
  const panels=exhibits(project,{
    position:()=>({p,index:rail.chapterAt(p),intro,mode:view.mode}),
    available:()=>!failed,
    matchReady:ready,
    pause(){dismissEnding();pause()},home,refresh:paint,
    jump(where,camera='story'){
      view.select(camera)
      go(where)
      $('play').focus({preventScroll:true})
    }
  })
  const scrollText=$('scroll').querySelector('span')
  const coarse=matchMedia('(pointer:coarse)')
  function prompt(){
    if(!failed)content(scrollText,coarse.matches?'Swipe to explore':'Scroll to explore')
  }
  coarse.addEventListener('change',prompt)
  prompt()
  function hint(text){
    clearTimeout(notice)
    $('hint').textContent=text
    $('hint').hidden=false
    notice=setTimeout(()=>{$('hint').hidden=true},2100)
  }
  function action(link){
    const key=link?.id
    if(key===previousAction)return
    previousAction=key
    $('compare').hidden=!link?.archive
    $('inspect').hidden=!link||!!link.archive
    if(!link)return
    const b=$(link.archive?'compare':'inspect')
    b.querySelector('i').innerHTML=icon(link.icon)
    b.querySelector('span').textContent=link.text
    if(link.id===project.layer.id)b.setAttribute('aria-pressed',view.layer)
    else b.removeAttribute('aria-pressed')
    b.onclick=()=>{
      if(link.archive)panels.item(link.id)
      else if(link.camera){view.select(link.camera);paint()}
      else view.switchLayer()
    }
  }
  function paint(){
    const blocked=!ready()&&!failed
    if(blocked){
      if(raf)cancelAnimationFrame(raf)
      raf=last=0
      if(!deadline)deadline=setTimeout(()=>{recovery.hidden=false;$('loading').hidden=true},10000)
    }else if(deadline){
      clearTimeout(deadline)
      deadline=0
      if(recovery.contains(document.activeElement))$(intro?'begin':'play').focus()
      recovery.hidden=true
      $('loading').hidden=true
    }
    const running=playing&&!blocked
    // The bridge exposes acceleration through its live title duration.
    if(cue.active&&prepared&&(!running||!(scene.live??scene.titleDuration)))cue.cancel()
    // Only the displayed frame takes the detour. Never seek the clock.
    const offset=cue.offset(p*duration,reduce.matches)
    showPlayback(running&&!cue.active)
    render(p-offset/duration)
  }
  function render(p){
    if($('collection').open){panels.paint();return}
    const index=rail.chapterAt(p)
    if(index!==previousIndex){
      if(project.resetOrbit)view.reset()
      previousIndex=index
    }
    const live=prepared&&scene.live!==false
    if(prepared)view.update(index,live)
    else $('cameras').hidden=true
    const info=project.describe(p,index,view.mode)
    const heading=info.title||chapters[index].name
    content($('date'),info.date)
    content($('heading'),heading)
    content($('caption'),info.caption)
    action(live||info.action?.archive?info.action:null)
    const command=playing?'Pause':p>=1?'Replay':'Play'
    if($('play').getAttribute('aria-label')!==command)label($('play'),command,command.toLowerCase(),'Space')
    // A study's placement in the edit cannot date the exposure.
    const shot=view.mode==='story'&&chapters[index].shots?.find(s=>p>=s.p&&p<s.end)
    const date=frameDate(info,shot)
    rail.update(p,intro?'Title · '+date:date+' · '+heading,date,view.mode)
    const pose=view.state
    if(prepared&&!lost){
      scene.draw({...pose,p,index,intro,titleTime,running:playing,speed})
    }else $('loading').hidden=intro&&!lost||!recovery.hidden
    sound.update(p*duration,playing&&ready(),project.perspective?.(pose))
  }
  function schedule(){
    if(ready()&&!raf&&!document.hidden&&!document.querySelector('dialog[open]'))raf=requestAnimationFrame(frame)
  }
  function frame(now){
    raf=0
    let ended=false
    const dt=last?clamp((now-last)/1000,0,.1):0
    last=now
    if(moving()&&ready()){
      titleTime=Math.min(scene.titleDuration,titleTime+dt)
      if(!moving())titleControl()
    }
    if(playing&&ready()){
      p=clamp(p+dt*speed/duration)
      if(p>=1){playing=false;ended=true}
    }else if(target!==null){
      p+=(target-p)*(reduce.matches?1:1-Math.exp(-dt*17))
      if(Math.abs(target-p)<.00002){p=target;target=null}
    }
    paint()
    if(ended){
      clean(false)
      menu.close()
      content($('endTitle'),$('intro').querySelector('h1').textContent)
      content($('endDate'),$('date').textContent)
      ending.hidden=false
      ending.querySelector('button').focus({preventScroll:true})
    }
    if(playing||target!==null||moving())schedule()
    else last=0
  }
  function stop(){
    if(raf)cancelAnimationFrame(raf)
    raf=last=0
    target=null
    playing=false
    if(!intro)sound.update(p*duration,false)
  }
  function pause(){
    stop()
    menu.close()
    rail.leave()
    paint()
  }
  function titleMode(on){
    if(intro===on)return titleControl()
    intro=on
    root.classList.toggle('title',on)
    $('intro').hidden=!on
    $('story').hidden=$('controls').hidden=on
    titleControl()
    $('hint').hidden=true
    rail.leave()
  }
  function home(){
    dismissEnding()
    stop()
    menu.close()
    clean(false)
    p=titleTime=0
    view.home()
    titleMode(true)
    paint()
    $('begin').focus({preventScroll:true})
    if(moving())schedule()
  }
  function go(where,run=false){
    if(failed)return
    dismissEnding()
    stop()
    menu.close()
    titleMode(false)
    p=clamp(where)
    playing=run&&!rail.dragging
    paint()
    if(playing)schedule()
  }
  function toggle(event){
    if(rail.dragging)return
    if(failed){location.reload();return}
    if(playing){pause();return}
    const focus=intro
    if(intro)cue.start(!event?.detail)
    if(p===1)view.home()
    go(p>=1?0:p,true)
    if(event?.detail)event.currentTarget?.blur()
    else if(focus)$('play').focus({preventScroll:true})
  }
  function shift(seconds,immediate=false){
    if(failed||rail.dragging||!seconds||intro&&seconds<0)return
    cue.dismiss()
    if(seconds<0)dismissEnding()
    const start=target??p
    if(!start&&seconds<0&&!immediate){home();return}
    const dest=clamp(start+seconds/duration)
    if(immediate||reduce.matches||!ready())return go(dest)
    if(playing||intro)stop()
    titleMode(false)
    target=dest
    schedule()
  }
  function skip(dir){
    if(rail.dragging)return
    if(intro){if(dir>0)go(0);return}
    const chapter=dir>0?chapters.find(c=>c.p>p+.04/duration):chapters.findLast(c=>c.p<p-.85/duration)
    if(!chapter&&dir<0)return home()
    go(chapter?.p??1,playing)
  }
  function clean(on){
    if(on&&intro)return
    if(on)dismissEnding()
    const prior=root.classList.contains('clean')
    if(on===prior)return
    root.classList.toggle('clean',on)
    $('restore').hidden=!on
    $('hint').hidden=true
    menu.close()
    $(on?'restore':$('clean').closest('.popup')?'speed':'clean').focus({preventScroll:true})
  }
  $('play').onclick=$('begin').onclick=$('replay').onclick=toggle
  document.addEventListener('focusin',e=>{if(e.target.closest('.popup'))dismissEnding()})
  $('scroll').onclick=()=>{go(0);$('play').focus({preventScroll:true})}
  $('prev').onclick=()=>skip(-1)
  $('next').onclick=()=>skip(1)
  $('clean').onclick=()=>clean(true)
  $('restore').onclick=()=>clean(false)
  rates(rate=>{speed=rate;menu.close(true);paint()})
  controls({toggle,skip,go,home,shift,clean,menu,view,dismissEnding})
  $('sound').hidden=!(window.AudioContext||window.webkitAudioContext)
  $('sound').onclick=()=>{
    try{
      const on=sound.toggle()
      $('sound').setAttribute('aria-pressed',on)
      label($('sound'),on?'Mute sound':'Enable sound',on?'volume':'mute','M')
      if(!playing)hint(on?'Sound on during playback':'Sound off')
    }catch{hint('Sound is unavailable in this browser.')}
  }
  $('full').hidden=!document.fullscreenEnabled
  $('full').onclick=async()=>{
    menu.close(true)
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{hint('Fullscreen is unavailable here.')}
  }
  document.addEventListener('fullscreenchange',()=>{
    const full=!!document.fullscreenElement
    label($('full'),full?'Exit fullscreen':'Enter fullscreen',full?'exit':'full','F')
  })
  function resumeTitle(){
    if(moving())schedule()
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resumeTitle())
  for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',resumeTitle)
  reduce.addEventListener('change',()=>{
    titleControl()
    if(reduce.matches)pause()
    else resumeTitle()
  })
  window.addEventListener('resize',paint)

  function followLink(initial=false){
    const link=new URLSearchParams(location.hash.slice(1))
    const sceneKey=new URLSearchParams(location.search).get('scene')
    if(sceneKey!==null||link.has('t')||link.has('archive')||link.has('compare'))cue.cancel()
    const shot=sceneKey&&chapters.flatMap(c=>c.shots||[]).find(s=>s.key===sceneKey)
    const time=Number(link.get('t'))
    if(shot||link.has('t')&&Number.isFinite(time)){
      view.select(link.get('view'))
      go(shot?shot.p:time/duration)
    }
    if(link.has('archive'))panels.item(link.get('archive'),initial&&intro)
    else if(link.has('compare'))panels.open('archive')
  }
  paint()
  // Bind navigation immediately. Dynamic imports let the title paint while
  // shaders, textures and the site's own fallback are being prepared.
  scene.prepare(wake).then(()=>{
    prepared=true
    root.classList.remove('loading')
    $('loading').hidden=true
    wake()
  }).catch(error=>{
    console.error('Unable to load the reconstruction.',error)
    failed=true
    prepared=false
    root.classList.remove('loading','live-title')
    root.classList.add('unavailable')
    $('chapters').hidden=$('sound').hidden=$('transport').hidden=true
    $('begin').innerHTML='<i>'+icon('replay')+'</i>Retry'
    $('scroll').innerHTML='<i>'+icon('photos')+'</i>Open archive'
    $('scroll').onclick=()=>panels.open('archive')
    home()
    $('loading').hidden=true
    hint('The reconstruction could not load. You can still browse the archive.')
  })
  followLink(true)
  window.addEventListener('hashchange',()=>followLink())
}
