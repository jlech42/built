import {copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {icon} from '../engine/interface/icons.js'
import {sharedHead} from '../website/shared-head.mjs'
import {catalogues, archivePages, rightsPage} from '../website/archive.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
// The favicon and inline wordmarks share one drawing. Keep both earlier icon URLs working.
const mark = 'website/public/built-by-humans-mark.svg'
const inlineMark = readFileSync(mark, 'utf8').trim()
  .replace('<svg ', '<svg aria-hidden="true" ')
  .replace(/fill="#[0-9a-f]{6}"/i, 'fill="currentColor"')
const files = new Map([['built-mark.svg', mark], ['empire-state/mark.svg', mark]])

// Keep module paths intact. Each public/ subtree mounts at the site root.
function collect(dir, mount) {
  for (const entry of readdirSync(dir, {withFileTypes:true})) {
    const src = join(dir, entry.name)
    const dest = mount === undefined ? src : join(mount, entry.name)
    if (entry.isDirectory()) {
      collect(src, entry.name === 'public' ? '' : mount === undefined ? undefined : dest)
    } else if (entry.isFile() && !entry.name.startsWith('.') &&
      (mount !== undefined || src.endsWith('.js') || src.endsWith('-license.txt'))) {
      if (files.has(dest)) throw Error('Duplicate output '+dest+' in '+files.get(dest)+' and '+src)
      files.set(dest, src)
    }
  }
}
// Include the software license and asset credits in standalone site copies.
files.set('LICENSE.txt', 'LICENSE')
files.set('rights.md', 'docs/rights.md')
for (const root of ['website','engine','library','projects']) collect(root)
// Retired collection art and display font. Keep sources, credits and licenses.
// The player computes archive<N>.jpg and bay/<texture>.jpg, never bay.jpg.
for (const name of ['cover.jpg','history.jpg','bay.jpg','steelworker.jpg','anton.ttf']) files.delete(name)
const {pages:generated,players}=archivePages(await catalogues())
generated.set('rights.html',rightsPage(readFileSync(files.get('rights.md'),'utf8')))

// Ship explicit gzip payloads alongside the original URLs. Only the browser
// module below and its checksums go into model-data.js, with no Node imports.
const integrity = bytes => 'sha256-'+createHash('sha256').update(bytes).digest('base64')
const models = {}
for (const path of ['bay/ridges.bin','bay/shore.bin','bay/swell.bin','statue-of-liberty/copper.bin']) {
  const raw = readFileSync(files.get(path))
  const gzip = gzipSync(raw, {level:9})
  generated.set(path+'.gz', gzip)
  models[path] = {length:raw.length, raw:integrity(raw), gzip:integrity(gzip)}
}
async function modelData(path, compressed = typeof DecompressionStream === 'function') {
  const {length, raw, gzip} = models[path]
  const url = compressed ? path+'.gz' : path
  const response = await fetch(url, {integrity:compressed ? gzip : raw})
  if (!response.ok) throw Error(url+' '+response.status)
  const body = compressed ? new Response(response.body.pipeThrough(new DecompressionStream('gzip'))) : response
  const data = await body.arrayBuffer()
  if (data.byteLength !== length) throw Error('Invalid length for '+url)
  return data
}
generated.set('model-data.js', 'const models = '+JSON.stringify(models,null,2)+'\nexport '+modelData+'\n')

for(const dest of generated.keys()){
  if(files.has(dest))throw Error('Duplicate output '+dest)
  files.set(dest,dest)
}
// Run the same classic script as the homepage, without browser globals.
const homepage = {}
runInNewContext(readFileSync(files.get('built.js'), 'utf8'), homepage, {filename:'built.js'})
const collection = homepage.projectLists()
const out = resolve('dist')
rmSync(out, {recursive:true, force:true})
for (const [dest, src] of files) {
  const path = join(out, dest)
  mkdirSync(dirname(path), {recursive:true})
  if (src.endsWith('.html')) {
    // Ship the complete player with the page, before any model code loads.
    const html = (generated.get(dest) ?? readFileSync(src, 'utf8')).replace(/<!-- player:(\w+) -->/g, (_, part) =>
      readFileSync('engine/interface/'+part+'.html', 'utf8').trim()
        .replace(/<i data-icon="(\w+)"><\/i>/g, (_, name) => '<i>'+icon(name)+'</i>'))
    writeFileSync(path, html
      .replace(/<!-- built:records -->\n?/, () => players.get(dest) ?? '')
      .replace('<!-- built:cards -->', () => collection.cards)
      .replace('<!-- built:planned -->', () => collection.planned)
      .replace('<!-- built:head -->', () => sharedHead(dest, html))
      .replaceAll('<!-- built:mark -->', inlineMark))
  } else if (generated.has(dest)) writeFileSync(path, generated.get(dest))
  else copyFileSync(src, path)
}
console.log('Built', files.size, 'files in dist/')
