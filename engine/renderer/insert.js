import {Color} from './three.js'

// A second, local-scale scene can take over the canvas without another WebGL
// context, render loop, or clock. Restore the host state before the next shot.
export function insert(renderer,scene){
  let width=0,height=0
  const color=new Color()
  return function paint(seconds,w,h){
    const auto=renderer.autoClear,target=renderer.getRenderTarget()
    const alpha=renderer.getClearAlpha()
    renderer.getClearColor(color)
    try{
      if(width!==w||height!==h){
        scene.resize(w,h)
        width=w;height=h
      }
      renderer.autoClear=true
      renderer.setClearColor(0,0)
      scene.draw(seconds,0)
      return scene.cam
    }finally{
      renderer.setRenderTarget(target)
      renderer.setClearColor(color,alpha)
      renderer.autoClear=auto
    }
  }
}

// Without WebGL, seek the same edit in a local recording. Keep just the last
// seek while the decoder is busy, so dragging backward never fills a queue.
export function recordedInsert(parent,source){
  const film=document.createElement('video')
  film.playsInline=film.muted=true
  film.hidden=true
  film.setAttribute('aria-hidden','true')
  let wanted=null,loaded=false,failed=false,requested=false
  async function load(){
    requested=true
    try{
      // Some static hosts serve the whole MP4 even for range requests.
      // A local blob is always seekable, in both directions.
      const response=await fetch(source)
      if(!response.ok)throw Error('Missing film')
      film.src=URL.createObjectURL(await response.blob())
      film.load()
    }catch{
      failed=true;film.hidden=true
    }
  }
  function seek(){
    if(wanted===null||!loaded||film.seeking||failed)return
    if(Math.abs(film.currentTime-wanted)>.02)film.currentTime=wanted
    else film.hidden=false
  }
  film.addEventListener('loadeddata',()=>{loaded=true;seek()})
  film.addEventListener('seeked',()=>{
    if(wanted!==null&&!failed)film.hidden=false
    seek()
  })
  film.addEventListener('error',()=>{failed=true;film.hidden=true})
  parent.append(film)
  return seconds=>{
    wanted=seconds
    if(seconds===null){film.hidden=true;return false}
    if(!requested)load()
    seek()
    return !film.hidden
  }
}
