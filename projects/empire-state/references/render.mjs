// Optional offline renders. Run a current build with node --run start, then
// use --stills, --movie and/or a clip (start inclusive, end exclusive):
// node projects/empire-state/references/render.mjs --clip 90,106 --scan
// Optional defaults: --size 1920x1080 --fps 30 --out clips/empire-90-106.mp4
// --scan applies only to the clip. Requires Chrome and playwright or playwright-core.
// Clips use FFMPEG or ffmpeg on PATH, then macOS Swift if needed. Allow temp
// space for one PNG per frame. These tools are not site dependencies.
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtemp,writeFile,readFile,copyFile,rm,mkdir,realpath,rename,stat} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {dirname,join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {pipeline} from 'node:stream/promises'
import {moments} from '../cinematography/moments.js'
import {clock} from '../construction/timeline.js'

const {values}=parseArgs({options:{
  stills:{type:'boolean'},movie:{type:'boolean'},scan:{type:'boolean'},
  clip:{type:'string'},out:{type:'string'},size:{type:'string',default:'1920x1080'},
  fps:{type:'string',default:'30'}
}})
const {stills,movie,scan}=values
if(!stills&&!movie&&values.clip===undefined)throw Error('Choose --stills, --movie and/or --clip a,b')
const clip=values.clip===undefined?null:await clipOptions(values)
const require=createRequire(import.meta.url)
let chromium
try{chromium=require('playwright').chromium}
catch(error){
  if(error.code!=='MODULE_NOT_FOUND')throw error
  chromium=require('playwright-core').chromium
}
const url='http://127.0.0.1:'+(Number(process.env.PORT)||8768)+'/empire-state-render.html'
const destination=new URL('../public/empire-state/',import.meta.url)
const browser=await chromium.launch({headless:true,channel:'chrome'})
try{
  if(clip)await render(scan,capture=>exportClip(capture,clip))
  if(stills||movie)await render(false,references)
}finally{await browser.close()}

async function render(useScan,run){
  const renderURL=url+(useScan?'?scan=1':'')
  const page=await browser.newPage()
  await page.route(renderURL,route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><link rel="icon" href="data:,"><canvas></canvas>'}))
  await page.goto(renderURL)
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
  if(useScan){
    try{
      await page.waitForFunction(()=>!!globalThis.__scan,null,{timeout:30000})
    }catch(cause){
      throw Error('Scan material unavailable within 30 s. Check /empire-state/scan/ in the running build.',{cause:error||cause})
    }
  }
  const capture=async options=>{
    const data=await page.evaluate(args=>window.capture(args),options)
    if(error)throw error
    if(!data)throw Error('Empty frame')
    return Buffer.from(data,'base64')
  }
  await run(capture)
  await page.close()
}

async function references(capture){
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
}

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

async function clipOptions({clip,size,fps,out}){
  const [start,end]=clip.split(',').map(Number)
  if(!/^\d*\.?\d+,\d*\.?\d+$/.test(clip)||!(start<end&&end<=clock.duration))
    throw Error('Use --clip a,b with 0 <= a < b <= '+clock.duration)
  const [width,height]=size.split('x').map(Number)
  if(!/^\d+x\d+$/.test(size)||![width,height].every(n=>Number.isSafeInteger(n)&&n>0&&n%2===0))
    throw Error('Use --size WIDTHxHEIGHT with positive even dimensions')
  fps=Number(fps)
  if(!Number.isSafeInteger(fps)||fps<=0||fps>2147483647)throw Error('Use a positive integer --fps')
  const root=fileURLToPath(new URL('../../../',import.meta.url))
  const file=resolve(root,out??`clips/empire-${start}-${end}.mp4`)
  if(!/\.mp4$/i.test(file))throw Error('--out must end in .mp4')
  // Check both the requested directory and its real location through symlinks.
  const check=dir=>{
    if(dir.split(sep).some(part=>/^(public|dist)$/i.test(part)))
      throw Error('Cannot save clips under public/ or dist/')
  }
  check(dirname(file))
  await mkdir(dirname(file),{recursive:true})
  check(await realpath(dirname(file)))
  return {start,end,width,height,fps,file}
}

async function encode(command,args,frames){
  const child=spawn(command,args,{stdio:[frames?'pipe':'ignore','inherit','inherit']})
  const closed=once(child,'close')
  const [[code,signal]]=await Promise.all([closed,frames&&pipeline(frames,child.stdin)])
  if(code!==0)throw Error(command+' exited with '+(signal||code))
}

async function exportClip(capture,{start,end,width,height,fps,file}){
  const work=await mkdtemp(join(tmpdir(),'built-empire-clip-'))
  const png=i=>join(work,i+'.png')
  let count=0
  try{
    while(start+count/fps<end){
      const seconds=start+count/fps
      await writeFile(png(count),await capture({seconds,width,height,type:'png'}))
      count++
      if(count%fps===0)console.log('Rendered',count/fps,'s')
    }
    // Keep a complete sequence for recovery even if ffmpeg fails mid-stream.
    async function* frames(){
      for(let i=0;i<count;i++)yield await readFile(png(i))
    }
    let output=join(work,'ffmpeg.mp4')
    try{
      await encode(process.env.FFMPEG||'ffmpeg',[
        '-nostdin','-loglevel','error','-f','image2pipe','-framerate',String(fps),
        '-vcodec','png','-i','-','-an','-c:v','libx264','-profile:v','high',
        '-preset','slow','-crf','16','-g',String(2*fps),'-sc_threshold','0',
        '-vf','scale=out_color_matrix=bt709','-pix_fmt','yuv420p','-movflags','+faststart',
        '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',output
      ],frames())
      if(!(await stat(output)).size)throw Error('Empty ffmpeg output')
    }catch(error){
      console.warn('ffmpeg failed:',error.message)
      if(process.platform!=='darwin')throw error
      console.log('Encoding with AVFoundation')
      output=join(work,'swift.mp4')
      const script=fileURLToPath(new URL('./encode.swift',import.meta.url))
      await encode('/usr/bin/swift',['-module-cache-path',join(work,'cache'),script,
        work,width,height,fps,count,output].map(String))
    }
    const {size}=await stat(output)
    if(!size)throw Error('Empty MP4')
    // Rename a sibling file so an existing output symlink is never followed.
    const staging=await mkdtemp(join(dirname(file),'.empire-'))
    try{
      const staged=join(staging,'clip.mp4')
      await copyFile(output,staged)
      await rename(staged,file)
    }finally{await rm(staging,{recursive:true,force:true})}
    console.log('Saved',file,size,'bytes')
  }catch(error){
    console.error('Frames kept in',work)
    throw error
  }
  await rm(work,{recursive:true,force:true})
}
