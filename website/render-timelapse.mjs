// Offline Golden Gate export from the local site. See website/README.md.
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {mkdtemp,copyFile,mkdir,rm,stat,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {fps,frameCount,clipTime,shots,first,last} from './timelapse-shots.mjs'

const {values:{format,preview,software,out}}=parseArgs({options:{
 format:{type:'string',default:'both'},preview:{type:'boolean'},software:{type:'boolean'},out:{type:'string'}
}})
if(!['vertical','wide','both'].includes(format))throw Error('Choose --format=vertical, wide or both')
const require=createRequire(import.meta.url)
const {chromium}=require('playwright-core')
const origin='http://127.0.0.1:'+(Number(process.env.PORT)||8768)
const dest=out?resolve(out):fileURLToPath(new URL('../social/',import.meta.url))
const encoder=fileURLToPath(new URL('./encode.swift',import.meta.url))

async function start(page,w,h,match){
 await page.goto(origin+'/capture.html')
 await page.evaluate(async({w,h,match,preview,first,last})=>{
  const el=document.getElementById('world')
  el.style.width=w+'px';el.style.height=h+'px'
  const m=await import('/projects/golden-gate/models/world.js')
  const {beats}=await import('/projects/golden-gate/construction/timeline.js')
  await import('/projects/golden-gate/cinematography/cameras.js')
  if(first!==beats[0][0]||last!==beats.at(-1)[0])throw Error('Rebuild the site to refresh the timeline')
  if(!m.accelerated)throw Error('WebGL2 unavailable. Try --software')
  await m.ready
  for(const style of ['normal','italic']){
    const font=new FontFace('Instrument',style==='normal'?'url(/serif.ttf)':'url(/italic.ttf)',{style})
    document.fonts.add(await font.load())
  }
  const source=el.querySelector('canvas'),canvas=document.createElement('canvas')
  source.addEventListener('webglcontextlost',()=>{throw Error('Lost WebGL context')})
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d'),vertical=h>w
  const date=new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'})
  const scrim=ctx.createLinearGradient(0,vertical?h*.14:h,0,vertical?h*.32:h*.71)
  scrim.addColorStop(0,'rgba(10,19,26,.44)')
  scrim.addColorStop(1,'rgba(10,19,26,0)')
  const credit=ctx.createRadialGradient(245,1440,0,245,1440,270)
  credit.addColorStop(0,'rgba(10,19,26,.34)')
  credit.addColorStop(1,'rgba(10,19,26,0)')
  function text(label,size,x,y,align='left',style='normal'){
    ctx.font=style+' '+size+'px Instrument'
    ctx.textAlign=align
    ctx.fillText(label,x,y,w*.82)
  }
  window.snap=({month,phase})=>{
    m.draw(month,0,false,match)
    ctx.drawImage(source,0,0,w,h)
    ctx.fillStyle=scrim
    ctx.fillRect(0,0,w,h)
    if(vertical){
      ctx.fillStyle=credit
      ctx.fillRect(0,1170,515,540)
    }
    ctx.save()
    ctx.fillStyle='white'
    ctx.shadowColor='rgba(0,0,0,.78)'
    ctx.shadowBlur=14;ctx.shadowOffsetY=3
    const label=date.format(Date.UTC(1933,Math.floor(month),1))
    if(vertical){
      text('Golden Gate Bridge',46,w/2,306,'center')
      text(label,108,w/2,422,'center')
      if(phase==='rewind')text('Rewinding',48,w/2,492,'center','italic')
      text('builtbyhumans.world',40,w*.09,1450)
    }else{
      const x=w*.05,y=h*.95
      text('Golden Gate Bridge',38,x,y-104)
      text(label,94,x,y)
      if(phase==='rewind')text('Rewinding',42,x+ctx.measureText(label).width+36,y,'left','italic')
      text('builtbyhumans.world',38,w-x,y,'right')
    }
    ctx.restore()
    return (preview?canvas.toDataURL('image/jpeg',.9):canvas.toDataURL('image/png')).split(',')[1]
  }
 },{w,h,match,preview,first,last})
}

async function report(file){
 console.log(file,(await stat(file)).size,'bytes')
}

async function record(page,key,check){
 const [w,h]=key==='vertical'?[1080,1920]:[1920,1080]
 await start(page,w,h,shots[key])
 check()
 const count=preview?10:frameCount
 const temp=await mkdtemp(join(tmpdir(),'built-timelapse-'))
 try{
   let previous,frame
   for(let i=0;i<count;i++){
     const q=clipTime(preview?Math.round(i*(frameCount-1)/(count-1)):i)
     // draw skips identical dates and WebGL discards its buffer after presentation.
     if(q.month!==previous){
       frame=Buffer.from(await page.evaluate(q=>snap(q),q),'base64')
       previous=q.month
     }
     check()
     const file=preview?join(dest,'preview-'+key+'-'+String(i).padStart(2,'0')+'.jpg'):join(temp,i+'.png')
     await writeFile(file,frame)
     if(preview)await report(file)
     else if((i+1)%60===0)console.log(key,(i+1)+'/'+count)
   }
   if(preview)return
   const name='golden-gate-timelapse-'+key+'.mp4'
   const proc=spawn('swift',[encoder,temp,String(w),String(h),String(fps),String(count),join(temp,name)],{stdio:'inherit'})
   if((await once(proc,'close'))[0]!==0)throw Error('Encoding failed for '+key)
   check()
   await copyFile(join(temp,name),join(dest,name))
   await report(join(dest,name))
 }finally{await rm(temp,{recursive:true,force:true})}
}

await mkdir(dest,{recursive:true})
const browser=await chromium.launch({headless:true,channel:'chrome',args:software?['--enable-unsafe-swiftshader']:[]})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 let error
 page.on('pageerror',e=>{error=e})
 page.on('console',msg=>{if(msg.type()==='error')error=new Error(msg.text())})
 function check(){if(error)throw error}
 await page.route(origin+'/capture.html',route=>route.fulfill({contentType:'text/html',
   body:'<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>body{margin:0}#world canvas{width:100%;height:100%}</style><div id="world"></div><svg id="guides"></svg>'}))
 for(const key of format==='both'?Object.keys(shots):[format])await record(page,key,check)
 check()
}finally{await browser.close()}
