import {momentAt} from '../cinematography/moments.js'
import {projection} from './exposure.js'
import {levelView} from '../cinematography/levels.js'
import {annotate} from './annotations.js'
import {clock} from '../construction/timeline.js'
import {clamp} from '../research/survey.js'
import {$} from '../../../engine/interface/ui.js'

export function stage(onRecorded){
  const canvas=$('model'),plate=$('plate'),expose=projection()
  let stacked=false,edge=0
  let model,cameraFor,film,still,media,request,playingFilm=false,first=true,lastWidth,lastHeight,scale=1
  let width=0,height=0,slow=0,previous=0
  function recorded(){
    if(film)return
    model=null
    document.body.classList.add('fallback')
    canvas.hidden=true
    film=document.createElement('video')
    film.muted=true
    film.playsInline=true
    film.preload='auto'
    film.poster='empire-state/chapters/1.webp'
    film.addEventListener('loadeddata',()=>{if(request)draw(request)})
    // A paused slider drag has no animation loop to clear this for us.
    film.addEventListener('canplay',()=>{$('loading').hidden=true})
    film.addEventListener('seeked',()=>{if(film.readyState>=2)$('loading').hidden=true})
    film.addEventListener('error',stillFrames,{once:true})
    $('world').append(film)
    onRecorded()
  }
  function stillFrames(){
    if(film.hidden)return
    // Keep chapter navigation and the complete illustrated archive usable
    // even if a device can decode neither WebGL nor the AVC recording.
    film.hidden=true
    still=document.createElement('img')
    still.alt=''
    $('world').append(still)
    if(request)draw(request)
  }
  async function recording(){
    // Stream on hosts with byte serving. On a basic Python server the
    // same request returns the full file, so retain it for reverse seeks.
    try{
      const url='empire-state/fallback.mp4'
      const file=await fetch(url,{headers:{Range:'bytes=0-0'}})
      if(!file.ok)throw new Error('Recording unavailable')
      film.src=file.status===206?url:URL.createObjectURL(await file.blob())
    }catch{stillFrames()}
  }
  function video({t,running,speed,chapter}){
    if(film.hidden){
      const shot=momentAt(clock.onScreen(t))
      const src=shot?'empire-state/archive/'+shot.key+'-model.webp':'empire-state/chapters/'+(chapter+1)+'.webp'
      if(still.getAttribute('src')!==src)still.src=src
      return
    }
    if(!media&&!document.body.classList.contains('title'))media=recording()
    if(film.readyState<1){
      const poster='empire-state/chapters/'+(chapter+1)+'.webp'
      if(film.getAttribute('poster')!==poster)film.poster=poster
      return
    }
    const seconds=clock.onScreen(t)
    film.playbackRate=speed
    if(Math.abs(film.currentTime-seconds)>(running?.21:.018)&&(!film.seeking||!running))film.currentTime=seconds
    if(playingFilm===running)return
    playingFilm=running
    if(running)film.play().catch(()=>{playingFilm=false})
    else film.pause()
  }
  async function prepare(){
    try{
      const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false})
      if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048)return recorded()
      canvas.addEventListener('webglcontextlost',recorded,{once:true})
      const [{world},director]=await Promise.all([
        import('../models/world.js'),import('../cinematography/director.js')
      ])
      if(film)return
      cameraFor=director.cameraFor
      model=world(canvas,gl)
      draw(request??{t:0,mode:'story',angle:0,zoom:1,running:false,chapter:0,speed:1})
    }catch(error){
      console.warn('Using the recorded reconstruction',error)
      recorded()
    }
  }
  function draw(params){
    request=params
    if(!width||!height)measure()
    expose(params,width/height,film)
    // Only the empty matte crosses the caption gutter during the approach.
    // The print develops later, entirely inside it at the camera's scale.
    if(edge&&!plate.hidden){
      const box=plate.style
      if(stacked){
        const available=edge-parseFloat(box.top)
        if(parseFloat(box.height)>available)box.height=available+'%'
      }else{
        const left=parseFloat(box.left)
        if(left<edge){
          box.width=(parseFloat(box.width)+left-edge)+'%'
          box.left=edge+'%'
        }
      }
    }
    if(film){
      // Apply the recorded framing to the media inside the viewport.
      // On leaving a study, the empty placement restores normal playback.
      const frame=$('world').style,source=(still??film).style
      if(frame.width||source.width){
        for(const key of ['left','top','width','height']){
          source[key]=frame[key]
          frame[key]=''
        }
      }
      $('loading').hidden=film.hidden||film.readyState>=2||document.body.classList.contains('title')
      return video(params)
    }
    if(!model){
      $('loading').hidden=document.body.classList.contains('title')
      return
    }
    const {t,mode,angle,zoom,running,frame}=params
    const now=performance.now()
    if(running&&previous){
      if(now-previous>38)slow++
      else slow=Math.max(0,slow-1)
      if(slow>9&&scale>.68){scale*=.84;slow=0}
    }
    previous=running?now:0
    // Increase detail on pause. Limit multisample memory at large sizes.
    const pixels=running?2200000*scale*scale:3400000
    const dpr=clamp(Math.min(window.devicePixelRatio||1,Math.sqrt(pixels/(width*height))),.35,2)
    const w=Math.round(width*dpr),h=Math.round(height*dpr)
    if(w!==lastWidth||h!==lastHeight||first){
      model.resize(width,height,dpr)
      lastWidth=w; lastHeight=h
    }
    const guide=mode==='guide'?levelView(t,width/height):null
    model.draw(t,guide?.pose??cameraFor(t,width/height,mode,angle,zoom),{frame})
    if(guide)annotate(guide.tags,model.camera,width,height)
    first=false
    $('loading').hidden=true
  }
  function measure(){
    width=Math.max(1,$('stage').clientWidth);height=Math.max(1,$('stage').clientHeight)
    stacked=width/height<=1.1
    const compact=width>=700&&(width<1440||width/height<1.6)
    edge=compact?(stacked?54:36):0
    $('stage').style.setProperty('--study-edge',(edge||100)+'%')
  }
  new ResizeObserver(()=>{
    measure()
    if(request)draw(request)
  }).observe($('stage'))
  return {prepare,draw,get ready(){return Boolean(model||film&&(film.readyState>=2||film.hidden))},get live(){return Boolean(model)}}
}
