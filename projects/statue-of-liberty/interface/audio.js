import {createMixer} from '../../../engine/audio/mixer.js'

// A soft wind bed, with short resonances from the metalworking scenes.
export function soundscape(){
 const ctx=new AudioContext(),{bus,sample}=createMixer(ctx)
 const master=bus(ctx.destination,0)
 const wind=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 wind.buffer=sample(7.2,()=>Math.random()*2-1)
 wind.loop=true
 filter.type='lowpass'
 wind.connect(filter).connect(master)
 wind.start()
 const ring=sample(.65,t=>.15*Math.exp(-10*t)*(
   Math.sin(3940*t)+.5*Math.sin(6712*t)+.25*Math.sin(11431*t)+Math.exp(-98*t)*(Math.random()*2-1)))
 let beat=-1,previous=''
 return (active,i,time)=>{
   const key=active+'-'+i
   if(previous!==key){
     previous=key
     master.gain.setTargetAtTime(active?.18:0,ctx.currentTime,.05)
     filter.frequency.setTargetAtTime(i===7?620:i>7?420:235,ctx.currentTime,.36)
   }
   const tick=Math.floor(time*1.82)
   if(active&&beat!==tick&&[3,4,6,9,10,11,12,13,14,15,16].includes(i)&&tick%7<3){
     const hit=ctx.createBufferSource()
     hit.buffer=ring;hit.playbackRate.value=.77+.06*(tick%5)
     hit.connect(master);hit.start()
   }
   beat=tick
 }
}
