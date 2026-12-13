import {jointStart,jointEnd} from '../construction/studies.js'
import {picks,ramp,usingDerrick} from '../construction/sequence.js'

// Selected working bays in replica coordinates [centre x, bottom, width, height,
// rear limit]. These are inferred seams, not a tracing of the historic sheets.
export const bays=[
 [-.85,2,2.5,2.6,2.65],[-.3,7.1,2.65,2.7,3],
 [.8,11,2.6,2.4,3],[-.6,15,2.7,2.4,3.15],[.5,19,2.5,2.3,2.9],
 [.1,22,2.2,2,2],[-4.9,26,1.7,2.2,1.2],[-5.14,31,1.26,2.4,1.25],
 [-5.57,34.8,1.02,1.65,2.9],[-6.02,37.86,1.52,2.06,4.88]
]
const smooth=x=>x*x*(3-2*x)

// In the two summer chapters, jump between illustrative states at a
// camera cut. Hold every other sheet still until the rig has cleared.
// Each whole row comprises sectors with rank offsets below one.
export function robeCourse(index){
 // The tablet rises beyond the working bay. Use the staggered panel
 // boundaries around the next opening instead of slicing through it.
 if(index===4)return .513
 const [,y,,h]=bays[index]
 return (Math.ceil((y+h)/1.65)-.001)/28
}
export function liftState(s){
 // A block on the Paris staging serves the same openings on the first fit.
 const paris=s.paris&&s.i<=4&&s.skin>.035&&s.skin<.975
 if(!usingDerrick(s)&&!paris)return {index:-1,offset:[0,0,0],release:1}
 // Round only the summer cuts to their chapter boundary. The final
 // torch chapter ends its lifts early, before a third pick can start.
 const summer=s.ny&&s.i<=14
 const count=picks(s.i)
 const step=paris?(s.skin-.035)*bays.length/.94:Math.min(count-1e-8,s.u*count+(summer?1e-9:0))
 const pick=Math.floor(step)
 const index=paris?pick:[0,2,5,8][s.i-13]+pick
 let phase=step-pick
 const hand=index===9
 if(summer&&index===3){
   // Only the last metre of this lift is shown. Pause at the same
   // standoff on both sides of the section, including in Orbit.
   const seconds=116+phase*3
   phase=.52*ramp(seconds,116,jointStart-.075)+.48*ramp(seconds,jointEnd+.075,119)
 }
 const rise=1-smooth(ramp(phase,0,summer?.5:.62))
 // Leave room for the worker to guide the lower edge before swinging in.
 const [swing,seat,free]=!summer?[.46,.89,.89]:
   index===0?[.5,.83,.91]:index===1?[.7,.895,.95]:
   index===4?[.53,.84,.92]:[.39,.77,.89]
 const out=1-smooth(ramp(phase,swing,seat))
 const release=smooth(ramp(phase,free,1))
 const fastened=summer?ramp(phase,seat,free):1
 const travel=hand?2.6:summer&&index===3?1:Math.min(paris?2.2:7,bays[index][1]-(summer&&index===0?.65:.13))
 // Bring the second sheet in toward the wall as it rises past the
 // stage, then hold short of the opening for the final approach.
 const reach=summer&&index===1?3.5-1.25*smooth(ramp(phase,.2,.48)):
   hand?1.9:paris?1.47:summer&&index===3?1.6:3.5
 return {index,phase,release,fastened,offset:[
   Math.sin(phase*7)*.17*out,
   -travel*rise,
   reach*out
 ]}
}

// Clip just the triangles that cross the four edges. Interpolate the original
// normal and occlusion as well as position, so a seated patch has no cracks.
export function splitBay(triangle,[x,y,w,h,z]){
 const outside=[]
 let inner=triangle
 for(const [axis,bound,sign] of [[0,x-w/2,1],[0,x+w/2,-1],[1,y,1],[1,y+h,-1],[2,z,1]]){
   const keep=[],off=[]
   let a=inner.at(-1)
   for(const b of inner){
     const da=sign*(a[axis]-bound),db=sign*(b[axis]-bound)
     if(da*db<0){
       const p=a.map((v,k)=>v+(b[k]-v)*da/(da-db))
       keep.push(p);off.push(p)
     }
     if(db>=0)keep.push(b)
     if(db<=0)off.push(b)
     a=b
   }
   if(off.length>=3)outside.push(off)
   inner=keep
   if(inner.length<3)return {outside:[triangle],inner:[]}
 }
 return {outside,inner}
}
