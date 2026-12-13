import './renderer.mjs'
import './audio.mjs'
import './player.mjs'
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
check(root,'favicon.ico')
for (const page of ['index','golden-gate','empire-state','statue-of-liberty','lift','sound-credits']) {
  const html = readFileSync(resolve(root,page+'.html'),'utf8')
  assert.match(html,/<link rel="icon" [^>]*href="built-by-humans-mark\.svg"/,page)
  assert.equal(html.split(pathData+' fill="currentColor"').length-1,page==='index'?2:1,page)
}
for (const file of ['index.html','golden-gate.html','land.json','cover.jpg','more.jpg','previews.jpg',
  'film.jpg','opening.mp4','strauss.jpg','bay/clouds.jpg']) check(root,file)
for (const key of ['iron','bridge','copper']){
  for (const suffix of ['.mp4','.webp','-phone.mp4','-phone.webp','-card.webp']){
    check(root,'reel/'+key+suffix)
  }
}
for (const file of ['archive3.jpg','reel/span.webp','empire-state/archive/june.jpg',
  'empire-state/archive/june-model.webp','statue-of-liberty/14921.jpg','statue-of-liberty/view14921.webp']) check(root,file)
for (const file of readdirSync(root,{recursive:true})) {
  if (!/\.(js|css|html)$/.test(file) || /^(topo|three)\.js$/.test(file.split(sep).pop())) continue
  const src = readFileSync(resolve(root,file),'utf8')
  assert.ok(!/127\.0\.0\.1|\/Users\//.test(src),file)
  for (const [,name] of src.matchAll(/(?:from\s*|import\s*\(?)['"](\.\.?\/[\w./-]+\.js)/g))
    check(dirname(resolve(root,file)),name)
  for (const [,name] of src.matchAll(/(?:src=|href=|url\(|fetch\()['"]?([\w./-]+\.(?:js|css|ttf|html|mp4|jpg|bin|json))\b/g))
    check(file.endsWith('.css') ? dirname(resolve(root,file)) : root,name)
}
console.log('Passed build paths, renderer state, clock bounds, vehicles and people')
