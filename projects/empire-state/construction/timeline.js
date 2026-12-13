import {createClock} from '../../../engine/timeline/clock.js'
import {clamp,mix} from '../research/survey.js'

// Dates are calendar days since the official start. They remain the single
// source of truth for all geometry, annotations, sound and photo comparisons.
const origin=Date.UTC(1930,2,17), ms=86400000
export const day = code=> (Date.UTC(code<317?1931:1930,Math.floor(code/100)-1,code%100)-origin)/ms
export const opening = (Date.UTC(1931,4,1)-origin)/ms
// Stay on May 1 through dusk so the lights come on after the date changes.
export const end = opening + 21/24
const full=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
const short=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
export const dateLabel=(t,compact=false)=>(compact?short:full).format(origin+Math.floor(t+1e-7)*ms)

// Fit piecewise schedules to the contractor's log. Floor values describe
// the leading crew, not the completion date of every bay on that floor.
function schedule(knots){
  const points=knots.map(([code,v])=>[day(code),v])
  return t=>{
    const i=points.findLastIndex(([d])=>t>=d)
    if (i<0) return points[0][0]===0?points[0][1]:0
    if (i===points.length-1) return points[i][1]
    const [a,u]=points[i],[b,v]=points[i+1]
    return mix(u,v,(t-a)/(b-a))
  }
}
const frame=schedule([[317,-3],[401,-2],[407,-1],[410,0],[416,1],[421,2],[426,4],[521,12],
  [604,16],[609,20],[614,22],[618,23],[621,25],[625,28],[708,32],[724,43],[726,43],[806,52],[827,66],[903,72],[918,84],[919,86]])
// Floor arches had their own pace. S 98–99, 104, 113–114, 154 and 254
// distinguish the casting of a slab from decking or stripping its forms.
const concrete=schedule([[317,-3],[407,-2],[412,-1],[414,0],[428,1],[508,2],[512,2.85],[522,6],
  [604,11],[618,17],[625,21],[708,29],[726,38],[806,46],[827,60],[903,65],[917,78],[926,86]])
const trim=schedule([[604,5],[606,6],[611,8],[618,9],[625,16],[708,24],[726,35],[806,44],[827,55],[903,60],[919,71],[1016,84],[1029,86]])
const stone=schedule([[606,6],[614,6.72],[618,8],[621,9],[625,12],[708,20],[726,29],[806,37],[827,49],[903,51],[919,65],[1016,81],[1030,85],[1108,86]])
const base=schedule([[715,0],[722,1.9],[726,2.4],[827,4.6],[1011,5],[1106,6]])
const mast=schedule([[1016,0],[1026,.12],[1110,(130+5/12)/200],[1119,1]])
const panels=schedule([[1119,0],[1210,.17],[105,.57],[220,.96],[305,1]])
// Stagger the footings from the Fifth Avenue end, with the first grillage
// on April 1. The precise order of neighboring pits is estimated.
export function foundationAt(x,z){
  const order=clamp((64-x)/128*.58+(z+30.1)/60.2*.36)
  return {x,z,pour:2+order*15,bed:day(401)+order*5,col:Math.min(day(416)-.02,day(404)+order*7+Math.max(0,-x-15)*.13)}
}
// Shared by the grillage lift and its sound cues.
export const bearing=foundationAt(27.9,-8.6)
export function state(t){
  t=clamp(t,0,end)
  const steel=frame(t)
  return {t,steel,concrete:concrete(t),trim:trim(t),stone:stone(t),
    windows:stone(t-7),base:base(t),mast:mast(t),panels:panels(t)}
}

// Screen time expands brief events, especially the two-level column lift.
// There are no skipped dates or unseekable cut scenes.
export const cues=[
 [317,8],[326,7],[401,8],[407,8],[416,7],[426,7],[521,8],[609,9],[618,8],[625,7],
 [708,8],[724,5],[726,10],[727,6],[806,9],[827,8],[917,6],[919,4],[920,5],[1016,9],[1027,5.6],[1028,1.4],
 [1111,7],[1119,8],[1210,2.5],[1216,6.5],[1217,1.5],[113,5.5],[305,7]
]
export const clock=createClock([...cues.map(([code,len])=>[day(code),len]),[opening-4,2.5],[opening,3.5],[end,0]])
export const timeAt=p=>Math.round(clock.at(clamp(p))*1e8)/1e8

// Short runs of portable rail with a loaded stone car, based on S 130, 159,
// 146 and 327. The run and its cadence are illustrative.
export function cartX(time){
  if(time>=50&&time<=59.25)return -12+(time-50)*1.54
  if(time<=59.75&&time>59.25){
    const u=(time-59.25)*2
    return 2.245+.77*(u+u*u-u*u*u)
  }
  if(time>=59.75&&time<=64)return 3.015
  return time<50?-12+7*(1-Math.cos((time-50)*.26)):3.015-7*(1-Math.cos((time-64)*.29))
}
