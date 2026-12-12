// Each beat pairs a historical time with its duration on screen.
export function createClock(beats) {
  if (beats.length < 2 || beats.some(([time, seconds], i) =>
    !Number.isFinite(time) || !Number.isFinite(seconds) ||
    (i > 0 && time <= beats[i-1][0]) ||
    (i === beats.length-1 ? seconds !== 0 : seconds <= 0)
  )) throw new RangeError('Expected increasing dates, positive durations and a terminal zero')
  const duration=beats.reduce((n,b)=>n+b[1],0)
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
  const onScreen=t=>map(t,dates,seconds)
  const pos=t=>onScreen(t)/duration
  const at=p=>map(p*duration,seconds,dates)
  return { duration, onScreen, pos, at }
}
