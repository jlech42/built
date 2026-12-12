export const clamp=x=>Math.max(0,Math.min(1,x))
export const mix=(a,b,x)=>a+(b-a)*x
export const progress=(t,a,b)=>clamp((t-a)/(b-a))
export const ease=x=>x*x*(3-2*x)
export const ft=.3048, span=4200*ft, side=1125.4*ft, halfWidth=45*ft, top=746*ft
export const ends=[-span-side,side],piers=[-span,0],sides=[-1,1]
// Elevations at center, tower and pylons from the chief engineer's 1937 survey.
export function road(x){
 const r=Math.abs(x+span*.5)
 return ft*(r<=span*.5?268.70-20.64*(r/(span*.5))**2:248.06-29.99*(r-span*.5)/side)
}
export function cable(x){
 const r=Math.abs(x+span*.5),u=r-span*.5,a=u/side
 return u<=0?ft*(276+470*(r/(span*.5))**2):mix(top,road(side)+1.76,a)-34.4*a*(1-a)
}
export const colors={
 red:0xd54927,primer:0xb44328,iron:0x91331f,dark:0x642c21,lip:0xf16534,brick:0x954b37,
 steel:0x716960,coal:0x3b3530,tar:0x231f1d,cable:0xafa691,rope:0x564e45,
 stone:0xb4a48c,concrete:0xcbbba4,shade:0x928370,cap:0xe0ceb1,
 wood:0x9c7651,timber:0x70543c,planks:0xb38c62,moss:0x4a493d,
 cream:0xffe4bb,glass:0x233d46,black:0x191d1b,flag:0xf1c471
}
