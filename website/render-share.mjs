// Optional offline export. The normal build only copies these finished assets.
import {createRequire} from 'node:module'
import {readFileSync, mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
const {chromium} = require('playwright')
const sharp = require('sharp')
const root = fileURLToPath(new URL('../', import.meta.url))
const output = root+'website/public/'
const mark = readFileSync(output+'built-by-humans-mark.svg', 'utf8')
const font = readFileSync(root+'library/fonts/public/serif.ttf').toString('base64')
const pictures = {
  'empire-state': 'projects/empire-state/public/empire-state/title.jpg',
  'golden-gate': 'website/public/reel/bridge.webp',
  'statue-of-liberty': 'website/public/reel/copper.webp',
  lift: 'projects/golden-gate/public/lift/poster.jpg'
}
function still(key, focus = 50) {
  const path = pictures[key]
  const data = readFileSync(root+path).toString('base64')
  const type = path.endsWith('.jpg') ? 'jpeg' : 'webp'
  return `<img style="object-position:${focus}% center" src="data:image/${type};base64,${data}">`
}

mkdirSync(output+'share', {recursive:true})
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage({viewport:{width:1200, height:630}})
  for (const key of ['collection', ...Object.keys(pictures)]) {
    const collection = key === 'collection'
    const artwork = collection
      ? still('empire-state', 76)+still('golden-gate', 86)+still('statue-of-liberty', 79)
      : still(key)
    await page.setContent(`<!doctype html><meta charset="utf-8">
      <style>
        @font-face{font-family:Instrument;src:url(data:font/ttf;base64,${font})}
        body{margin:0;display:flex;background:#182126;color:#f8f7f2}
        img{flex:1;min-width:0;height:100vh;object-fit:cover}
        footer{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;
          background:linear-gradient(transparent 34%,#08131b33 55%,#061019f5);
          padding-bottom:64px}
        /* Keep the entire wordmark inside a centered square thumbnail. */
        div{display:flex;align-items:center;font:normal ${collection ? 84 : 62}px/1 Instrument;
          letter-spacing:-.02em;gap:.36em}
        svg{width:.96em;height:.96em;transform:translateY(-.04em)}
      </style>${artwork}
      <footer><div>${mark.replace('#171715','currentColor')}Built by Humans</div></footer>`)
    await page.evaluate(async () => {
      await Promise.all([...document.images].map(image => image.decode()))
      await document.fonts.ready
      if (document.querySelector('div').offsetWidth > 610) throw Error('Wordmark exceeds square crop')
    })
    const preview = sharp(await page.screenshot())
    if (collection || key === 'statue-of-liberty') {
      // Keep the scan credit with the JPEG when it is shared without the page.
      preview.withExif({IFD0:{
        ImageDescription: 'Liberty adapted from Statue of Liberty 3D Scan by gomeasure3d (2019). Simplified, scaled, partitioned and rendered in copper.',
        Copyright: 'Scan https://zenodo.org/records/10307962 licensed under https://creativecommons.org/licenses/by/4.0/'
      }})
    }
    await preview.jpeg({quality:91, chromaSubsampling:'4:4:4'}).toFile(output+'share/'+key+'.jpg')
  }
} finally {
  await browser.close()
}

const arch = size => sharp(Buffer.from(mark), {density:576}).resize(size, size)
await arch(96).png().toFile(output+'favicon-96x96.png')
await arch(152).extend({top:14,bottom:14,left:14,right:14,background:'#f6f4ee'})
  .flatten({background:'#f6f4ee'}).png().toFile(output+'apple-touch-icon.png')
