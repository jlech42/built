import './renderer.mjs'
import './audio.mjs'
import './player.mjs'
import './archive.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync, readdirSync, statSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {dirname, resolve, sep} from 'node:path'
import {runInNewContext} from 'node:vm'
import {createClock} from '../engine/timeline/clock.js'
import {garage} from '../library/vehicles/cars.js'
import {wardrobe} from '../library/workers/people.js'
import {beats} from '../projects/golden-gate/construction/timeline.js'
import {clipTime,frameCount,fps} from '../website/timelapse-shots.mjs'
import {modelData} from '../dist/model-data.js'

assert.equal(fps,30)
assert.equal(frameCount,840)
const clip=Array.from({length:frameCount},(_,i)=>clipTime(i))
assert.equal(clip[0].month,beats[0][0])
assert.equal(clip.at(-1).month,clip[0].month)
assert.equal(clip[585].month,beats.at(-1)[0])
for(const [i,{month,phase}] of clip.entries()){
  assert.equal(phase,i<45?'start':i<585?'forward':i<660?'finished':i<810?'rewind':'end')
  assert.ok(month>=beats[0][0] && month<=beats.at(-1)[0])
  if(!i)continue
  const step=month-clip[i-1].month
  if(i<=585)assert.ok(step>=0 && step<.2)
  else assert.ok(step<=0)
  if(i<45 || (i>585 && i<660) || i>810)assert.equal(step,0)
}

const clock = createClock([[10,2],[11,8],[19,0]])
assert.equal(clock.at(.2),11)
assert.equal(clock.at(-1),10)
assert.equal(clock.pos(19),1)
assert.throws(()=>createClock([[10,2],[10,0]]), RangeError)
assert.ok(Object.keys(garage()).length)
assert.ok(Object.keys(wardrobe()).length)
const root = resolve('dist')
const headers = readFileSync(resolve(root,'_headers'),'utf8')
assert.equal(headers,readFileSync('website/public/_headers','utf8'))
assert.deepEqual(headers.trimEnd().split(/\r?\n/),[
  '/*',
  '  Strict-Transport-Security: max-age=15552000',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: strict-origin-when-cross-origin'
])
assert.equal(readFileSync(resolve(root,'_redirects'),'utf8').trim(),'/ /index.html 200')

// Exercise the shipped loader with the real gzip streams. Check Fetch's
// integrity metadata independently for both representations.
const bayFiles = ['ridges','shore','swell'].map(name=>'bay/'+name+'.bin')
const copper = 'statue-of-liberty/copper.bin'
const savedFetch = globalThis.fetch
try {
  for (const path of [...bayFiles,copper]) {
    const source = path===copper ? 'projects/statue-of-liberty/public/' : 'projects/golden-gate/materials/public/'
    const original = readFileSync(source+path)
    const requests = []
    globalThis.fetch = (url,{integrity})=>{
      requests.push(url)
      const file = readFileSync(resolve(root,url))
      assert.equal(integrity,'sha256-'+createHash('sha256').update(file).digest('base64'))
      return new Response(file)
    }
    assert.deepEqual(Buffer.from(await modelData(path)),original)
    assert.deepEqual(Buffer.from(await modelData(path,false)),original)
    assert.deepEqual(requests,[path+'.gz',path])
    const size = statSync(resolve(root,path+'.gz')).size
    assert.ok(size<original.length,path)
    console.log(path,original.length,'->',size,'bytes')
  }
  globalThis.fetch = ()=>new Response(null,{status:404})
  await assert.rejects(modelData(copper),/404/)
  globalThis.fetch = ()=>new Response(gzipSync('short'))
  await assert.rejects(modelData(copper),/Invalid length/)
  const damaged = readFileSync(resolve(root,copper+'.gz'))
  damaged[damaged.length-8] ^= 1 // CRC32, with the correct uncompressed length
  globalThis.fetch = ()=>new Response(damaged)
  await assert.rejects(modelData(copper))
} finally {
  globalThis.fetch = savedFetch
}
assert.deepEqual(readdirSync(root,{recursive:true}).filter(path =>
  path.split(sep).some(part => /^eiffel-tower(?:$|[.-])/.test(part))), [], 'Eiffel research must stay unpublished')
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
  '<a href="#collection">Reconstructions</a><a href="archive.html">Archive</a><button data-page="about">About</button>')
