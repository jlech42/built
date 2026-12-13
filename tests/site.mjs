import './renderer.mjs'
import './audio.mjs'
import './player.mjs'
import './archive.mjs'
import assert from 'node:assert/strict'
import {readFileSync, readdirSync, statSync} from 'node:fs'
import {dirname, resolve, sep} from 'node:path'
import {createClock} from '../engine/timeline/clock.js'
import {garage} from '../library/vehicles/cars.js'
import {wardrobe} from '../library/workers/people.js'

const clock = createClock([[10,2],[11,8],[19,0]])
assert.equal(clock.at(.2),11)
assert.equal(clock.at(-1),10)
assert.equal(clock.pos(19),1)
assert.throws(()=>createClock([[10,2],[10,0]]), RangeError)
assert.ok(Object.keys(garage()).length)
assert.ok(Object.keys(wardrobe()).length)
const root = resolve('dist')
function check(dir, file) {
  const path = resolve(dir, file)
  assert.ok(path.startsWith(root+sep) && statSync(path).isFile(), path)
}
const mark = readFileSync(resolve(root,'built-by-humans-mark.svg'),'utf8')
const pathData = mark.match(/<path d="[^"]+"/)[0]
for (const alias of ['built-mark.svg','empire-state/mark.svg']) {
  assert.equal(readFileSync(resolve(root,alias),'utf8'),mark,alias)
}
const home=readFileSync(resolve(root,'index.html'),'utf8')
assert.equal(home.match(/<nav [^>]+>(.*?)<\/nav>/s)[1].replace(/\s+</g,'<').trim(),
  '<a href="#collection">Projects</a><a href="archive.html">Archive</a><button data-page="about">About</button>')
assert.match(home,/data-page="search" aria-label="Search projects"/)
assert.deepEqual([...home.matchAll(/<section (?:id|class)="([^"]+)"/g)].map(m=>m[1]),
  ['hero','collection','discovery','archive','development'])
assert.match(home,/<h2 [^>]+>The reconstructions<\/h2>.*<h2 [^>]+>In development<\/h2>.*<footer>/s)
for(const file of ['index.html','built.js','home.js','built.css']){
  assert.doesNotMatch(readFileSync(resolve(root,file),'utf8'),
    /atlas|timeline|topojson|land\.json|#(?:filter|choices|map)\b|data-(?:filter|place)|["'](?:filter|choices)["']|available now|<sup/i,file)
}
for(const file of ['land.json','topo.js','topo-license.txt','world-atlas-license.txt'])
  assert.ok(!readdirSync(root).includes(file),file)
check(root,'favicon.ico')
for (const [dest,src] of [
  ['LICENSE.txt','LICENSE'], ['rights.md','docs/rights.md'],
  ['engine/renderer/three-license.txt','engine/renderer/three-license.txt']
]) assert.deepEqual(readFileSync(resolve(root,dest)),readFileSync(src),dest)
for (const [file, size] of [['favicon-96x96.png',96],['apple-touch-icon.png',180]]) {
  const png = readFileSync(resolve(root,file))
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [size,size], file)
}
for (const page of ['index','golden-gate','empire-state','statue-of-liberty','lift','sound-credits']) {
  const html = readFileSync(resolve(root,page+'.html'),'utf8')
  assert.doesNotMatch(html,/<!-- built:|\bBUILT\b/,page)
  assert.match(html,/<link rel="icon" [^>]*href="built-by-humans-mark\.svg"/,page)
  assert.match(html,/<link rel="icon" [^>]*href="favicon-96x96.png"/,page)
  assert.match(html,/<link rel="apple-touch-icon" [^>]*href="apple-touch-icon.png"/,page)
  const marks = {index:2, lift:1, 'sound-credits':1}
  assert.equal(html.split(pathData+' fill="currentColor"').length-1,marks[page]??0,page)
  const meta = Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)].map(([,key,value])=>[key,value]))
  const title = html.match(/<title>([^<]+)<\/title>/)[1]
  assert.ok(title.includes('Built by Humans'),page)
  assert.equal(meta['og:site_name'],'Built by Humans')
  assert.equal(meta['twitter:card'],'summary_large_image')
  assert.equal(meta['og:title'],title)
  assert.equal(meta['og:description'],meta.description)
  assert.ok(meta['og:image:alt'])
  for (const key of ['title','description','image','image:alt']) assert.equal(meta['twitter:'+key],meta['og:'+key],page+' '+key)
  const url = new URL(meta['og:url'])
  assert.equal(url.protocol,'https:')
  assert.equal(url.pathname,page==='index'?'/':'/'+page+'.html')
  assert.ok(html.includes('<link rel="canonical" href="'+url+'">'),page)
  const image = new URL(meta['og:image'])
  assert.equal(image.origin,url.origin)
  assert.equal(image.pathname,'/share/'+(['index','sound-credits'].includes(page)?'collection':page)+'.jpg')
  check(root,image.pathname.slice(1))
  assert.equal(meta['og:image:width'],'1200')
  assert.equal(meta['og:image:height'],'630')
}
for (const file of ['index.html','golden-gate.html','rights.html','cover.jpg',
  'film.jpg','opening.mp4','strauss.jpg','bay/clouds.jpg']) check(root,file)
for (const key of ['iron','bridge','copper']){
  for (const suffix of ['.mp4','.webp','-phone.mp4','-phone.webp','-card.webp']){
    check(root,'reel/'+key+suffix)
  }
}
for (const file of ['archive3.jpg','reel/span.webp','empire-state/archive/june.jpg',
  'empire-state/archive/june-model.webp','statue-of-liberty/14921.jpg','statue-of-liberty/view14921.webp']) check(root,file)
for (const file of readdirSync(root,{recursive:true})) {
  if (!/\.(js|css|html)$/.test(file) || /^three\.js$/.test(file.split(sep).pop())) continue
  const src = readFileSync(resolve(root,file),'utf8')
  assert.ok(!/127\.0\.0\.1|\/Users\//.test(src),file)
  for (const [,name] of src.matchAll(/(?:from\s*|import\s*\(?)['"](\.\.?\/[\w./-]+\.js)/g))
    check(dirname(resolve(root,file)),name)
  for (const [,name] of src.matchAll(/(?:src=|href=|url\(|fetch\()['"]?([\w./-]+\.(?:js|css|ttf|html|mp4|jpg|bin|json))\b/g))
    check(file.endsWith('.css') ? dirname(resolve(root,file)) : root,name)
}
console.log('Passed build paths, renderer state, clock bounds, vehicles and people')
