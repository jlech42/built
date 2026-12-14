// Run from the repository root after building. Only the two additional
// comparisons are written. The shared frame harness renders at source size.
import {chromium} from 'playwright-core'
import {createHash} from 'node:crypto'
import {writeFile} from 'node:fs/promises'
import {views} from '../cinematography/archive.js'

const browser=await chromium.launch({
  headless:true,
  args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
})
try {
  const page=await browser.newPage({viewport:{width:1440,height:960}})
  // Serve the build and the existing harness from one local origin.
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!=='http://127.0.0.1')return route.abort()
    const path=url.pathname==='/liberty-frames.html'?'tests/liberty-frames.html':'dist'+url.pathname
    return route.fulfill({path})
  })
  await page.goto('http://127.0.0.1/liberty-frames.html')
  await page.waitForFunction(()=>/^(PASS|FAIL)/.test(document.querySelector('output').textContent),null,{timeout:180000})
  const status=await page.locator('output').textContent()
  if(status!=='PASS')throw Error(status)
  const files=[]
  for(const {id,width,height} of views.filter(v=>['3a53267',12641].includes(v.id))){
    const file='view'+id+'.webp'
    const result=await page.locator('a[download="'+file+'"] img').evaluate(img=>({
      width:img.naturalWidth,height:img.naturalHeight,src:img.src
    }))
    if(result.width!==width||result.height!==height||!result.src.startsWith('data:image/webp;base64,'))
      throw Error('Check render size and format for '+file)
    files.push([file,Buffer.from(result.src.split(',')[1],'base64')])
  }
  for(const [file,bytes] of files){
    await writeFile(new URL('../public/statue-of-liberty/'+file,import.meta.url),bytes)
    console.log(file,bytes.length,'bytes')
  }
  const sums=files.map(([file,data])=>createHash('sha256').update(data).digest('hex')+'  '+file)
  await writeFile(new URL('views.sha256',import.meta.url),sums.join('\n')+'\n')
} finally {
  await browser.close()
}
