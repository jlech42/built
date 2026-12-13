import {liftStart,liftEnd,onScreen} from '../construction/timeline.js'
import {gathering,clear} from '../construction/ceremony.js'

// Entry points into the main playhead. They are shots, not separate players.
export const moments=[
 ['trestle',7.42,7.82,'The broken trestle'],
 ['fender',21.74,22.84,'Draining the fender'],
 ['lift',liftStart,liftEnd,'The lift'],
 ['catwalk',32.84,33,'On the catwalk'],
 ['cables',36.44,36.86,'At the spinning wheel'],
 ['press',41.264,41.298,'Compressing the cable'],
 ['connection',46.34,46.57,'The final floor beam'],
 ['paving',50.48,50.516,'Paving the road'],
 ['rivet',gathering,clear,'The last rivet'],
 ['opening',52.84,52.87,'Pedestrian Day'],
 ['traffic',52.87,52.889,'The first cars']
].map(([key,start,end,name])=>({key,start,end,name}))
export const momentAt=t=>moments.find(m=>t>=m.start&&t<m.end)
export function stamp(t){
 const s=Math.round(onScreen(t))
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
