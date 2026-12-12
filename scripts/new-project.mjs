import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const slug = process.argv[2]
if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
  throw Error('Supply a lowercase project slug such as eiffel-tower')
const root = fileURLToPath(new URL('../projects/'+slug+'/', import.meta.url))
const worksheet = readFileSync(new URL('../docs/worksheet.md', import.meta.url),'utf8')
mkdirSync(root) // Refuse to overwrite an existing project.
writeFileSync(join(root,'README.md'),worksheet.replace('PROJECT_SLUG',slug))
for (const dir of ['research','references','models','construction','cinematography',
  'materials','interface','public/'+slug]) {
  mkdirSync(join(root,dir),{recursive:true})
  writeFileSync(join(root,dir,'.gitkeep'),'')
}
console.log('Start with',join(root,'README.md'))
