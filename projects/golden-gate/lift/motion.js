import {createClock} from '../../../engine/timeline/clock.js'
import {ft, halfWidth, span, mix, clamp} from '../research/survey.js'

// Local axes in metres. +X east, +Z south, Y=0 on the receiving course.
// The clock describes one representative pick, not a dated construction log.
export const seat = 134.5, cell = 3.5*ft, length = 45*ft, boom = 90*ft
export const east = -2.5*cell, centre = east-halfWidth, west = east-2*halfWidth
export const north = -span
export const jump = 35*ft
// The precise dimensions of the two mast stations are inferred.
export const perch = s=>[centre+s*1.36,jump+11.48,1.24*s]
export const pivot = [centre+4.6,1.42+jump,0]
export const smooth = v => clamp(v)**2*(3-2*clamp(v))
export const step = (t,start,end) => smooth((t-start)/(end-start))
export const clock = createClock([[0,12],[1,14],[2,10],[3,2],[4,0]])
export const duration = clock.duration, titleTime = 20
export const phases = [
  ['Hoist', 'The derrick lifts the section clear of the last course.'],
  ['Draw in', 'Raising the boom brings the steel in over the open cells.'],
  ['Lower', 'The crew watches the gap narrow between the two sections.'],
  ['On the seat', 'The holes line up. The crew can bolt the joint.']
]
export const phaseAt = t => Math.min(3,Math.floor(clock.at(t/duration)))
export function liftAt(t) {
  const reach = 7.25 * (1-step(t,11.4,26))
  const head = pivot[1]+Math.sqrt(boom**2-(reach-pivot[0])**2)
  const clearance = mix(-9.85,1.86,step(t,0,12))*(1-step(t,26,36))
  // Residual motion of the load damps out before contact. The hoist lines
  // follow the block and the slings stay pinned to the lugs in its local frame.
  const wind = (1-step(t,21,26))
  const drift = wind*(.064*Math.sin(t*1.24)+.036*Math.sin(t*.53))
  const x = reach + drift
  const z = wind*(.12*Math.sin(t*1.08+.7)+.034*Math.sin(t*2.42))
  const yaw = wind*(.024*Math.sin(t*.9)+.009*Math.cos(t*1.82))
  const hook = clearance+length+3.33
  return {reach,head,clearance,x,z,yaw,hook, pitch:Math.acos((reach-pivot[0])/boom)}
}
export const ferryAt=t=>[160-(t-19)*3.3,-seat-2,-735-(t-19)*.47]
export const cameras = ['Director','Staging','Derricks','Rigging','Joint','Below','Mast']
export const directedView=t=>t<5.4 ? 2 : t<10.65 ? 5 : t<14.4 ? 3 : t<19.25 ? 6 : t<30 ? 1 : 4
export function shot(t,mode,aspect) {
  const q=liftAt(t), u=t/duration, narrow=1-step(aspect,.55,1.52)
  // Move under the steel as it clears the course. Every pose depends on t.
  const view = mode || directedView(t)
  let eye,aim,fov
  if(view===2) {
    const curve=step(t,4.7,15.2)
    eye=[centre+40-41*curve-8*step(t,-2,9)-8*step(t,12,24),23-5*curve+2*u,86-12*step(t,-1,9)+9*curve+narrow*38]
    aim=[centre+3.1+narrow*1.2,12.45+2.85*u+narrow*3.1,0]
    fov=42+9.2*narrow
  } else if(view===6) {
    const push=step(t,1,32)
    eye=[centre+mix(-.83+.98*push,-2.42+.69*push,narrow),
      jump+mix(14.48-.45*push,14.85-.41*push,narrow),mix(4.67-1.2*push,3.65-.32*push,narrow)]
    aim=[centre+mix(3.66-.51*push,2.69,narrow),jump+mix(11.37+.12*push,11.77,narrow),
      mix(.42+.27*push,1.32,narrow)]
    fov=mix(52.5+3.2*push,77,narrow)
  } else if(view===5) {
    const rise=step(t,1,15), swing=step(t,8,34)
    eye=[7.3+3.1*rise+2.7*swing,-5.1-.52*rise,17.3-2.16*rise+5.85*narrow]
    aim=[1.4+1.08*(1-swing),5.94+q.clearance*.48+.81*rise,0]
    fov=57+19*narrow
  } else if(view===3) {
    eye=[q.x+7.6+1.3*u,q.hook+4+3*u,10.6-u]
    aim=[q.x-.61,q.hook-1.7,0]
    fov=38+narrow*14
  } else if(view===4) {
    const approach=step(t,27,38)
    eye=[4.85-1.1*approach+1.45*narrow,1.68-.88*approach,3.68-.91*approach+narrow*.96]
    aim=[.85,Math.min(.17+q.clearance*.4+.11*narrow,.89),.85]
    fov=34+21*narrow
  } else {
    const advance=step(t,15,37)
    const pull=1-step(t,12,21)
    eye=[-.56+3.21*advance,2.59+1.06*advance+.16*narrow+narrow*.49,10.55-.97*advance+4.6*narrow+pull*3.5]
    aim=[1.07+.18*q.x-.86*narrow,1.03-.292*advance-narrow*1.18,1.42]
    fov=32.3+1.4*(1-advance)+narrow*25
  }
  return {eye,aim,fov,view}
}
