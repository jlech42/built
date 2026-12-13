import {ramp} from '../construction/sequence.js'

const ease=x=>x*x*(3-2*x)

export function benchShot(u,portrait){
 const close=ramp(u,.34,.56)
 if(portrait)return [-.025,1.19,-.06,2.03-.17*close,-.31+.17*u,.61+.19*close]
 return [.04+.03*close,1.25-.045*close,-.12+.09*close,1.7-.14*close,-.66+.32*u,.49+.19*close]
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
   return [.85-.37*approach,base+6.65+2.4*approach,3.85+1.35*approach,
     portrait?21-10*approach:17-8.5*approach,-1.18+.48*approach,3.8-2.42*approach]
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

// The card samples this move just before the cut to the whole yard.
export function placeParts(waiting){
 waiting[0].rotation.z=.025
 waiting[0].position.set(-.55,-27.54,11.4)
 waiting[1].position.set(.65,-28.5,14.5)
 waiting[1].rotation.y=-.5
}
export const yardShot=(u,portrait)=>[1.7-5.1*u,3.7+8*u,13,portrait?15+u*26:12+u*24,.16-.24*u,-2.1]

export function pylonShot(u,base,portrait){
 if(u<.83)return [2,base+1.99,2.55,portrait?4.2:3.65,.46-.65*(u-.63),-.23]
 return [0,base+13,0,portrait?42:41,.21+.32*(u-.83),5]
}

export const shoulderShot=(u,base,portrait)=>[-1.4,base+29,1,portrait?36:37,.45-.44*u,2]
