import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, writeFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { chromium } from 'playwright-core'

const all = ['browser', 'player', 'liberty', 'empire-walkthrough', 'chapter-frames', 'liberty-frames']
// Name pages to run a subset: node tests/browse.mjs liberty chapter-frames
const pages = process.argv.slice(2)
if (!pages.length) pages.push(...all)
for (const name of pages) if (!all.includes(name)) throw Error('Unknown walkthrough: ' + name)
const results = 'browser-results'

async function walkthrough(browser, base, name) {
  const file = name + '.html'
  // player.html exercises all three reconstructions sequentially under SwiftShader.
  const timeout = name === 'player' ? 600_000 : 180_000
  const log = []
  let page
  try {
    page = await browser.newPage({ viewport: { width: 1440, height: 960 } })
    page.on('console', message => log.push(message.type() + ' ' + message.text()))
    page.on('requestfailed', request => log.push(request.url() + ' ' + request.failure().errorText))
    page.on('response', response => {
      if (response.status() >= 400) log.push(response.status() + ' ' + response.url())
    })
    // Only the harness is virtual. Its relative URLs resolve at the build root.
    await page.route(base + file, route => route.fulfill({ path: 'tests/' + file }))
    const error = new Promise((_, reject) => {
      page.on('pageerror', reject)
      page.on('crash', () => reject(Error('Chromium page crashed')))
    })
    await Promise.race([
      error,
      (async () => {
        await page.goto(base + file, { waitUntil: 'commit' })
        const result = await page.waitForFunction(() => {
          const text = document.querySelector('body > output')?.textContent
          return /^(PASS|FAIL)\b/.test(text) && text
        }, null, { timeout, polling: 200 })
        const text = await result.jsonValue()
        if (text.startsWith('FAIL')) throw Error(text.slice(4).trim() || 'Assertion failed')
      })()
    ])
    console.log('PASS ' + file)
  } catch (error) {
    process.exitCode = 1
    // An uncaught exception (including one in the iframe) can win the race
    // with the output poll. Keep the step in both the report and screenshot.
    const failure = await page?.evaluate(message => {
      const output = document.querySelector('body > output')
      if (!output) return
      if (!output.textContent.startsWith('FAIL')) {
        const step = output.textContent.replace(/^Checking /, '')
        output.textContent = 'FAIL ' + step + ' — ' + message
      }
      return output.textContent
    }, error.message).catch(() => null)
    console.error('FAIL ' + file + ' — ' + (failure?.slice(5) || error.message).replace(/\s+/g, ' '))
    await mkdir(results, { recursive: true })
    log.push(error.stack)
    await writeFile(results + '/' + name + '.log', log.join('\n'))
    await page?.screenshot({ path: results + '/' + name + '.png', timeout: 10_000 })
      .catch(err => console.error('Screenshot unavailable:', err.message))
  } finally {
    await page?.close().catch(() => {})
  }
}

execFileSync(process.execPath, ['--run', 'build'], { stdio: 'inherit' })
const server = spawn('python3', ['scripts/serve.py'], {
  env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'pipe']
})
// Keep Python diagnostics but omit routine request lines from the CI summary.
createInterface({ input: server.stderr }).on('line', line => {
  if (!line.startsWith('127.0.0.1 - - ')) console.error(line)
})
let browser
try {
  const lines = createInterface({ input: server.stdout })
  const [line] = await Promise.race([
    once(lines, 'line', { signal: AbortSignal.timeout(10_000) }),
    once(server, 'exit').then(([code]) => { throw Error('Preview server exited with ' + code) })
  ])
  const base = line.match(/^BUILT at (http:\/\/127\.0\.0\.1:\d+\/)$/)?.[1]
  if (!base) throw Error('Unexpected preview address: ' + line)
  browser = await chromium.launch({
    headless: true,
    args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
  })
  for (const name of pages) await walkthrough(browser, base, name)
} finally {
  server.kill()
  await browser?.close()
}
