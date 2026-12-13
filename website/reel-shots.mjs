export const frameRate=key=>key==='copper'?60:24
export const frameCount=key=>9*frameRate(key)

// The bridge uses months from January 1933. The other scenes use playback seconds.
export function shot(key,u){
 if(key==='bridge')return {t:44.37+.99*u,mode:'title'}
 if(key==='iron')return {t:90.92+8.99*u,pose:{fx:.719,fy:.49,vertical:38.5-u*2.6}}
 // Stay between the final lift and the veil. Ease the orbit and pullback
 // together, keeping some camera motion through the crossfades.
 const move=.2*u+.8*u*u*(3-2*u)
 return {t:137.8+1.15*u,match:{
   width:2176,lens:34,offset:-.218,
   shot:[-.75,76.8+6.15*move,0,21.5+16.2*move,-.49+.64*move,-2.1-1.6*move]
 }}
}
