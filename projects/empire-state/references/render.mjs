// Optional offline renders. Run a current build with node --run start, then
// use --stills, --movie or both. These tools are not site dependencies.
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,writeFile,copyFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {moments} from '../cinematography/moments.js'
import {clock} from '../construction/timeline.js'

const stills=process.argv.includes('--stills'),movie=process.argv.includes('--movie')
if(!stills&&!movie)throw Error('Choose --stills, --movie or both')
const {chromium}=createRequire(import.meta.url)('playwright')
const url='http://127.0.0.1:'+(Number(process.env.PORT)||8768)+'/empire-state-render.html'
const destination=new URL('../public/empire-state/',import.meta.url)
const browser=await chromium.launch({headless:true,channel:'chrome'})
try{
  const page=await browser.newPage()
  await page.route(url,route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(url)
  let error
  page.on('pageerror',e=>{error=e})
  page.on('console',msg=>{if(msg.type()==='error')error=new Error(msg.text())})
  await page.evaluate(async duration=>{
    const {world}=await import('./projects/empire-state/models/world.js')
    const {studyCamera}=await import('./projects/empire-state/cinematography/studies.js')
    const {momentAt}=await import('./projects/empire-state/cinematography/moments.js')
    const {cameraFor}=await import('./projects/empire-state/cinematography/director.js')
    const {matches}=await import('./projects/empire-state/cinematography/photographs.js')
    const {clock,day,timeAt}=await import('./projects/empire-state/construction/timeline.js')
    if(duration!==clock.duration)throw Error('Rebuild before rendering')
    const canvas=document.querySelector('canvas')
    const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true})
    if(!gl)throw Error('Export requires WebGL2')
    const scene=world(canvas,gl)
    window.capture=({seconds,width,height,photo,center,quality,type='webp'})=>{
      if(gl.isContextLost())throw Error('WebGL context lost')
      const match=photo&&matches[photo]
      const t=match?day(match.code):timeAt(seconds/duration)
      const pose=match||(photo?studyCamera(momentAt(seconds),width/height,true):cameraFor(t,width/height))
      if(center)pose.fx=pose.fy=.5
      if(width!==canvas.width||height!==canvas.height)scene.resize(width,height)
      scene.draw(t,pose,{survey:!!match})
      return canvas.toDataURL('image/'+type,quality).split(',')[1]
    }
  },clock.duration)
  const capture=async options=>{
    const data=await page.evaluate(args=>window.capture(args),options)
    if(error)throw error
    if(!data)throw Error('Empty frame')
    return Buffer.from(data,'base64')
  }
  if(stills){
    const write=async(name,args)=>{
      const data=await capture(args)
      await writeFile(new URL(name+'.webp',destination),data)
      console.log(name,data.length)
    }
    for(const [i,seconds] of [5,17.1,50,57,96.8,119,131.4,159,196.9].entries()){
      await write('chapters/'+(i+1),{seconds,width:304,height:195,center:true,quality:.89})
    }
    for(const {key,still,print} of moments){
      await write('archive/'+key+'-model',{photo:key,seconds:still,width:print.width,height:print.height,quality:.94})
    }
    await write('archive/june-model',{photo:'june',width:1310,height:1505,quality:.93})
    await write('archive/october-model',{photo:'october',width:1026,height:2242,quality:.93})
  }
  if(movie)await recording(capture)
}finally{await browser.close()}

async function recording(capture){
  const work=await mkdtemp(join(tmpdir(),'built-empire-'))
  const file=join(work,'fallback.mp4'),fps=15
  // Short keyframe intervals keep backwards scrubbing responsive. Audio
  // is mixed by the player in both versions, so this file is silent.
  const encoder=spawn(process.env.FFMPEG||'ffmpeg',[
    '-nostdin','-loglevel','error','-f','image2pipe','-framerate',String(fps),
    '-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-preset','medium','-crf','25',
    '-maxrate','855k','-bufsize','1650k','-g','18','-pix_fmt','yuv420p','-movflags','+faststart',
    '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',file
  ],{stdio:['pipe','inherit','inherit']})
  let failure
  encoder.stdin.on('error',e=>{failure=e})
  try{
    await once(encoder,'spawn')
    const closed=once(encoder,'close')
    for(let frame=0;frame<=clock.duration*fps;frame++){
      const bytes=await capture({seconds:frame/fps,width:1088,height:656,type:'jpeg',quality:.963})
      if(failure)throw failure
      if(!encoder.stdin.write(bytes))await once(encoder.stdin,'drain')
      if(frame%300===0)console.log('Frame',frame)
    }
    encoder.stdin.end()
    const [code]=await closed
    if(code!==0)throw Error('Encoder exited with '+code)
    await copyFile(file,new URL('fallback.mp4',destination))
    console.log('Saved fallback.mp4')
  }finally{
    if(encoder.exitCode===null)encoder.kill()
    await rm(work,{recursive:true,force:true})
  }
}
