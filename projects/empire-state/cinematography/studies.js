import {portraitCamera} from '../models/portraits.js'
import {steelCamera} from '../models/highsteel.js'
import {gate} from './moments.js'

// Compose in the original negative first. For playback, include additional
// space outside the print for the camera move and for the player's lettering.
export function studyCamera(m,aspect,fullPrint=false){
  const camera=['rest','icarus'].includes(m.key)?portraitCamera:steelCamera
  const pose={...camera(m.key,m.u,m.ratio),moment:m.key,u:m.u}
  if(fullPrint)return pose
  const {x,y,height,width}=gate(m,aspect)
  // Extreme portrait framing needs a wider frustum. Use zoom so the physical
  // lens stays unchanged even when the subject is off the optical axis.
  return {...pose,zoom:height,
    fx:x+((pose.fx??.5)-.5)*width,fy:y+((pose.fy??.5)-.5)*height}
}
