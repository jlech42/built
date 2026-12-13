import {beats} from '../projects/golden-gate/construction/timeline.js'
import {ease,mix} from '../projects/golden-gate/research/survey.js'

export const fps=30
export const first=beats[0][0],last=beats.at(-1)[0]
const forward=1.5*fps,finished=forward+18*fps,rewind=finished+2.5*fps,end=rewind+5*fps
export const frameCount=end+fps

export function clipTime(i){
 // The holds supply both endpoints of each eased move.
 if(i<forward)return {month:first,phase:'start'}
 if(i<finished)return {month:mix(first,last,ease((i-forward+1)/(finished-forward+1))),phase:'forward'}
 if(i<rewind)return {month:last,phase:'finished'}
 if(i<end)return {month:mix(last,first,ease((i-rewind+1)/(end-rewind+1))),phase:'rewind'}
 return {month:first,phase:'end'}
}

// Eye and aim are the camera and its target in metres from the south pier
// (+X south, +Y up, +Z Pacific). FOV is vertical in degrees, offsets in frame units.
export const shots={
 // Look along the deck, shifting the south tower to 59% across, below the date.
 vertical:{eye:[510,175,181],aim:[0,110,0],fov:54,tilt:0,offX:-.09,offY:-.033},
 // Step offshore until the anchorages sit about 9% in from either edge.
 wide:{eye:[480,400,1370],aim:[-360,90,0],fov:36,tilt:0}
}
