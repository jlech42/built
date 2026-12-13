import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {rewindCue} from '../engine/interface/input.js'
import {rememberReading} from '../engine/interface/exhibits.js'
import {timecode} from '../engine/interface/ui.js'
import {chapters as bridge} from '../projects/golden-gate/research/history.js'
import {chapters as tower} from '../projects/empire-state/research/history.js'
import {chapters as statue} from '../projects/statue-of-liberty/construction/sequence.js'

assert.equal(timecode(60-.000000001),'1:00')
assert.equal(timecode(59.9),'0:59')
assert.equal(timecode(66.7),'1:06')

// Until a replacement image loads, only the original essay has the full scroll range.
{
  const essay={},heading={textContent:'Field notes'},back={setAttribute(){}}
  const article={
    firstElementChild:essay,
    replaceChildren(child){this.firstElementChild=child},
    querySelector(){return {focus(){}}}
  }
  const sheet={
    offset:240,
    set scrollTop(value){this.offset=article.firstElementChild===essay?value:0},
    get scrollTop(){return this.offset}
  }
  const restore=rememberReading(sheet,article,heading,back)
  article.replaceChildren({})
  heading.textContent='Sources and credits'
  sheet.scrollTop=0
  restore()
  assert.equal(heading.textContent,'Field notes')
  assert.equal(sheet.scrollTop,240)
}

const events=new EventTarget(),node={textContent:''}
let seen=false
const storage=()=>({getItem:()=>seen,setItem:()=>{seen=true}})
const fresh=()=>rewindCue(node,events,storage)
const cue=fresh()
cue.start(false)
assert.ok(4-cue.offset(4,false)<2.5)
assert.match(node.textContent,/Drag/)
events.dispatchEvent(new Event('pointerdown'))
assert.equal(node.textContent,'')
assert.equal(cue.offset(4,false),0)
for(const next of [fresh(),rewindCue(node,events,()=>{throw Error('blocked')})]){
  next.start(false)
  assert.equal(next.active,false)
}
seen=false
const keyboard=fresh()
keyboard.start(true)
assert.equal(keyboard.offset(4,true),0)
assert.match(node.textContent,/arrow/)
assert.equal(keyboard.offset(5.5,false),0)
assert.equal(node.textContent,'')
seen=false
fresh().dismiss()
assert.ok(seen)

for(const [slug,chapters] of [
  ['golden-gate',bridge],['empire-state',tower],['statue-of-liberty',statue]
]){
  const page=readFileSync('dist/'+slug+'.html','utf8')
  assert.doesNotMatch(page,/<!-- player:|data-icon=|d="undefined"/,slug)
  const ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1])
  assert.equal(new Set(ids).size,ids.length,'Duplicate id in '+slug)
  const ending=page.match(/<section id="ending"[^>]* hidden>([\s\S]*?)<\/section>/)?.[1]
  assert.match(ending,/data-panel="archive"[^>]*>.*Explore the archive/)
  assert.match(ending,/href="\.\/#collection">Watch another reconstruction/)
  assert.match(ending,/id="replay">.*Replay/)
  for(const id of ['stage','back','chapters','archive','begin','play','speed','view','seek','when','rewind','sheet','collection','divider','attribution','jump']){
    assert.ok(ids.includes(id),slug+' lacks '+id)
  }
  for(const [,id] of page.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)){
    assert.ok(ids.includes(id),slug+' lacks accessible target '+id)
  }
  for(let i=1;i<=chapters.length;i++){
    assert.ok(statSync('dist/'+slug+'/chapters/'+i+'.webp').size)
  }
}
console.log('Passed shared player markup, chapter images and timestamps')
