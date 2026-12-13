import {clock} from '../construction/timeline.js'
import {during,mix} from '../research/survey.js'
import {prints} from '../research/archive.js'

// Placement in the edit is thematic. Hine's plates don't establish a day.
// Keep the same playhead for the actor, lens, sound and exposure in reverse.
export const moments=[
  ['derrick',85,90,'Who raised the derricks that raised the steel?'],
  ['iron',100,106,'Two men line up a splice beneath the derrick hook.'],
  ['icarus',121,129,'A coil of cable hangs below his boots. Beyond it, the East River.'],
  ['rest',133,138,'Look at his seat on the flange and the hand resting above his knee.']
].map(([key,start,stop,caption])=>{
  const print=prints.find(item=>item.id===key)
  return {key,start,stop,caption,print,name:print.name,ratio:print.width/print.height,
    p:start/clock.duration,end:stop/clock.duration,still:mix(start,stop,.65)}
})

export function momentAt(seconds){
  const shot=moments.find(m=>seconds>=m.start-1e-7&&seconds<m.stop-1e-7)
  if(!shot)return null
  const f=(seconds-shot.start)/(shot.stop-shot.start)
  // Ease to a still before the negative develops. Resume motion after it clears.
  const u=.65*(1-Math.max(0,1-f/.5)**1.4)+.35*during(f,.835,1)
  const iris=during(f,.20,shot.key==='derrick'?.4:.49)*(1-during(f,.835,1))
  const exposure=during(f,.50,.595)*(1-during(f,.74,.835))
  return {...shot,u,iris,exposure}
}

// The plate and the perspective frustum share this rectangle. It is expressed
// in fractions of the stage. A phone puts the picture above the caption.
export function gate(m,aspect){
  const stacked=aspect<=1.1
  const h=stacked?Math.min(.425,aspect*.92/m.ratio):Math.min(.657-.061*during(aspect,1.76,2.1),aspect*.53/m.ratio)
  const height=mix(stacked?Math.min(.60,aspect*1.24):1.01,h,m.iris)
  const x=stacked?.5:mix(.637,.682,m.iris)
  const y=stacked?.322:.447
  return {x,y,height,width:height*m.ratio/aspect}
}
