import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {moments} from '../projects/golden-gate/cinematography/moments.js'
import {bridge,catalogue} from '../website/archive.mjs'

const read=name=>readFileSync('dist/'+name,'utf8')
const index=read('archive.html')
assert.ok(read('index.html').includes('href="archive.html"'))
assert.equal(index.split('data-type=').length-1,bridge.records.length)
assert.ok(!index.includes('three.js'))
const file=id=>'golden-gate-'+id+'.html'
const player=read(bridge.id+'.html')
const links=player.match(/<template id="records">(.*?)<\/template>/s)[1]
for(const id of ['empire-state','statue-of-liberty'])
  assert.doesNotMatch(read(id+'.html'),/id="records"|The record behind this scene|Full record and sources/)
for(const r of bridge.records){
  assert.ok(index.includes('href="'+file(r.id)+'"'))
  const html=read(file(r.id))
  assert.ok(html.includes('href="'+r.url+'"'),r.id)
  assert.ok(html.includes('rel="canonical"') && html.includes('/'+file(r.id)))
  if(r.video)assert.ok(html.includes('src="'+r.video+'"') && html.includes('poster="'+r.image+'"'))
  else if(r.image)assert.ok(html.includes('src="'+r.image+'"'))
  else assert.ok(html.includes('Link only'))
  for(const id of r.related)assert.ok(html.includes('href="'+file(id)+'"'))
  if(r.scene)assert.ok(moments.some(m=>m.key===r.scene),r.scene)
  if(r.scene||r.plate){
    const key=r.scene?'scene-'+r.scene:'plate-'+r.plate
    const text=r.scene?'The record behind this scene: '+r.title:'Full record and sources'
    assert.ok(links.includes(`<a id="${key}" href="${file(r.id)}">${text} →</a>`),key)
    const back=r.scene?'?scene='+r.scene:'#archive='+r.plate
    assert.ok(html.includes('href="'+bridge.id+'.html'+back+'"'),back)
  }else assert.ok(!html.includes('#archive='))
}
for(const s of bridge.stories){
  const html=read(file(s.id))
  for(const [id] of s.sections){
    assert.ok(html.includes('href="'+file(id)+'"'))
    assert.ok(read(file(id)).includes('href="'+file(s.id)+'"'))
  }
}
assert.equal(bridge.byId.get('hiller').precision,'year')
assert.equal(bridge.byId.get('hiller').plate,undefined)
assert.equal(bridge.byId.get('kent').access,'Link only')
assert.equal(bridge.byId.get('traveler').scene,'lift')
assert.ok(read(file('film')).includes('1936'))
assert.ok(read(file('standing')).includes('1934'))
assert.ok(read(file('standing')).includes('#archive=2'))

const register=readFileSync('projects/golden-gate/research/README.md','utf8')
for(const id of ['strait','hiller','pier']){
  const bytes=readFileSync('dist/'+bridge.byId.get(id).image)
  const digest=createHash('sha256').update(bytes).digest('hex')
  assert.ok(register.split('\n').some(line=>line.startsWith('| '+id+' |') && line.includes(digest)),id)
}

// One unmapped record can exist without any gallery or reconstruction.
const sample={...bridge.byId.get('strait'),related:[]}
const solo={id:'test',stories:[],records:[sample]}
assert.equal(catalogue(solo).records[0].id,'strait')
function invalid(changes,pattern){
  assert.throws(()=>catalogue({...solo,records:[{...sample,...changes}]}),pattern)
}
invalid({rights:''},/basis/)
invalid({related:['missing']},/connection/)
invalid({url:'javascript:void(0)'},/Unsafe/)
invalid({precision:'exact-ish'},/precision/)
invalid({scene:'lift'},/scene/)
invalid({plate:'1'},/exhibit/)
assert.throws(()=>catalogue({...solo,records:[sample,sample]}),/duplicate ID/)
assert.throws(()=>catalogue({...solo,stories:bridge.stories}),/cover/)
console.log('Passed archive pages, citations, relationships, source checksums and independent records')
