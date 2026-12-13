import {player} from '../../../engine/interface/player.js'
import {sound} from './audio.js'
import {chapters,clock,jointStudy,jointCaption} from '../construction/sequence.js'
import {archive,about,notes,sources} from './archive.js'

const canvas=document.getElementById('model'),still=document.getElementById('still')
let draw
const scene={
  async prepare(refresh){
    const fallback=()=>{
      draw=null
      document.body.classList.add('fallback')
      canvas.hidden=true
      still.hidden=false
      refresh()
    }
    canvas.addEventListener('webglcontextlost',fallback,{once:true})
    try{
      if(!canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true}))return fallback()
      const {world}=await import('../models/world.js')
      const paint=await world(canvas)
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
    if(i>=2&&i<=5)action={id:archive.first({index:i}),archive:true,icon:'compare',text:'Compare photo'}
    else if(cutaway(i))action={id:'cut',icon:'frame',text:'Cutaway'}
    // The player updates the layer toggle before describing each frame.
    if(i===14&&scene.live){
      const cut=document.getElementById('cut').getAttribute('aria-pressed')==='true'
      if(jointStudy(p,mode==='story',cut))return {date,caption:jointCaption,action}
      if(cut)return {date,caption:'The cutaway exposes the bars that follow the robe. Short ties carry the load back to the iron frame.',action}
    }
    return {date,caption,action}
  }
})
