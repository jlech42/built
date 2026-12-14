import {player} from '../../../engine/interface/player.js'
import {chapters,clock} from '../construction/sequence.js'
import {archive,about,notes,sources} from './archive.js'

const canvas=document.getElementById('model'),still=document.getElementById('still')
// Audio is only needed in the player. Keep the actual toggle synchronous
// so the AudioContext is still created by the visitor’s gesture.
const sound={update(){},toggle(){return false}}
let draw,study
// gallery() mounts the world only for a live match. If WebGL fails
// after a deep link opened, use the same fixed view as a cold fallback.
archive.renderMatch=item=>{
  if(draw)return draw(item.p,false,0,false,1,item.match)
  if(still.getAttribute('src')!==item.fixed)still.src=item.fixed
}
const scene={
  async prepare(refresh){
    const button=document.getElementById('sound')
    button.disabled=true
    import('./audio.js').then(module=>{
      Object.assign(sound,module.sound)
      button.disabled=false
    }).catch(()=>{button.hidden=true})
    const fallback=()=>{
      draw=null
      for(const item of archive.items)item.match=item.fixed
      document.body.classList.add('fallback')
      canvas.hidden=true
      still.hidden=false
      refresh()
    }
    canvas.addEventListener('webglcontextlost',fallback,{once:true})
    try{
      if(!canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true}))return fallback()
      const {world,studyCaption}=await import('../models/world.js')
      const paint=await world(canvas)
      study=studyCaption
      if(!canvas.hidden)draw=paint
    }catch(error){
      console.warn('Using chapter stills',error)
      fallback()
    }
  },
  get live(){return !!draw},
  draw({p,intro,index,angle,layer,zoom,mode}){
    if(draw){
      draw(p,intro,-angle,layer,zoom,false,mode!=='orbit')
      if(intro)document.body.classList.add('live-title')
    }else{
      document.body.classList.remove('live-title')
      const src='statue-of-liberty/still'+(intro?0:index+1)+'.webp'
      if(still.getAttribute('src')!==src)still.src=src
    }
  }
}
const cutaway=i=>i>=13||i>=3&&i<=5
const marks=[[1875,'1875'],[1878.45,'1878'],[1881,'1881'],[1884.51,'1884'],[1885.458,'1885'],
  [1886.304,'Apr 1886'],[1886.5,'Summer'],[1886.68,'Autumn'],[1886.83,'Oct 1886']]
player({
  scene,sound,archive,about,notes,sources,duration:clock.duration,resetOrbit:true,
  perspective:({zoom})=>Math.min(1,zoom),
  views:[{id:'orbit',name:'Orbit view',orbit:true}],
  layer:{id:'cut',icon:'frame',name:'Cutaway',available:cutaway},
  marks:marks.map(([t,label])=>[clock.pos(t),label]),
  chapters:chapters.map(([t,,label,name],i)=>({
    p:clock.pos(t),name,date:label.split(' · ')[1],image:'statue-of-liberty/chapters/'+(i+1)+'.webp'
  })),
  describe(p,i,mode){
    const [,,date,,caption]=chapters[i]
    let action
    if(i>=1&&i<=5||i>=9&&i<=11)action={id:archive.first({index:i}),archive:true,icon:'compare',text:'Compare photo'}
    else if(cutaway(i))action={id:'cut',icon:'frame',text:'Cutaway'}
    const cut=document.getElementById('cut')?.getAttribute('aria-pressed')==='true'
    return {date,caption:draw&&study(p,i,mode==='story',cut)||caption,action}
  }
})
