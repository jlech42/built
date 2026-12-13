import {copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {icon} from '../engine/interface/icons.js'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
// Keep module paths intact. Each public/ subtree mounts at the site root.
const files = new Map()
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
for (const root of ['website','engine','library','projects']) collect(root)
const out = resolve('dist')
rmSync(out, {recursive:true, force:true})
for (const [dest, src] of files) {
  const path = join(out, dest)
  mkdirSync(dirname(path), {recursive:true})
  if (src.endsWith('.html')) {
    // Ship the complete player with the page, before any model code loads.
    const html = readFileSync(src, 'utf8').replace(/<!-- player:(\w+) -->/g, (_, part) =>
      readFileSync('engine/interface/'+part+'.html', 'utf8').trim()
        .replace(/<i data-icon="(\w+)"><\/i>/g, (_, name) => '<i>'+icon(name)+'</i>'))
    writeFileSync(path, html)
  } else copyFileSync(src, path)
}
console.log('Built', files.size, 'files in dist/')
