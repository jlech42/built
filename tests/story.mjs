import assert from 'node:assert/strict'
import {createStory} from '../docs/examples/story.mjs'
import {bridge,tower,statue} from '../docs/examples/projects.mjs'
import {duration,liftTime,month} from '../projects/golden-gate/construction/timeline.js'
import {clock} from '../projects/empire-state/construction/timeline.js'
import {momentAt} from '../projects/empire-state/cinematography/moments.js'
import {stage} from '../projects/statue-of-liberty/construction/sequence.js'

for(const [story,id] of [[bridge,'tower-lift'],[tower,'column-splice'],[statue,'paris-frame']]){
  const event=story.byId(id)
  const {start,end}=event
  const steps=[start-.00001,start,(start+end)/2,end-.00001,end]
  const results=[null,event,event,event,null]
  assert.deepEqual(steps.map(story.at),results)
  assert.deepEqual(steps.reverse().map(story.at),results.reverse())
  assert.throws(()=>story.at(NaN),/playhead/)
  assert.throws(()=>story.byId('absent'),/Unknown event/)
}

const pick=bridge.byId('tower-lift')
assert.equal(liftTime(month(pick.start)),0)
assert.equal(liftTime(month(pick.end)),null)
assert.ok(Math.abs((pick.end-pick.start)*duration-38)<1e-7)
assert.equal(pick.when.precision,'season')
assert.equal(pick.claims[0].sources[0].locator,'p. 184')
assert.equal(pick.related[0].item.date,'July 16, 1934')
assert.ok(pick.related.every(link=>link.use==='context'))
assert.equal(pick.related[1].item.section,'plans')

const splice=tower.at(96.8/clock.duration)
assert.equal(splice.claims[0].sources[0].locator,'No. 221')
assert.equal(splice.related[0].item.id,momentAt(101).key)
assert.equal(tower.at(101/clock.duration),null)

const {item,use}=statue.byId('paris-frame').related[0]
assert.equal(use,'comparison')
assert.equal(stage(item.p).i,3)
assert.equal(statue.at(item.p).when.precision,'range')

// Exercise adjacent events, a shared subject and the last reachable frame.
const example={
  id:'example',chapters:[{id:'c',start:0,end:1}],items:[item],
  subjects:[{id:'s',name:'Crew',kind:'people'}],sources:[]
}
const first={id:'a',chapter:'c',start:0,end:.5,when:pick.when,question:'Who?',subjects:['s'],
  claims:[{text:'Crew pose',status:'illustrative',sources:[]}],related:[]}
const last={...first,id:'b',start:.5,end:1}
const model=createStory({...example,events:[last,first]})
assert.equal(model.at(.5).id,'b')
assert.equal(model.at(1).subjects[0],model.at(0).subjects[0])
function invalid(change,pattern){
  assert.throws(()=>createStory({...example,events:[{...first,...change},last]}),pattern)
}
invalid({id:'b'},/duplicate/)
invalid({end:.6},/Overlapping/)
invalid({start:-1},/interval/)
invalid({chapter:'x'},/Unknown chapter/)
invalid({subjects:['x']},/Unknown subject/)
invalid({claims:[{text:'Fact',status:'documented',sources:[]}]},/Missing evidence/)
invalid({claims:[{text:'Estimate',status:'inferred',sources:['x']}]},/Unknown source/)
invalid({related:[{item:'x',use:'context',note:'Unknown'}]},/Unknown archive/)
invalid({end:item.p,related:[{item:item.id,use:'comparison',note:'Outside'}]},/matched view/)
console.log('Story examples passed for Golden Gate, Empire State and Liberty')
