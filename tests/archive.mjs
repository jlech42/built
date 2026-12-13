import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {moments} from '../projects/golden-gate/cinematography/moments.js'
import {archivePages,catalogue,catalogues,projectCatalogue,rightsPage} from '../website/archive.mjs'

const projects=await catalogues()
const bridge=projects.find(p=>p.id==='golden-gate')
const read=name=>readFileSync('dist/'+name,'utf8')
const index=read('archive.html')
assert.ok(read('index.html').includes('href="archive.html"'))
assert.equal(index.split('data-type=').length-1,projects.flatMap(p=>p.records).length)
assert.ok(!index.includes('three.js'))
const built=archivePages(projects)
const file=id=>'golden-gate-'+id+'.html'
// Permanent URLs from the original single-project catalogue. Allow additions.
for(const id of ('strait proposal bonds contracts presidio marin hiller pier fort offshore standing fender color traveler '+
  'wire cables patent gap crew net kent fiesta film press flyover finished souvenir span-plan two-shores the-vote working-day').split(' '))
  assert.ok(index.includes('href="'+file(id)+'"'),id)
for(const name of ['rights.html',...built.pages.keys()]){
  const html=read(name)
  assert.equal(html.match(/<nav aria-label="Main">(.*?)<\/nav>/s)[1],
    '<a href="./#collection">Projects</a><a href="archive.html">Archive</a><a href="./#about">About</a>',name)
  assert.match(html,/<a href="rights.html">Rights and credits<\/a>/)
  assert.doesNotMatch(html,/href="rights.md"|data-page="(?:atlas|timeline)"|id="filter"/)
}
const rights=read('rights.html')
assert.match(rights,/^<!doctype html>\s*<html lang="en">\s*<head>.*<\/head>\s*<body>.*<main><article class="rights">.*<\/article><\/main>.*<\/body><\/html>$/s)
assert.match(rights,/href="archive.css"/)
assert.doesNotMatch(rights,/<!-- built:|\]\(|\*\*|&(?!(?:amp|quot|gt|lt);)/)
// Check nesting in the small set of explicitly closed elements we emit.
const stack=[]
for(const [,end,tag] of rights.matchAll(/<(\/?)([a-z0-9]+)\b[^>]*>/g)){
  if(end)assert.equal(stack.pop(),tag)
  else if(!['meta','link','path'].includes(tag))stack.push(tag)
}
assert.deepEqual(stack,[])
const markdown=read('rights.md')
assert.deepEqual([...rights.matchAll(/<h([123])>(.*?)<\/h\1>/g)].map(([,n,t])=>'#'.repeat(n)+' '+t),
  markdown.match(/^#+ .+$/gm))
assert.equal(rights.match(/<table>/g).length,markdown.match(/^\| ---/gm).length)
assert.equal(rights.match(/<li>/g).length,markdown.match(/^- /gm).length)
assert.match(rights,/<em>The Architectural Forum<\/em>/)
assert.match(rights,/<strong>Software<\/strong>/)
assert.match(rightsPage('[notes](../notes.md) and `a<b`'),/<p>notes and <code>a&lt;b<\/code><\/p>/)
for(const [,href] of rights.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(href.startsWith('https://'))continue
  const [path,fragment]=href.split('#')
  const target=read(path==='./'?'index.html':path)
  if(fragment)assert.ok(target.includes('id="'+fragment+'"')||
    (href==='./#about' && read('built.js').includes("location.hash==='#about'")),href)
}
for(const id of ['golden-gate','empire-state','statue-of-liberty']){
  const template=built.players.get(id+'.html')
  const html=read(id+'.html')
  if(template)assert.ok(html.includes(template),id)
  else assert.doesNotMatch(html,/id="records"|The record behind this scene|Full record and sources/)
}
const encoded=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const statue=projects.find(p=>p.id==='statue-of-liberty')
assert.ok(statue,'Discover the Liberty research collection')
const statuePlayer=read('statue-of-liberty.html')
const statueRegister=readFileSync('projects/statue-of-liberty/research/README.md','utf8')
for(const item of [...statue.records,...statue.stories]){
  const page='statue-of-liberty-'+item.id+'.html'
  assert.ok(index.includes('href="'+page+'"'),page)
  const html=read(page)
  assert.ok(html.includes('<h1>'+encoded(item.title)+'</h1>'),page)
  if(item.sections){
    for(const [id] of item.sections){
      const source='statue-of-liberty-'+id+'.html'
      assert.ok(html.includes('href="'+source+'"'),source)
      assert.ok(read(source).includes('href="'+page+'"'),page)
    }
    continue
  }
  assert.ok(html.includes('href="'+encoded(item.url)+'"'),page)
  for(const id of item.related)assert.ok(html.includes('href="statue-of-liberty-'+id+'.html"'),id)
  if(item.plate){
    assert.ok(statuePlayer.includes('id="plate-'+item.plate+'" href="'+page+'"'),page)
    assert.ok(html.includes('href="statue-of-liberty.html#archive='+item.plate+'"'),page)
    assert.ok(html.includes('src="'+item.image+'"'),page)
    const digest=createHash('sha256').update(readFileSync('dist/'+item.image)).digest('hex')
    assert.ok(statueRegister.split('\n').some(line=>line.startsWith('| '+item.id+' |') &&
      line.includes(item.url) && line.includes(digest)),item.id)
  }else{
    assert.match(html,/Link only/)
    assert.doesNotMatch(html,/#archive=/)
  }
}
const links=read('golden-gate.html').match(/<template id="records">(.*?)<\/template>/s)[1]
const linkedShots=new Set()
for(const r of bridge.records){
  assert.ok(index.includes('href="'+file(r.id)+'"'))
  const html=read(file(r.id))
  assert.ok(html.includes('href="'+encoded(r.url)+'"'),r.id)
  assert.ok(html.includes('rel="canonical"') && html.includes('/'+file(r.id)))
  if(r.video)assert.ok(html.includes('src="'+r.video+'"') && html.includes('poster="'+r.image+'"'))
  else if(r.image)assert.ok(html.includes('src="'+r.image+'"'))
  else assert.ok(html.includes('Link only'))
  for(const id of r.related)assert.ok(html.includes('href="'+file(id)+'"'))
  if(r.scene){
    assert.ok(moments.some(m=>m.key===r.scene),r.scene)
    assert.ok(!linkedShots.has(r.scene),'Duplicate Field notes link for '+r.scene)
    linkedShots.add(r.scene)
  }
  for(const [kind,value] of [['scene',r.scene],['plate',r.plate]]){
    if(!value)continue
    const key=kind+'-'+value
    const text=kind==='scene'?'The record behind this scene: '+encoded(r.title):'Full record and sources'
    assert.ok(links.includes(`<a id="${key}" href="${file(r.id)}">${text} →</a>`),key)
    const back=kind==='scene'?'?scene='+value:'#archive='+value
    assert.ok(html.includes('href="'+bridge.id+'.html'+back+'"'),back)
  }
  if(!r.plate)assert.ok(!html.includes('#archive='))
}
console.log(`Golden Gate Field notes: ${linkedShots.size}/${moments.length} shots linked`)
// List any deliberately unlinked scenes here with their evidence gaps.
assert.deepEqual(moments.filter(m=>!linkedShots.has(m.key)).map(m=>m.key),[])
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
const solo={id:'test',cover:sample.id,stories:[],records:[sample]}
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
// Reuse local IDs to catch cross-project links. Nothing here is written to dist.
const record={id:'standing',plate:'iron',scene:'iron',creator:'Fixture',holder:'Test',locator:'Print',
  rights:'Fixture only',precision:'year',related:[]}
const fixture={id:'empire-state',title:'Empire State',intro:'Test',reviewed:'2026-12-13',cover:record.id,
  records:[record],stories:[{id:'working-day',title:'Work',intro:'Story',cover:record.id,sections:[[record.id,'Steel','Text']]}]}
const tower=await projectCatalogue(fixture.id,fixture)
const {pages,players}=archivePages([bridge,tower])
const entry='empire-state-standing.html',story='empire-state-working-day.html'
assert.ok(pages.get('archive.html').includes('<h3>Empire State</h3>'))
for(const name of [entry,story,file('standing'),file('working-day')])
  assert.ok(pages.get('archive.html').includes('href="'+name+'"'),name)
assert.ok(pages.get(story).includes('href="'+entry+'"'))
assert.ok(pages.get(entry).includes('href="'+story+'"'))
assert.ok(pages.get(entry).includes('src="empire-state/archive/iron.jpg"'))
for(const [key,back] of [['scene-iron','?scene=iron'],['plate-iron','#archive=iron']]){
  assert.ok(players.get('empire-state.html').includes(`id="${key}" href="${entry}"`))
  assert.ok(pages.get(entry).includes('href="empire-state.html'+back+'"'))
}
assert.ok(!players.get('golden-gate.html').includes(entry))
await assert.rejects(projectCatalogue(fixture.id,{...fixture,records:[{...record,scene:'lift'}]}),/empire-state.*scene.*standing/)
const liberty={...fixture,id:'statue-of-liberty',records:[{...record,plate:'14921',scene:undefined}]}
assert.match(archivePages([await projectCatalogue(liberty.id,liberty)]).players.get('statue-of-liberty.html'),/plate-14921/)
await assert.rejects(projectCatalogue(liberty.id,{...liberty,records:[{...record,plate:'14921'}]}),/statue-of-liberty.*scene.*standing/)
console.log('Passed multi-project archive pages, citations, relationships, source checksums and independent records')
