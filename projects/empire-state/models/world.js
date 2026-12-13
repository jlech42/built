import {portraits,portraitShapes} from './portraits.js'
import {highsteel,highsteelShapes} from './highsteel.js'
import {renderer} from './renderer.js'
import {Batch} from './kit.js'
import {tower} from '../construction/frame.js'
import {midtown} from './midtown.js'
import {envelope,flyby} from './flyby.js'
import {crew,rail,workwear} from './crew.js'
import {excavation,groundwork,traffic,entrance} from '../construction/site.js'
import {plant} from '../construction/rigging.js'
import {crown} from '../construction/crown.js'
import {state,clock,day} from '../construction/timeline.js'
import {garage} from '../../../library/vehicles/cars.js'
import {wardrobe} from '../../../library/workers/people.js'

export function action(b,s,frame=false){
  if(s.t<day(303)||frame)groundwork(b,s,frame)
  plant(b,s,frame)
  if(!frame){crew(b,s);rail(b,s)}
  crown(b,s,frame)
  flyby(b,s.t)
  if(!frame&&s.t>=day(1002))entrance(b,s.t)
  traffic(b,s,clock.onScreen(s.t))
}
export function world(canvas,gl){
  const screen=renderer(canvas,gl,{...garage(),...wardrobe(),...workwear(),...portraitShapes(),...highsteelShapes(),envelope:envelope()})
  const {city,far,street,puffs}=midtown()
  screen.chimneys(puffs)
  screen.add(city,{order:6})()
  screen.add(street,{order:7})()
  screen.add(far,{order:8,cast:false})()
  screen.add(excavation(),{order:4})()
  const layers=tower().map(({b,key,count,cutaway})=>({draw:screen.add(b,{order:cutaway?0:1}),key,count,cutaway}))
  const moving=new Batch(), show=screen.add(moving,{moving:true,order:2})
  let lastTime,previous,lastStudy
  function draw(t,pose,{frame=false,survey=false}={}){
    portraits.prepare(clock.onScreen(t),pose.moment,()=>{lastStudy=null;draw(t,pose,{frame,survey})})
    const change=t!==lastTime||previous!==frame||lastStudy!==pose.moment
    const s=state(t)
    if(change){
      for(const layer of layers)layer.draw(layer.cutaway&&frame?0:layer.count(s))
      moving.reset()
      action(moving,s,frame)
      if(pose.moment){
        const insert=['icarus','rest'].includes(pose.moment)?portraits:highsteel
        insert(moving,pose.moment,pose.u)
      }
      lastStudy=pose.moment
      show()
      lastTime=t;previous=frame
    }
    screen.render(s,pose,survey,change)
  }
  return {...screen,draw}
}