const films=['bridge','iron','copper']
assert.deepEqual([...home.matchAll(/data-film="([^"]+)"/g)].map(m=>m[1]),films)
assert.deepEqual([...home.matchAll(/<link rel="preload" as="image" href="([^"]+)"/g)].map(m=>m[1]),
  ['reel/bridge-phone.webp','reel/bridge.webp'])
assert.match(home,/<div class="shot active" data-film="bridge"><picture><source [^>]*srcset="reel\/bridge-phone\.webp" width="800" height="880"><img src="reel\/bridge\.webp" width="1870" height="880"/)
assert.match(home,/<a class="browse" href="golden-gate\.html">Rewind the Golden Gate Bridge<\/a>/)
assert.match(home,/<a id="scene" href="golden-gate\.html"><cite>Golden Gate Bridge<\/cite><span>1936<\/span><\/a>/)
assert.match(home,/<a class="archive-link" href="#collection">Explore the collection<\/a>/)
assert.match(home,/data-page="search" aria-label="Search projects"/)
assert.deepEqual([...home.matchAll(/<section (?:id|class)="([^"]+)"/g)].map(m=>m[1]),
  ['hero','collection','archive','discovery','development','join'])
assert.ok(home.includes('<a class="cta" href="mailto:hello@builtbyhumans.world?subject=Helping%20with%20Built%20by%20Humans">Write to hello@builtbyhumans.world</a>'))
assert.ok(home.includes('<a href="https://x.com/jlechh" target="_blank" rel="noopener">@jlechh</a>'))
const cards=home.match(/<div id="cards"[^>]*>(.*?)<\/div>\s*<\/section>/s)[1]
const planned=home.match(/<ul id="planned">(.*?)<\/ul>/s)[1]
assert.deepEqual([...cards.matchAll(/<a class="card" href="([^"]+)">.*?<img src="([^"]+)" alt="" decoding="async">.*?<h3>([^<]+)<\/h3>/gs)]
  .map(([,href,image,name])=>[name,href,image]),[
  ['Golden Gate Bridge','golden-gate.html','reel/bridge-card.webp'],
  ['Empire State Building','empire-state.html','reel/iron-card.webp'],
  ['Statue of Liberty','statue-of-liberty.html','reel/copper-card.webp']
])
const projects=runInNewContext(readFileSync(resolve(root,'built.js'),'utf8')+'\n({data,pages,projectLists})')
assert.equal(cards,projects.projectLists().cards)
for(const [title,place,date] of projects.data){
  if(projects.pages.has(title))assert.ok(cards.includes(
    `<h3>${title.replace('|',' ')}</h3><small>${place} <i class="when"><span>·</span> ${date}</i></small>`),title)
}
const upcoming=Array.from(projects.data).filter(([title])=>!projects.pages.has(title))
assert.equal(upcoming.length,9)
assert.equal(planned,upcoming.map(([title,place,date])=>
  `<li class="planned">${title.replace('|',' ')} <span>${place} · ${date}</span></li>`).join(''))
assert.match(home,/<h2 [^>]+>The reconstructions<\/h2>.*<h2 [^>]+>In development<\/h2>.*<footer>/s)
for(const file of ['index.html','built.js','home.js','built.css']){
  assert.doesNotMatch(readFileSync(resolve(root,file),'utf8'),
    /atlas|timeline|topojson|land\.json|#(?:filter|choices|map)\b|data-(?:filter|place)|["'](?:filter|choices)["']|available now|<sup/i,file)
}
for(const file of ['cover.jpg','history.jpg','bay.jpg','steelworker.jpg','anton.ttf','land.json','topo.js','topo-license.txt','world-atlas-license.txt'])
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
for (const page of ['index','golden-gate','empire-state','statue-of-liberty','sound-credits']) {
  const html = readFileSync(resolve(root,page+'.html'),'utf8')
  assert.doesNotMatch(html,/<!-- built:|\bBUILT\b/,page)
  assert.match(html,/<link rel="icon" [^>]*href="built-by-humans-mark\.svg"/,page)
  assert.match(html,/<link rel="icon" [^>]*href="favicon-96x96.png"/,page)
  assert.match(html,/<link rel="apple-touch-icon" [^>]*href="apple-touch-icon.png"/,page)
  const marks = {index:2, 'sound-credits':1}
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
for (const file of ['index.html','golden-gate.html','rights.html',
  'film.jpg','opening.mp4','strauss.jpg','bay/clouds.jpg']) check(root,file)
for (const key of films){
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

// Cold portrait visit (390×844). Count unique files at their built sizes, including
// eager scripts and cards even if paint wins the race. A title can paint
// before scene.prepare completes, so also cap the first live WebGL frame.
function firstFrame(page, titleLimit, liveLimit) {
  const origin = 'https://builtbyhumans.world'
  const requests = new Set(), dynamic = new Set()
  let bytes = 0
  function include(ref, base = origin) {
    if (!ref || ref.startsWith('data:')) return
    const url = new URL(ref, base)
    assert.equal(url.origin, origin, ref)
    if (requests.has(url.href)) return
    requests.add(url.href)
    const file = resolve(root, url.pathname.slice(1))
    bytes += statSync(file).size
    if (file.endsWith('.css')) {
      const css = readFileSync(file,'utf8')
      for (const [,path] of css.matchAll(/(?:url\(\s*|@import\s+)["']?([^"')\s]+)/g)) include(path,url)
    }
    if (file.endsWith('.js')) {
      const js = readFileSync(file,'utf8')
      for (const [,kind,path] of js.matchAll(/\b(from\s*|import\s*\(?\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
        if (!kind.includes('(')) include(path,url)
        else if (path !== './software.js') dynamic.add(new URL(path,url).href)
      }
    }
  }
  const html = readFileSync(resolve(root,page+'.html'),'utf8')
  include(page+'.html')
  // Both current picture sources match portrait. Ignore the fallback img.
  const markup = html.replace(/<picture\b[^>]*>(.*?)<\/picture>/gs, (_,body) => {
    const source = body.match(/<source\b[^>]*srcset="([^"]+)"/)
    if (!source) return body
    include(source[1])
    return ''
  })
  for (const [,tag,attrs] of markup.matchAll(/<(link|script|img|video|source)\b([^>]*)>/g)) {
    const a = Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,k,v])=>[k,v]))
    if (tag === 'link') {
      if (['stylesheet','preload','modulepreload'].includes(a.rel) && !a.media?.startsWith('not all')) include(a.href)
    } else if (tag === 'video') {
      include(a.poster)
      if (a.preload !== 'none' || /\bautoplay\b/.test(attrs)) include(a.src)
    } else if (a.loading !== 'lazy') include(a.src)
  }
  if (page === 'index') {
    // Card images are counted above. The MP4s wait for the picture to paint.
    assert.equal(html.match(/<video muted playsinline preload="none"><\/video>/g)?.length,3)
    const script = readFileSync(resolve(root,'home.js'),'utf8')
    assert.match(script,/canRun=\(\)=>posterReady&&/)
    assert.match(script,/\.decode\(\).*?requestAnimationFrame\(.*?posterReady=true/s)
  }
  function budget(stage, limit) {
    const label = page+' '+stage+' '+requests.size+' requests, '+bytes+' / '+limit+' bytes'
    assert.ok(bytes <= limit, label)
    console.log(label)
  }
  budget('title',titleLimit)
  // prepare() imports world.js, which also imports the bridge lift.
  for (const url of dynamic) include(url)
  if (page === 'golden-gate') {
    // Count gzip and WebP once. Raw binaries and legacy JPEGs remain public.
    const maps = readdirSync(resolve(root,'bay'))
    for (const name of maps) {
      if (name.endsWith('.jpg') && maps.includes(name.slice(0,-4)+'.webp')) continue
      if (!bayFiles.includes('bay/'+name)) include('bay/'+name)
    }
  }
  if (page === 'statue-of-liberty') {
    include(copper+'.gz')
    for (const name of ['clouds','concrete','timber','scrub']) include('bay/'+name+'.jpg')
  }
  if (liveLimit) budget('live',liveLimit)
}
firstFrame('index',710_000)
// Live caps are fixed at the measured totals plus 3%, rounded up to whole bytes.
firstFrame('golden-gate',750_000,6_536_708)
firstFrame('empire-state',1_690_000,1_476_148)
firstFrame('statue-of-liberty',400_000,4_712_059)
