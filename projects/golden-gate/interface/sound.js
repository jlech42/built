import {fracture,approach} from '../construction/ceremony.js'
import {makeSound} from '../lift/sound.js'
import {createMixer} from '../../../engine/audio/mixer.js'
// The Golden Gate, heard from the headlands. All sounds are synthesized locally.
(() => {
  let context, master, windlass, works, crowd, enabled = false;
  let progress = 0, moving = false, timer, suspendTimer;
  let nextHorn, nextMetal, horn, rivets, piles;
  const mix = (a, b) => a + Math.random() * (b - a);
  const noise = () => mix(-1, 1);
  const ramp = x => Math.max(0, Math.min(1, x));
  // The same fractional months as the model, including the two opening days.
  const spinning=33, spun=40.68, tower=10.2, deck=41.55, finish=51.58, opening=52.84;
  let detail, lift=null;

  let bus, pan, sample;
  // Slightly asynchronous swells keep each shore independent of the other.
  function swell(output, center, bandwidth, volume, period, position) {
    const g = bus(pan(output, position), volume);
    const lfo = context.createOscillator();
    lfo.frequency.value = 1 / period;
    lfo.connect(bus(g.gain, volume * .42));
    lfo.start();
    const f = context.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = center;
    f.Q.value = bandwidth;
    f.connect(g);
    const s = context.createBufferSource();
    s.buffer = hiss;
    s.loop = true;
    s.connect(f);
    s.start(0, mix(0, hiss.duration));
  }

  function play(sound, output, time, rate, volume) {
    const source = context.createBufferSource();
    source.buffer = sound;
    source.playbackRate.value = rate;
    source.connect(bus(output, volume));
    source.start(time);
  }

  function fogSignal(t) {
    // A soft reed attack, moving harmonics, and a little pitch instability.
    const p = Math.PI * 2 * (128 * t + .7 * Math.exp(-6 * t)
                                  + .035 * Math.sin(6 * t));
    const tone = .7 * Math.sin(p) + .28 * Math.sin(2 * p) +
                  .12 * Math.sin(3 * p + .7) + .052 * Math.sin(4 * p + 3 * t);
    return tone * ramp(t * 5) * Math.pow(ramp((3.25 - t) / 1.18), 2)
                * (.95 + .05 * Math.sin(t * 7));
  }

  function strike(t) {
    const p = Math.PI * 2 * t;
    return ramp(t * 1500) * ramp((.38 - t) * 22) *
      (.14 * noise() * Math.exp(-135 * t) + .58 * Math.sin(342 * p) * Math.exp(-39 * t)
       + .36 * Math.sin(723 * p) * Math.exp(-26 * t)
       + .21 * Math.sin(1312 * p) * Math.exp(-16 * t));
  }

  function schedule() {
    if (!enabled || document.hidden) return;
    const t = context.currentTime + .04;
    if (t >= nextHorn) {
      const side = mix(-.65, .65), pitch = mix(.84, 1.09);
      play(horn, pan(master, side), t, pitch, .115);
      play(horn, pan(master, -side), t + .73, pitch * .998, .029);
      play(horn, master, t + 1.5, pitch, .012);
      nextHorn = t + mix(24, 44);
    }
    if (t >= nextMetal && lift===null && moving && progress < finish) {
      const output = pan(works, mix(-.69, .69));
      const pitch = mix(.85, 1.25);
      if (progress < tower) {
        for (let i = 0; i < 3; i++) play(piles, output, t + i * 1.4, pitch, .14);
      } else if (progress < spinning || progress > deck) {
        const count = Math.floor(mix(8, 21));
        for (let i = 0; i < count; i++)
          play(rivets, output, t + i * .076 + mix(0, .008),
               pitch * mix(.96, 1.04), mix(.04, .085));
      }
      nextMetal = t + mix(4.8, 9.5);
    }
  }

  function level(param, value, time, lag) {
    if (param.lastLevel !== value) {
      param.setTargetAtTime(value, time, lag);
      param.lastLevel = value;
    }
  }

  function setLevels() {
    const t = context.currentTime;
    // Slow the machinery with the film while water and weather stay alive.
    const working = moving && lift===null && progress < finish;
    detail.update(lift,moving&&lift!==null);
    const cable = progress >= spinning && progress <= spun;
    level(works.gain, working && !cable ? ramp(progress*.5) : 0, t, .17);
    level(windlass.gain, working && cable ? 1 : 0, t, .5);
    level(crowd.gain, progress >= opening ? 1 : 0, t, .65);
  }

  let hiss;
  function init() {
    context = new (window.AudioContext || window.webkitAudioContext)();
    ({bus, pan, sample} = createMixer(context));
    master = bus(context.destination, 0);
    detail = makeSound(context);
    windlass = bus(master, 0);
    works = bus(master, 0);
    crowd = bus(master, 0);
    hiss = sample(6.73, noise);
    horn = sample(3.25, fogSignal);
    rivets = sample(.38, strike);
    piles = sample(.88, t => .42 * strike(t) + .55 * Math.sin(2 * Math.PI * 92 * t)
                   * Math.exp(-9 * t) * ramp(t * 300) * ramp((.88 - t) * 10));
    swell(master, 115, 1.6, 1.06, 12.9, -.22);
    swell(master, 265, 1.4, .62, 8.7, .4);
    swell(master, 510, .87, .34, 6.7, -.7);
    swell(master, 1260, .82, .15, 5.6, .69);
    swell(master, 2350, 1.25, .074, 7.4, -.36);
    swell(windlass, 178, 15, .93, 3.2, .15);
    swell(windlass, 682, 18, .43, 3.6, .26);
    swell(crowd, 440, 5, 1.03, 2.25, -.4);
    swell(crowd, 595, 7, .96, 2.89, .28);
    swell(crowd, 1020, 5, .56, 3.42, .11);
    document.addEventListener('visibilitychange', sync);
  }

  function sync() {
    clearInterval(timer);
    clearTimeout(suspendTimer);
    const t = context.currentTime;
    const audible = enabled && !document.hidden;
    master.gain.cancelScheduledValues(t);
    master.gain.setTargetAtTime(audible ? .48 : 0, t, audible ? .55 : .045);
    if (audible) {
      context.resume().catch(() => {});
      setLevels();
      nextHorn = t + mix(1.6, 4);
      nextMetal = t + mix(.7, 1.8);
      timer = setInterval(schedule, 240);
    } else {
      detail.update(0,false);
      suspendTimer = setTimeout(() => context.suspend().catch(() => {}), 330);
    }
  }

  window.soundscape = {
    toggle() {
      if (!window.AudioContext && !window.webkitAudioContext) return false;
      if (!context) init();
      enabled = !enabled;
      sync();
      return enabled;
    },
    update(month,playing,time) {
      if (progress===month && playing===moving && time===lift) return;
      // Play a short pneumatic burst and a decaying ring on forward play.
      // Never replay an impact just because the visitor moved the playhead.
      if(enabled&&playing&&moving&&month-progress<.06&&!document.hidden){
        const t=context.currentTime
        for(let mark of [approach+.152,approach+.226,fracture-.04]){
          if(progress<mark&&month>=mark)for(let j=0;j<5;j++)play(rivets,master,t+j*.075,1.22-.045*j,.14)
        }
        if(progress<fracture&&month>=fracture)for(let j=0;j<9;j++)play(rivets,master,t+j*.072,1.55+.18*j,.13*(1-j/10))
      }
      progress=month;
      lift=time;
      moving = playing;
      if (enabled && !document.hidden) setLevels();
    }
  };
})();
