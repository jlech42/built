import {mkdtempSync, mkdirSync, copyFileSync, readFileSync, rmSync, existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

const dir = mkdtempSync(join(tmpdir(),'built-starter-'))
try {
  for (const folder of ['projects','scripts','docs']) mkdirSync(join(dir,folder))
  for (const file of ['scripts/new-project.mjs','docs/worksheet.md']) copyFileSync(file,join(dir,file))
  const run = slug=>spawnSync(process.execPath,['scripts/new-project.mjs',slug],{cwd:dir}).status
  assert.equal(run('test-project'),0)
  const project = join(dir,'projects/test-project')
  assert.match(readFileSync(join(project,'README.md'),'utf8'),/^# test-project /)
  assert.ok(existsSync(join(project,'public/test-project')))
  assert.notEqual(run('test-project'),0)
  assert.notEqual(run('../invalid'),0)
  console.log('Passed project creation, duplicate and invalid slug checks')
} finally {
  rmSync(dir,{recursive:true,force:true})
}
