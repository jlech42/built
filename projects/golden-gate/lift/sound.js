import {createMixer} from '../../../engine/audio/mixer.js'
import {seeded} from './fabrication.js'
import {step} from './motion.js'

// The illustrative soundscape is local and opt-in. Wind, motor and metal
// cues all follow the lift clock. A scrub does not fire a barrage of impacts.
export function makeSound(ctx=new AudioContext()){
  const {bus,pan,sample}=createMixer(ctx), rand=seeded(193504)
  const main=bus(ctx.destination,0),works=bus(pan(main,-.41),0)
  const wind=sample(5.71,()=>rand()*2-1)
  function rush(out,freq,q,amplitude,side){
    const node=ctx.createBufferSource(),band=ctx.createBiquadFilter()
    band.type='bandpass';band.frequency.value=freq;band.Q.value=q
    node.buffer=wind;node.loop=true
    node.connect(band);band.connect(bus(pan(out,side),amplitude))
    node.start(0,rand()*4)
    return band
  }
  const low=rush(main,148,1.4,.62,-.38),high=rush(main,525,.93,.138,.43)
  rush(main,1410,1.16,.045,.76)
  rush(works,690,8,.24,.2)
  rush(works,107,3,.68,-.13)
  const drone=[53,106.45,216,487.4].map((hz,i)=>{
    const oscillator=ctx.createOscillator()
    oscillator.frequency.value=hz
    oscillator.connect(bus(works,[.027,.019,.007,.003][i]))
    oscillator.start()
    return {oscillator,hz}
  })
  const knock=sample(2.1,t=>{
    let s=(rand()-.5)*Math.exp(-74*t)
    for(let [i,hz] of [84,185,381,699,1236].entries())
      s+=Math.sin(t*hz*2*Math.PI)*Math.exp(-(2.7+i*.75)*t)/(2+i)
    return s*Math.min(1,t*430)
  })
  const cues=[[1.36,.14],[4.3,.049],[7.14,.09],[10.9,.12],[16.1,.071],[18.3,.11],[24.6,.084],[26,.12],[30.2,.065],[35.91,.29],[36.28,.12]]
  let prev=null
  return {
    resume(){return ctx.resume()},
    update(t,on,now=ctx.currentTime){
      const ramp=(param,value)=>param.setTargetAtTime(value,now,.066)
      ramp(main.gain,on?.85:0)
      if(!on){prev=null;return}
      const moving=1-step(t,34.1,36)
      ramp(low.frequency,154+38*Math.sin(t*.86))
      ramp(high.frequency,548+99*Math.sin(t*.58))
      ramp(works.gain,moving*(.76+.23*Math.sin(t*2.5)))
      drone.forEach(({oscillator,hz})=>ramp(oscillator.frequency,hz*(.95+.024*Math.sin(t*1.8)-.42*(1-moving))))
      if(prev!==null&&t-prev<.45)for(let [time,volume] of cues)if(prev<time&&t>=time){
        const node=ctx.createBufferSource()
        node.buffer=knock
        node.playbackRate.value=volume>.2?.74:1+.35*Math.sin(time)
        node.connect(bus(main,volume));node.start(now)
      }
      prev=t
    }
  }
}
