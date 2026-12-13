import {moments,momentAt} from '../cinematography/moments.js'
import {player} from '../../../engine/interface/player.js'
import {clock,day,opening,dateLabel,timeAt} from '../construction/timeline.js'
import {captionAt,chapters} from '../research/history.js'
import {guideCaption} from '../cinematography/levels.js'
import {stage} from './stage.js'
import {sound} from './audio.js'
import {about,archive,bibliography,notes} from './archive.js'

let refresh
const model=stage(()=>refresh?.())
const scene={
  async prepare(repaint){
    refresh=repaint
    await model.prepare()
  },
  get ready(){return model.ready},
  get live(){return model.live},
  draw({p,index,mode,angle,zoom,layer,running,speed}){
    const guide=mode==='guide'
    document.body.classList.toggle('guide',guide)
    document.getElementById('levels').hidden=!guide
    model.draw({t:timeAt(p),chapter:index,mode,angle,zoom:1/zoom,frame:layer,running,speed})
  }
}
const months=[[0,'Mar 1930'],[33,'Apr'],[day(601),'Jun'],[day(706),'Jul'],[day(806),'Aug'],
  [day(922),'Sep'],[day(1101),'Nov'],[day(113),'Jan 1931'],[opening,'May 1931']]
player({
  scene,sound,archive,about,notes,sources:bibliography,duration:clock.duration,
  perspective:({mode})=>mode==='wide'||mode==='guide'?.38:1,
  views:[{id:'guide',name:'Floor guide'},{id:'wide',name:'Whole building',orbit:true},{id:'work',name:'Working floor',orbit:true}],
  layer:{id:'frame',icon:'frame',name:'Steel frame',requiresOrbit:'wide'},
  marks:months.map(([t,label],i)=>[i===months.length-1?1:clock.pos(t),label]),
  chapters:chapters.map(c=>({
    shots:moments.filter(m=>m.p>=clock.pos(c.t)&&m.p<(chapters[c.i+1]?clock.pos(chapters[c.i+1].t):1)),
    p:clock.pos(c.t),name:c.name,date:dateLabel(c.t,true),image:'empire-state/chapters/'+(c.i+1)+'.webp'})),
  describe(p,i,mode){
    const t=timeAt(p),guide=mode==='guide'
    const shot=mode==='story'&&momentAt(p*clock.duration)
    if(shot)return {
      date:shot.exposure>.5?'Lewis Hine · '+(shot.print.date==='1930'?'The Met':'Preus Museum'):'After Lewis Hine · 3D',
      title:shot.name,caption:shot.caption,
      action:{id:shot.key,icon:'compare',text:'Compare photo',archive:true}
    }
    let action
    if(guide)action={id:'story',icon:'cam',text:'Story view',camera:'story'}
    else if(i===4||i===5)action={id:'guide',icon:'level',text:'Floor guide',camera:'guide'}
    else if([2,3,6,7].includes(i))action={id:i<6?'june':'october',icon:'compare',text:'Compare photo',archive:true}
    return {
      date:dateLabel(t),caption:guide?guideCaption(t):captionAt(t),action,
      title:t>=opening?'Opening day':t>=day(1027)&&t<day(1111)?'The stone eagles':
        Math.floor(t)===day(1216)?'A port in the sky':undefined
    }
  }
})
