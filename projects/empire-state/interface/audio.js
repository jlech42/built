import {createMixer} from '../../../engine/audio/mixer.js'
import {clamp,mix,rng,during} from '../research/survey.js'
import {day,clock} from '../construction/timeline.js'
import {bearing} from '../construction/rigging.js'

// No external recordings. Filtered noise, steel resonances, a little motor
// rumble and two-note traffic horns share a master fade. Pausing, scrubbing
// or opening an exhibit silences the site without accumulating events.
function soundscape(ac){
  const {bus,sample,pan}=createMixer(ac)
  const master=bus(ac.destination,0)
  const wind=bus(master,.1),street=bus(master,.1),factory=bus(master,.19)
  const random=rng(341)
  const hiss=sample(6,()=>random()*2-1)
  function loop(destination,frequency,q,type='lowpass'){
    const node=ac.createBufferSource()
    node.buffer=hiss
    const f=ac.createBiquadFilter()
    f.frequency.value=frequency;f.Q.value=q;f.type=type
    node.loop=true
    node.connect(f);f.connect(destination)
    node.start(0,random()*5)
    return f
  }
  const gust=loop(wind,490,.42)
  loop(wind,1240,.85,'bandpass')
  loop(street,270,.89)
  loop(street,94,4,'bandpass')
  const motor=bus(master,0)
  const engine=ac.createOscillator(),drive=ac.createOscillator()
  engine.type='triangle'
  drive.type='sine'
  engine.connect(motor);drive.connect(bus(motor,.22))
  engine.start();drive.start()
  function note(output,type,hz,time,vol,len,x,tail){
    const wave=ac.createOscillator(),g=bus(pan(output,x),0)
    wave.type=type
    wave.frequency.setValueAtTime(hz,time)
    wave.frequency.exponentialRampToValueAtTime(tail||hz,time+len)
    g.gain.setValueAtTime(0,time)
    g.gain.linearRampToValueAtTime(vol,time+Math.min(.015,len*.16))
    g.gain.exponentialRampToValueAtTime(.00005,time+len)
    wave.connect(g);wave.start(time);wave.stop(time+len+.04)
  }
  // These contacts use the same clock as the load. Only crossing a cue
  // during playback makes a sound, so seeking back leaves no delayed hits.
  const contacts=[bearing.bed,bearing.col,day(726)+.84,day(1027)+.92].map(clock.onScreen)
  let lastStrike=-1,lastHorn=-1,lastRail=-1,cursor
  return (t,seconds,on)=>{
    const now=ac.currentTime
    master.gain.setTargetAtTime(on?.58*(1-during(seconds,clock.duration-1.6,clock.duration)):0,now,on?.21:.025)
    if(!on){cursor=undefined;return}
    const height=clamp((t-day(426))/144)
    wind.gain.setTargetAtTime(.053+.094*height,now,.27)
    street.gain.setTargetAtTime(mix(.48,.12,height)+.34*during(t,day(219),day(305)),now,.34)
    gust.frequency.setTargetAtTime(475+121*Math.cos(seconds*.58),now,.32)
    const driveBy=during(t,day(1216)-.8,day(1216)+.44)-during(t,day(1216)+.58,day(1217)+.2)
    const hoist=during(seconds,86,89)-during(seconds,96,98.4)+during(seconds,106,107)-during(seconds,113,115)
    const pitch=77+11*hoist+1.1*Math.cos(18.4*seconds)+driveBy*(12-24*during(t,day(1216),day(1217)))
    motor.gain.setTargetAtTime(.029*hoist+.048*driveBy,now,.16)
    engine.frequency.setTargetAtTime(pitch,now,.075)
    drive.frequency.setTargetAtTime(pitch*3.03,now,.075)
    if(cursor!==undefined&&contacts.some(cue=>cursor<cue&&seconds>=cue)){
      note(factory,'triangle',126,now,1.26,.64,.28,65)
      note(factory,'sine',496,now,.46,1.12,.29,492)
      note(factory,'sine',978,now,.26,.61,.34,971)
    }
    cursor=seconds
    const stroke=Math.floor(seconds*1.52)
    if(stroke!==lastStrike&&stroke%7<=3&&t<day(1210)&&(seconds<89||seconds>98.9)){
      lastStrike=stroke
      const x=.62*Math.sin(stroke*.6),near=seconds>97&&seconds<100
      const amp=near?1.4:.51+random()*.45
      for(const [hz,strength,len] of [[194,.59,.54],[622,.17,.7],[1252,.054,.91],[2020,.032,1.16]]){
        note(factory,'sine',hz,now,strength*amp,len,x,hz*.99)
      }
      if(stroke%4===1)for(let j=0;j<5;j++)note(factory,'triangle',404,now+j*.07,.52,.07,x,231)
    }
    if(t>=day(609)&&t<day(618)&&Math.floor(seconds*3.2)!==lastRail){
      lastRail=Math.floor(seconds*3.2)
      note(factory,'triangle',184,now,.6,.19,.12,99)
      note(factory,'sine',492,now+.08,.21,.13,.17,420)
    }
    const horn=Math.floor((seconds+4)/9.63)
    if(horn!==lastHorn){
      lastHorn=horn
      if(seconds>2&&driveBy<.1)for(const h of [316,404])note(street,'triangle',h,now,.048,.72,Math.cos(horn),h*.972)
    }
  }
}
export function ambience(){
  let ctx,play,muted=true
  return {
    async toggle(){
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        play=soundscape(ctx)
      }
      await ctx.resume()
      muted=!muted
      return !muted
    },
    update(t,seconds,playing){if(play)play(t,seconds,playing&&!muted)}
  }
}
