const shape=u=>u*(1-u)*(2*u-1)*.66+u
export const dolly=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*shape(u))

// Compose a shot with the subject at (sx, sy) in normalized screen space.
// Keep the aim fixed as a lens is reframed for a different device.
export function lookFrom([ex,ey,ez],[x,y,z],fov,sx=.5,sy=.5){
 return [x,y,Math.hypot(ex-x,ez-z),Math.atan2(ez-z,ex-x),ey,sx,sy,z,fov]
}
