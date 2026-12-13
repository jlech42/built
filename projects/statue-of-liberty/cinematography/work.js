import {ramp} from '../construction/sequence.js'

const ease=x=>x*x*(3-2*x)

export function benchShot(u,portrait){
 const close=ramp(u,.34,.56)
 if(portrait)return [-.05,1.22,-.17,1.81-.32*close,-.23+.17*u,.65+.37*close]
 return [.04+.08*close,1.25-.12*close,-.12+.09*close,1.54-.63*close,-.66+.32*u,.49+.31*close]
}

// Look across the open edge with the hook clear of the pylon. Settle
// before contact so that the fixed edge stays still under the sling.
export function liftShot(index,u,base,portrait){
 if(index===0){
   if(u<.19)return [.12,base+3.7,5.4,portrait?11:12.4,.46,1.35]
   return [.03,base+3.85,5.38,portrait?10:8.15,-.715,1.04]
 }
 if(index===1){
   const approach=ease(ramp(u,.6,.85))
   return [.48*approach,base+6.65+2.4*approach,3+2.2*approach,
     portrait?21-10*approach:17-8.5*approach,-.64+.3*Math.min(u,.6)-.24*approach,3.8-2.42*approach]
 }
 if(index===2)return [0,base+11,2,23,-.54+u*.65,6]
 if(index===3)return [.1,base+16.8,4.8,portrait?10.1:7.5,-.48,1.1]
 return [.65,base+17.8,2,portrait?26:24,.41,3.5]
}

// Look back across the flotilla after the veil has cleared the face.
export const harborYaw=-.26
export function harborShot(u,portrait){
 const move=ramp(u,.36,1)
 return [0,36,0,(portrait?133:147)+9*move,harborYaw-.027*move,-34+2*move]
}
