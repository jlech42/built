import {moments,momentAt,gate} from '../cinematography/moments.js'
import {clock} from '../construction/timeline.js'
import {$} from '../../../engine/interface/ui.js'

export function projection(){
  const stage=$('stage'),plate=$('plate'),mounted=new Map()
  // Keep the archival image separate from the model. Even a slow or failed
  // image request leaves an unobscured, fully playable reconstruction.
  function prepare(m){
    if(!mounted.has(m.key)){
      const image=new Image()
      image.alt=m.name+' · Lewis Hine'
      image.hidden=true
      image.onload=()=>{image.hidden=false}
      image.src=m.print.src
      mounted.set(m.key,image)
    }
    return mounted.get(m.key)
  }
  function place(element,x,y,width,height){
    Object.assign(element.style,{left:(x-width/2)*100+'%',top:(y-height/2)*100+'%',
      width:width*100+'%',height:height*100+'%'})
  }
  let current
  return ({t,mode},aspect,film)=>{
    const seconds=clock.onScreen(t)
    const m=mode==='story'&&momentAt(seconds)
    if(!m){
      if(current){
        document.body.classList.remove('study')
        plate.hidden=true
        plate.replaceChildren()
        $('world').style.cssText=''
        current=null
      }
      const next=moments.find(s=>s.start>seconds&&s.start-seconds<=6)
      if(next)prepare(next)
      return
    }
    const image=prepare(m)
    if(current!==image){
      current=image
      plate.replaceChildren(image)
      document.body.classList.add('study')
      plate.hidden=false
    }
    const {x,y,width,height}=gate(m,aspect)
    place(plate,x,y,width,height)
    image.style.opacity=m.exposure
    plate.style.setProperty('--iris',m.iris)
    stage.style.setProperty('--silver',m.iris*.88)
    if(film?.hidden){
      place($('world'),x,y,width,height)
    }else if(film){
      // Reverse the framing baked into the 1088×656 master, then lay it out
      // for the new screen. Keep both axes at the same magnification.
      const master=1088/656,recorded=gate(m,master)
      const h=height/recorded.height,w=h*master/aspect
      place($('world'),x+(.5-recorded.x)*w,y+(.5-recorded.y)*h,w,h)
    }
  }
}
