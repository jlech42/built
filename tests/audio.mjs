import assert from 'node:assert/strict'
import {readdirSync, statSync} from 'node:fs'
import {createTrack, score} from '../engine/audio/soundtrack.js'
import {bridge} from '../projects/golden-gate/interface/sound.js'
import {duration, liftStart, month, onScreen} from '../projects/golden-gate/construction/timeline.js'
import {arm} from '../projects/golden-gate/construction/span.js'
import {span} from '../projects/golden-gate/research/survey.js'
import {fracture} from '../projects/golden-gate/construction/ceremony.js'
import {study} from '../projects/golden-gate/lift/sound.js'
import {liftAt, duration as liftDuration} from '../projects/golden-gate/lift/motion.js'
import {liberty} from '../projects/statue-of-liberty/interface/audio.js'
import {clock as statueClock, stage, stoneSeat, usingDerrick} from '../projects/statue-of-liberty/construction/sequence.js'
import {tower} from '../projects/empire-state/interface/audio.js'
import {clock, timeAt} from '../projects/empire-state/construction/timeline.js'
import {basementLift, lift, load} from '../projects/empire-state/construction/rigging.js'
import {carvedStone} from '../projects/empire-state/construction/avenue.js'

// Exercise the transport without a DOM, an audio device or any recordings.
// The playhead and the audio clock can run at different speeds.
{
  const starts = [], stops = []
  const context = {
    sampleRate: 100, currentTime: 0,
    createBuffer: (_, n, rate) => ({duration:n/rate, getChannelData:()=>new Float32Array(n)}),
    createGain: () => ({
      connect(){},
      gain:{setTargetAtTime(value){this.value=value}, cancelScheduledValues(){}}
    }),
    createBufferSource: () => ({
      playbackRate:{},
      connect(node){this.output=node},
      start(now,offset){starts.push({source:this,offset})},
      stop(now){stops.push(now)}
    })
  }
  const track = createTrack(context, score(({bed, cue}) => {
    bed('air', 0, 12, .6, {close:true, offset:.5})
    for (const t of [1,1.25,2,5]) cue('air', t, .5, {length:.4, gap:.18})
  }))
  track.update(.9,.5,0)
  assert.equal(starts[0].offset,1.4)
  assert.equal(starts[0].source.output.gain.value,.3)
  track.update(1,1,.1)
  track.update(1,1,.11)
  track.update(1.26,1,.17)
  assert.equal(starts.length,2,'fire once and leave room between hand strokes')
  track.update(1.41,1,.21)
  assert.equal(stops.length,1,'stop a burst at its story time')
  track.update(5.1,1,.3)
  track.update(1.9,1,.4)
  assert.deepEqual(starts.map(s=>s.source.loop),[true,false,true,true],'resume only beds after jumps')
  track.update(2,1,.5)
  track.stop(.55)
  assert.equal(stops.length,starts.length,'pause releases loops and ringing contacts')
  track.update(2,1,.6)
  assert.ok(starts.at(-1).source.loop,'resuming on an impact does not replay it')
  track.update(1.95,1,.62)
  track.update(2,1,.67)
  assert.ok(!starts.at(-1).source.loop,'crossing again plays the contact')
}

const files = new Set()
for (const [plan,end] of [[bridge,duration],[study,liftDuration],[liberty,statueClock.duration],[tower,clock.duration]]) {
  for (const part of [...plan.layers,...plan.cues]) {
    if (part.name!=='air') files.add(part.name+'.mp3')
    assert.ok(part.start<end && (part.rate??1)>0,part.name)
    if (part.points) {
      assert.ok(part.end<=end,part.name)
      part.points.forEach(([t,gain],i)=>{
        assert.ok(Number.isFinite(t) && Number.isFinite(gain) && gain>=0,part.name)
        if (i) assert.ok(t>part.points[i-1][0],part.name)
      })
    } else assert.ok(part.start>=0 && part.gain>0,part.name)
  }
}
assert.deepEqual(new Set(readdirSync('dist/audio').filter(f=>f.endsWith('.mp3'))),files)
for (const file of files) assert.ok(statSync('dist/audio/'+file).size>0,file)
assert.ok(statSync('dist/sound-credits.html').isFile())

const hits = (plan,name) => plan.cues.filter(part=>part.name===name).map(part=>part.start)
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-7,`${a} versus ${b}`)
const [hoist,beam] = hits(bridge,'land')
const [seat] = hits(study,'land')
close(hoist-onScreen(liftStart),seat)
assert.ok(liftAt(seat-.05).clearance>0)
close(liftAt(seat).clearance,0)
assert.ok(arm(month((beam-.05)/duration))<span/2)
close(arm(month(beam/duration)),span/2)
close(hits(bridge,'iron').at(-1),onScreen(fracture))
for (const [from,to] of [[45.65,46.34],[49.52,50.48]]) {
  assert.ok(!bridge.cues.some(c=>c.start>=onScreen(from) && c.start<onScreen(to)))
  assert.ok(bridge.layers.every(b=>['air','breakers'].includes(b.name) ||
    b.end<=onScreen(from) || b.start>=onScreen(to)))
}
const block = hits(liberty,'stone').at(-1)
assert.ok(hits(liberty,'scatter')[0]<block)
close(stage(block/statueClock.duration).u,stoneSeat)
for (const part of liberty.layers.filter(b=>b.name==='piston' && b.close)) {
  assert.ok(usingDerrick(stage((part.start+part.end)/2/statueClock.duration)))
}
const date = (name,dt=0) => timeAt((hits(tower,name).at(-1)+dt)/clock.duration)
for (const [name,key] of [['grillage','base'],['land','post']]) {
  assert.ok(basementLift(date(name,-.05))[key]>0)
  close(basementLift(date(name))[key],0)
}
assert.ok(lift(date('splice',-.05)).land<1)
close(lift(date('splice')).land,1)
for (const [name,pose] of [['platform',load],['stone',carvedStone]]) {
  assert.ok(pose(date(name,-.05)).y>pose(date(name)).y)
  close(pose(date(name)).y,pose(date(name,.05)).y)
}
console.log('Passed sound files, silent seeks, rate changes and construction contacts')
