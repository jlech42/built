// A key is [calendar month after Jan 1 1933, screen seconds to the next key].
// Every caption gets a reading interval. There are no holds or skipped dates.
// The forward and inverse maps are shared by playback, the scale and the archive.
export const beats=[
 [.13,7], [2.12,10], [6,5.7], [7.42,7], [9.96,4.6],
 [10.2,6.4], [11.39,6.5], [14.22,5.25], [15.05,5.5], [16.22,6.8],
 [17.87,5.45], [18.11,10], [21.74,5.25], [22.84,5.4], [24.22,7],
 [26.2,11.3], [29.74,5.72], [31.04,7], [32.84,5.08], [33,9.36],
 [36,9.52], [38.58,5.14], [39.42,6.04], [40.68,5.75], [41.55,5],
 [42.37,5.12], [43,5.46], [43.97,5.25], [44.7,5.38], [45.65,6.29],
 [46.34,4.6], [46.57,5.74], [47.42,5.45], [48.58,5.68], [49.52,6.74],
 [50.48,5.33], [51.58,4.65], [51.84,6.06], [52.84,6.01], [52.87,6.63], [52.91,0]
]
export const duration=beats.reduce((n,b)=>n+b[1],0)
const seconds=[0],dates=beats.map(b=>b[0])
for(let i=1;i<beats.length;i++)seconds.push(seconds[i-1]+beats[i-1][1])
function map(x,a,b){
 if(x<=a[0])return b[0]
 let lo=0,hi=a.length-1
 if(x>=a[hi])return b[hi]
 while(hi>lo+1){
   const i=(hi+lo)>>1
   if(x<a[i])hi=i
   else lo=i
 }
 return b[lo]+(b[hi]-b[lo])*(x-a[lo])/(a[hi]-a[lo])
}
export const onScreen=t=>map(t,dates,seconds)
export const pos=t=>onScreen(t)/duration
export const month=p=>Number(map(p*duration,seconds,dates).toFixed(8))
export const years=[0,pos(12),pos(24),pos(36),pos(48),1]
