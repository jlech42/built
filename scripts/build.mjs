import {copyFileSync, mkdirSync, readdirSync, rmSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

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
  copyFileSync(src, path)
}
console.log('Built', files.size, 'files in dist/')
