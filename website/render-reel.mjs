// Optional offline export from a freshly built local site. See website/README.md.
// No renderer, Playwright or video encoder is loaded by the homepage.
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {mkdtemp,copyFile,mkdir,rm,readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {previews} from './reel-previews.mjs'
import {frameRate,frameCount,shot} from './reel-shots.mjs'

const require=createRequire(import.meta.url)
const {chromium}=require('playwright')
const sharp=require('sharp')
const ffmpeg=process.env.FFMPEG||'ffmpeg'
const origin='http://127.0.0.1:'+(Number(process.env.PORT)||8768)
const dest=fileURLToPath(new URL('./public/reel/',import.meta.url))
const stills=process.argv.includes('--stills'),film=process.argv.includes('--film')
if(!stills&&!film)throw Error('Choose --stills, --film or both')
const w=1870,h=880
const only=process.argv.find(arg=>arg.startsWith('--only='))?.slice(7)
// The portrait framing is the same view, cropped before encoding for phones.
const projects=[
 {id:'es',key:'iron',left:898,cover:{t:84}},
 {id:'gg',key:'bridge',left:932,cover:{lift:20.6}},
 {id:'lib',key:'copper',left:770,cropWidth:1100,cover:{t:134.9,match:{width:1480,shot:[0,78,0,32,.54,-4],lens:34,offset:-.018}}}
].filter(project=>only===undefined||only===project.key)
if(!projects.length)throw Error('Choose --only=iron, --only=bridge or --only=copper')

async function start(page,k,w,h){
 await page.goto(origin+'/capture.html')
 await page.evaluate(async({k,w,h})=>{
  const el=document.getElementById('world')
  el.style.width=w+'px';el.style.height=h+'px'
  if(k==='gg'){
    const m=await import('/projects/golden-gate/models/world.js')
    const {pos,month,duration,liftStart}=await import('/projects/golden-gate/construction/timeline.js')
    const {cameras}=await import('/projects/golden-gate/cinematography/cameras.js')
    await m.ready
    window.render=({t,mode=0,lift,match=null})=>{
      m.draw(lift!=null?month(pos(liftStart)+lift/duration):t,mode,false,match===null?null:cameras[match])
      return el.querySelector('canvas')
    }
  }else{
    const cv=document.createElement('canvas')
    cv.style.cssText='width:'+w+'px;height:'+h+'px'
    el.append(cv)
    const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:k==='lib'})
    if(k==='es'){
      const {world}=await import('/projects/empire-state/models/world.js')
      const {cameraFor}=await import('/projects/empire-state/cinematography/director.js')
      const {clock,timeAt}=await import('/projects/empire-state/construction/timeline.js')
      const scene=world(cv,gl);scene.resize(w,h)
      window.render=({t,mode,pose})=>{
        const time=timeAt(t/clock.duration)
        const cam=cameraFor(time,w/h,mode)
        scene.draw(time,{...cam,...pose})
        return cv
      }
    }else{
      const {world}=await import('/projects/statue-of-liberty/models/world.js')
      const draw=await world(cv)
      const {clock}=await import('/projects/statue-of-liberty/construction/sequence.js')
      window.render=({t,intro=false,angle=0,cut=false,zoom=1,match})=>{
       draw(t/clock.duration,intro,angle,cut,zoom,match)
       return cv
      }
    }
  }
  window.snap=q=>render(typeof q==='number'?{t:q}:q).toDataURL('image/jpeg',.968).split(',')[1]
 },{k,w,h})
}

async function grab(page,q){
  return Buffer.from(await page.evaluate(q=>snap(q),q),'base64')
}

async function record(page,{id,key,left,cropWidth=800},out){
  await start(page,id,w,h)
  const fps=frameRate(key),frames=frameCount(key)
  // Liberty plays as a single uncut orbit. Avoid refreshing the fine copper
  // texture with a new keyframe every two seconds in the middle of the shot.
  const gop=key==='copper'?frames:2*fps
  const scale='scale='+w+':'+h+':in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p'
  function stream(file,rate,buffer,filter){
    return ['-map','0:v','-vf',filter,'-an','-c:v','libx264','-preset',key==='copper'?'slow':'medium','-crf','20',
      '-maxrate',rate,'-bufsize',buffer,'-threads','4','-movflags','+faststart','-g',String(gop),
      '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',join(out,file+'.mp4')]
  }
  const proc=spawn(ffmpeg,['-loglevel','error','-nostdin','-y','-f','image2pipe','-framerate',String(fps),
    '-vcodec','mjpeg','-i','pipe:0',...stream(key,'3200k','5100k',scale),
    ...stream(key+'-phone','1250k','1800k',scale+',crop='+cropWidth+':'+h+':'+left+':0')],{stdio:['pipe','ignore','inherit']})
  const done=once(proc,'close')
  try{
    for(let i=0;i<frames;i++){
      const frame=await grab(page,shot(key,i/(frames-1)))
      if(i===0){
        const first=sharp(frame).resize(w,h)
        await first.clone().webp({quality:89}).toFile(join(out,key+'.webp'))
        // Keep the opening poster within the homepage portrait load budget.
        const phoneOptions=key==='bridge'?{quality:78,effort:6}:{quality:88}
        await first.extract({left,top:0,width:cropWidth,height:h}).webp(phoneOptions).toFile(join(out,key+'-phone.webp'))
      }
      if(!proc.stdin.write(frame))await once(proc.stdin,'drain')
    }
  }finally{proc.stdin.end()}
  if((await done)[0]!==0)throw Error('Encoding failed for '+key)
}

async function pictures(page,{id,key,cover},out){
  await start(page,id,1480,1024)
  const poster=await grab(page,cover)
  await sharp(poster).resize(1200,830).webp({quality:88}).toFile(join(out,key+'-card.webp'))
  if(id==='gg'){
    // The other two archives already provide matching stills.
    const {photos}=await import('../projects/golden-gate/research/history.js')
    const ref=photos.find(p=>p.id===3)
    await start(page,id,1500,Math.round(1500/ref.ratio))
    const view=await grab(page,{t:ref.t,match:ref.id})
    await sharp(view).webp({quality:90}).toFile(join(out,'span.webp'))
  }
  await previews(out,key)
}

const browser=await chromium.launch({headless:true,channel:'chrome',args:['--enable-unsafe-swiftshader']})
const temp=await mkdtemp(join(tmpdir(),'built-reel-'))
try{
  const page=await browser.newPage({viewport:{width:1920,height:1080}})
  let error
  page.on('pageerror',e=>{error=e})
  page.on('console',msg=>{if(msg.type()==='error')error=new Error(msg.text())})
  await page.route(origin+'/capture.html',route=>route.fulfill({contentType:'text/html',
    body:'<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>body{margin:0}#world canvas{width:100%;height:100%}</style><div id="world"></div><svg id="guides"></svg>'}))
  for(const project of projects){
    if(stills)await pictures(page,project,temp)
    if(film)await record(page,project,temp)
    if(error)throw error
    console.log('Rendered',project.key)
  }
  await mkdir(dest,{recursive:true})
  for(const file of await readdir(temp))await copyFile(join(temp,file),join(dest,file))
}finally{
  await browser.close()
  await rm(temp,{recursive:true,force:true})
}
