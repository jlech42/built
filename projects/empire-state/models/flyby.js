import * as T from '../../../engine/renderer/three.js'
import {day} from '../construction/timeline.js'
import {surface as M} from './kit.js'

// K and S, album p. 79. A passing airship for scale, seen in the distance.
// The flight path and dimensions are visual estimates. The envelope narrows
// from its broad forward end to the tail, along the local X axis.
export function envelope(){
  const profile=[[-29,0],[-26,1],[-20,3.12],[-12,5.08],[-3,6.21],[5,6.69],
    [12,6.63],[17,6.03],[21,5.14],[24,3.96],[26,2.34],[27,.83],[27.1,0]]
  const points=profile.map(([x,r])=>new T.Vector2(r,x))
  return new T.LatheGeometry(points,36).rotateZ(-Math.PI/2)
}
export function flight(t){
  const f=t-day(1216)
  if(f<0||f>=1)return null
  // The course clears the mast by more than a city block, even when
  // the passing silhouette and the open steel overlap on screen.
  const along=(f-.5)*163
  return {x:-76.8+.8*along,y:398+7*f,z:102.4+.6*along,yaw:-Math.atan2(.6,.8)}
}
export function flyby(b,t){
  const pose=flight(t)
  if(!pose)return
  const {x,y,z,yaw}=pose
  const at=(a,h,d)=>[x+.8*a-.6*d,y+h,z+.6*a+.8*d]
  const metal=0xafa998
  b.part('envelope').block(x,y,z,1,1,1,0xd3cfc0,M.metal,0,0,yaw)
  for(const k of [-1,1]){
    b.beam(...at(-14,k*3.6,0),...at(-22.5,k*4.94,0),3.42,.45,metal,M.metal)
    b.beam(...at(-14,0,k*3.6),...at(-22.5,0,k*4.94),.45,3.42,metal,M.metal)
    b.box(...at(-22,k*2.61,0),3.98,5.88,.32,metal,M.metal,0,0,yaw)
    b.box(...at(-22,0,k*2.61),3.98,.32,5.88,metal,M.metal,0,0,yaw)
  }
  b.box(...at(6,-7.3,0),7.8,2.17,2.76,0x605850,M.metal,0,0,yaw)
  b.box(...at(6,-7.14,0),7.86,.76,2.87,0x202530,M.glass,0,0,yaw)
  for(let j=3;j<11;j++)b.box(...at(j,-7.14,0),.17,.89,2.91,metal,M.metal,0,0,yaw)
}
