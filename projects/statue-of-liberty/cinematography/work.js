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
   return [.85+(portrait?.14:.34)*approach,base+6.65+2.4*approach,3.85+(portrait?2.17:2.39)*approach,
     portrait?21-7.6*approach:17-8.5*approach,-1.18+.48*approach,3.8-2.42*approach]
 }
 if(index===2){
   const enter=ease(ramp(u,.04,.19))
   return [.94,base+10.2+2.55*enter,4.9,(portrait?19:17)-7*enter,-.65,3.8-2.77*enter]
 }
 if(index===3)return [.1,base+16.8,4.8,portrait?10.1:7.5,-.48,1.1]
 return portrait?[.1,base+21.4,2,36,.41,3.5]:[.65,base+17.8,2,24,.41,3.5]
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

export const finisherShot=(u,base,portrait)=>[-.15,base+16.8,4.6,portrait?6.8:6.3,-.87+.4*u,.85]
export const shoulderShot=(u,base,portrait)=>[-1.4,base+29-2.1*ramp(u,.7,.85),1,portrait?40:39,.45-.44*u,2]

export function parisShot(s,portrait,onDeck){
 if(onDeck)return [-.85,12.6,7.4,portrait?6.9:6.25,-.61+.28*s.u,.72]
 return [0,23,0,portrait?59:58,-.27+s.u*.35,-10]
}

export function crossingShot(u,portrait,hold){
 if(hold)return [0,2.45,3,portrait?11:9.8,-.18+.45*(u-.52),.5]
 return [-4,12,0,portrait?83:43+u*7,-.95+u*.83,-5+12*u]
}

// Look across the inside of the robe between two contour strips.
export function interiorShot(base,portrait){
 const x=-.78,z=3.61,dx=-2.22,dz=-1.86
 const fov=portrait?51:39
 const extent=2*Math.hypot(dx,dz)*Math.tan(fov*Math.PI/360)/(portrait?1.44:1)
 return [x,base+16.14,z,extent,Math.atan2(dx,dz),.31,fov]
}
