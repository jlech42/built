// Metres. Street grid axes, +X towards Fifth, +Z towards 33rd. Model the
// original building. No broadcast antenna. See project field notes A–D and L.
export const ft = 0.3048
export const deck = 1050*ft, summit = 1250*ft
export const lot = [425*ft,200*ft]
export const step = (deck - 75*ft) / 80
// Orbit cameras follow a fractional leading floor between calendar knots.
export const level = n => n<1 ? (n-1)*5.15 : n<2 ? (n-1)*19*ft : n<=6 ? (19+(n-2)*14)*ft
  : n<=86 ? 75*ft+(n-6)*step : deck+(n-86)*ft*12
// Each floor plate is three contiguous rectangles. Count the distinct
// paired/triple window strips on the 34th St and Fifth Ave elevations.
// The 61st floor measures 185'10 by 133'10. Lower contours scaled from plans.
const tiers = [
  // floor, half-width, depth, central recess width, outer return start, strips
  [1,  212.5,200,  0,  0,       [6,1,7,1,6],  9],
  [6,  156.5,166, 96, 118,      [2,5,5,5,2],  9],
  [21, 118,  166, 96,  0,       [5,5,5],      9],
  [25, 115,  146, 96,  0,       [3,5,3],      7],
  [30, 92+11/12,133+10/12,56,0, [3,3,3],      7],
  [72, 86,   114, 56,  0,       [3,3,3],      6],
  [81, 74,    96, 56,  0,       [3,3,3],      5],
  [85, 70,    88,  0,  0,       [9],          5]
]
export const plates = tiers.map(([start,x,d,r,outer,bays,ends])=>{
  const w=x*ft, h=d*ft/2, inner=ft*r/2
  const shallow = start===72 ? 7 : start>=81 ? 0 : start===25 ? 8 : start===30 ? 19 : 16
  const center = h-ft*shallow
  const edge = (outer || x)*ft
  // [left edge, right edge, half-depth, number of window groups]
  const parts=!r ? [[-w,w,h,bays.reduce((a,b)=>a+b)]] :
    [[-w,-edge,center],[-edge,-inner,h],[-inner,inner,center],
     [inner,edge,h],[edge,w,center]].filter(([l,q])=>q>l)
    .map((v,i)=>[...v,bays[i]])
  return {start,w,h,center,parts,ends}
})
export const plate = n => plates.findLast(t=>t.start<=Math.max(1,n))
export const halfDepth = (p,x) => p.parts.find(([a,b])=>x>=a-.001 && x<=b+.001)?.[2] || 0
export const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
export const mix=(a,b,t)=>a+(b-a)*t
export const progress=(t,a,b)=>clamp((t-a)/(b-a))
export const ease=t=>t*t*(3-2*t)
export const during=(t,a,b)=>ease(progress(t,a,b))
export function rng(seed) {
  return ()=> ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
