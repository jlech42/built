import {player} from '../../../engine/interface/player.js'
import {$} from '../../../engine/interface/ui.js'
import {sound} from './sound.js'
import {month,pos,duration,liftTime,fromTick} from '../construction/timeline.js'
import {moments} from '../cinematography/moments.js'
import {titleStart,titleEnd} from '../cinematography/cinematography.js'
import {phaseAt,phases,cameras} from '../lift/motion.js'
import {chapters,events,detailCaption,about,credits,references,link} from '../research/history.js'
import {archive,nearest} from './archive.js'
import {plate} from './plates.js'

const dates=Array.from({length:53},(_,i)=>new Date(1933,i,1).toLocaleDateString('en-US',{month:'long',year:'numeric'}))
function date(t){
  if(t>=52.87)return 'May 28, 1937'
  if(t>=52.84)return 'May 27, 1937'
  if(t>=51.84)return 'April 27, 1937'
  return t<1?'January 5, 1933':dates[Math.floor(t)]
}
const recordedViews=[]
const liftViews=cameras.slice(1).map((name,i)=>({id:'lift-'+(i+1),name}))
const bridgeViews=[
  ['wide','Fixed panorama'],['marin','Marin tower'],['deck','Roadway'],
  ['fort','Fort Point'],['aerial','Aerial view'],['water','Water level']
].map(([id,name])=>({id,name}))
let model,lost=false
const scene={
  async prepare(refresh){
    const module=await import('../models/world.js')
    await module.ready
    model=module
    const world=$('world'),canvas=world.querySelector('canvas')
    function status(interrupted){
      lost=interrupted
      document.body.classList.toggle('loading',lost)
      $('loading').hidden=!lost
      refresh()
    }
    canvas.addEventListener('webglcontextlost',()=>status(true))
    canvas.addEventListener('webglcontextrestored',()=>status(false))
    world.querySelector('video')?.addEventListener('seeked',refresh)
  },
  get ready(){return !lost},
  get titleDuration(){return model?.accelerated?16:0},
  draw({p,intro,mode,layer,titleTime,setViews}){
    const t=month(p),lifting=!intro&&liftTime(t)!==null
    const options=!lifting?bridgeViews:model.liveLift?liftViews:recordedViews
    setViews(options)
    if(options===recordedViews)$('cameras').hidden=true
    if(!intro)model.draw(t,1+options.findIndex(v=>v.id===mode),layer)
    else if(model.accelerated){
      model.draw(titleStart+(titleEnd-titleStart)*titleTime/16,'title',false)
      document.body.classList.add('live-title')
    }
  }
}
player({
  duration,fromTick,sound,scene,about,sources:credits,
  views:[...bridgeViews,...liftViews],
  perspective:({mode})=>mode==='story'||mode.startsWith('lift-')?1:.32,
  layer:{id:'measure',name:'Dimensions',icon:'measure'},
  marks:[[0,'Jan 1933'],[pos(12),'1934'],[pos(24),'1935'],[pos(36),'1936'],[pos(48),'1937'],[1,'May 1937']],
  chapters:chapters.map(([t,name],i)=>({
    p:pos(t),date:date(t),name,image:'golden-gate/chapters/'+(i+1)+'.webp',
    shots:moments.filter(m=>m.start>=t&&m.start<(chapters[i+1]?.[0]??Infinity))
      .map(m=>({key:m.key,p:pos(m.start),end:pos(m.end),name:m.name}))
  })),
  describe(p,i,mode){
    const t=month(p),lift=liftTime(t)
    const phase=lift===null?null:phases[phaseAt(lift)]
    const [start,,text]=chapters[i]
    const detail=mode==='story'?detailCaption(t):null
    const event=events.findLast(([d])=>d<=t&&d>start)
    return {
      date:phase?'Spring 1935 · '+phase[0]:date(t),
      title:phase?'The lift':t>=51.84&&t<52.84?'The last rivet':undefined,
      caption:phase?.[1]||detail||event?.[1]||text,
      action:t>=52.84?{id:'film',archive:true,text:'Opening film',icon:'film'}:
        {id:nearest(t,mode),archive:true,text:'Compare photo',icon:'compare'}
    }
  },
  notes(i){
    const [,,,title,one,two]=chapters[i]
    return '<h3>'+title+'</h3>'+plate(i)+'<p>'+one+'</p><p>'+two+'</p>'+
      link(...references[i])
  },
  archive:archive((...args)=>model?.draw(...args))
})
