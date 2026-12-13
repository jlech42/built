import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {timecode} from '../engine/interface/ui.js'
import {chapters as bridge} from '../projects/golden-gate/research/history.js'
import {chapters as tower} from '../projects/empire-state/research/history.js'
import {chapters as statue} from '../projects/statue-of-liberty/construction/sequence.js'

assert.equal(timecode(60-.000000001),'1:00')
assert.equal(timecode(59.9),'0:59')
assert.equal(timecode(66.7),'1:06')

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
  for(const id of ['stage','back','chapters','archive','begin','play','speed','view','seek','sheet','collection','divider']){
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
