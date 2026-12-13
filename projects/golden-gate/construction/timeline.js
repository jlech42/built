// A key is [calendar month after Jan 1 1933, screen seconds to the next key].
// Every caption gets a reading interval. There are no holds or skipped dates.
// The forward and inverse maps are shared by playback, the scale and the archive.
import {duration as liftDuration} from '../lift/motion.js'
// In the wide shot, the hoist seats its 45-foot section at ≈27.457.
// Widen this pick on the screen, keeping BOTH maps strictly monotonic.
// These are editorial cut points within April, not documented delivery dates.
export const liftStart=27.31, liftEnd=27.457
export const beats=[
 [.13,7], [2.12,10], [6,5.7], [7.42,7], [9.96,4.6],
 [10.2,6.4], [11.39,6.5], [14.22,5.25], [15.05,5.5], [16.22,6.8],
 [17.87,5.45], [18.11,10], [21.74,5.25], [22.84,5.4], [24.22,7],
 [26.2,6.3], [liftStart,liftDuration], [liftEnd,5.8], [29.74,5.72], [31.04,7], [32.84,5.08], [33,9.36],
 [36,9.52], [38.58,5.14], [39.42,6.04], [40.68,5.75], [41.55,5],
 [42.37,5.12], [43,5.46], [43.97,5.25], [44.7,5.38], [45.65,4.65],
 [46,11.84], [46.57,5.74], [47.42,5.45], [48.58,5.68], [49.52,6.74],
 [50.48,8.13], [51.58,4.65], [51.84,11.56], [52.84,6.01], [52.87,10.3], [52.91,0]
]
import {createClock} from '../../../engine/timeline/clock.js'
// Give a viewer time to see the break in the trestle, a wheel passing
// the crew, and a press closing on a cable. Reallocate time within the
// caption instead of pausing the calendar or changing a lift's geometry.
const detailBeats=new Map([
 [7.42,[[7.82,4.1]]],
 [36,[[36.44,1.53],[36.86,6.32]]],
 [40.68,[[41.264,1.84],[41.298,3.18]]],
 [46,[[46.34,1.58],[46.458,3.29],[46.534,3.42]]],
 [50.48,[[50.516,4.16]]],
 [51.84,[[52.07,3.99],[52.68,5.47]]]
])
const shotBeats=beats.flatMap(([t,seconds])=>{
 const cues=[]
 for(const [next,hold] of detailBeats.get(t)||[]){
   cues.push([t,hold])
   t=next;seconds-=hold
 }
 return [...cues,[t,seconds]]
})
const clock=createClock(shotBeats)
export const {duration,onScreen,pos}=clock
export const month=p=>Number(clock.at(p).toFixed(8))
export const liftTime=t=>t<liftStart||t>=liftEnd?null:onScreen(t)-onScreen(liftStart)
// Preserve the exact side of a cut when a date is represented by the
// integer value on the range control, including the two consecutive May days.
const ticks=new Map([...shotBeats.map(([t])=>t),12,24,36,48].map(t=>[Math.round(pos(t)*100000),pos(t)]))
export const fromTick=value=>ticks.get(value)??value/100000
export const years=[0,pos(12),pos(24),pos(36),pos(48),1]
