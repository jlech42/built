// The homepage plays short, silent captures. The three WebGL worlds only
// load after a visitor follows a project link.
function highlights(){
  const shots=[...document.querySelectorAll('.shot')]
  const videos=shots.map(s=>s.querySelector('video'))
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const phone=matchMedia(shots[0].querySelector('source').media)
  const filename=i=>'reel/'+shots[i].dataset.film+(phone.matches?'-phone':'')
  const toggle=$('toggle'),browse=document.querySelector('.browse')
  const pause=icon('M7 5h3v14H7zM15 5h3v14h-3z','currentColor')
  const cues=[{project:0,year:1936},{project:1,year:1930},{project:6,year:1886}]
  const connection=navigator.connection
  const constrained=()=>connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType)
  let current=0,visible=false,wantsPlay=!media.matches&&!constrained()
  let attempt=0
  let posterReady=false
  const canRun=()=>posterReady&&wantsPlay&&visible&&!document.hidden&&!dialog.open
  const poster=i=>{
    if(i===0)return // The first frame is a responsive picture in the page.
    const frame=shots[i].querySelector('img')||new Image()
    const src=filename(i)+'.webp'
    if(frame.getAttribute('src')!==src){
      frame.alt=''
      frame.src=src
      shots[i].prepend(frame)
    }
  }
  function sync(){
    const video=videos[current]
    const ticket=++attempt
    const running=canRun()
    toggle.innerHTML=running?pause:play
    toggle.setAttribute('aria-label',running?'Pause highlights':'Play highlights')
    if(!running){video.pause();return}
    const src=filename(current)+'.mp4'
    if(video.getAttribute('src')!==src){
      video.classList.remove('playing')
      video.src=src
    }
    video.muted=true
    video.play().catch(()=>{
      if(ticket!==attempt)return
      // Autoplay can be unavailable, e.g. in Low Power Mode.
      wantsPlay=false
      sync()
    })
  }
  function select(index){
    videos[current].pause()
    current=index
    poster(index)
    const video=videos[index]
    if(video.readyState>0)video.currentTime=0
    video.classList.remove('playing')
    shots.forEach((shot,i)=>{
      shot.classList.toggle('active',i===index)
      const button=$('reel-nav').children[i]
      button.setAttribute('aria-pressed',i===index)
      button.style.setProperty('--played','0%')
    })
    const {project,year}=cues[index]
    browse.href=$('scene').href=pageFor(project)
    browse.textContent='Rewind the '+name(project)
    $('scene').innerHTML='<cite>'+name(project)+'</cite><span>'+year+'</span>'
    sync()
  }
  videos.forEach((video,i)=>{
    const button=document.createElement('button')
    button.setAttribute('aria-label','Show '+name(cues[i].project))
    button.title=name(cues[i].project)
    button.onclick=()=>{posterReady=true;select(i)}
    $('reel-nav').append(button)
    const next=(i+1)%videos.length
    video.onplaying=()=>video.classList.add('playing')
    video.ontimeupdate=()=>{
      if(current!==i||!video.duration)return
      const percent=100*video.currentTime/video.duration
      button.style.setProperty('--played',percent+'%')
      if(percent>70&&canRun())poster(next)
    }
    video.onended=()=>{if(current===i&&wantsPlay)select(next)}
  })
  toggle.onclick=()=>{
    wantsPlay=!canRun()
    posterReady=true
    sync()
  }
  select(0)
  // Give the responsive poster a paint before autoplay competes for bandwidth.
  // Direct controls can start immediately, even if the image fails or stalls.
  shots[0].querySelector('img').decode().catch(()=>{}).then(()=>{
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      posterReady=true
      sync()
    }))
  })
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.05
    sync()
  },{threshold:.05}).observe($('hero'))
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']})
  document.addEventListener('visibilitychange',sync)
  phone.addEventListener('change',()=>{
    poster(current)
    const video=videos[current]
    if(video.hasAttribute('src')){
      video.classList.remove('playing')
      video.removeAttribute('src')
      video.load()
    }
    sync()
  })
  media.addEventListener('change',()=>{if(media.matches){wantsPlay=false;sync()}})
  let limited=constrained()
  connection?.addEventListener?.('change',()=>{
    const next=constrained()
    if(next&&!limited){wantsPlay=false;sync()}
    limited=next
  })
}

// Dates and camera matches come from the archives in each reconstruction.
// Both layers fill the same frame so resizing never skews one against the other.
function archive(){
  const photos=[
    {project:0,date:'May 19, 1936',photo:'archive3.jpg',model:'reel/span.webp',
     record:'golden-gate-cables',split:54,note:$('note').textContent,credit:'National Archives',url:'https://catalog.archives.gov/id/7455640'},
    {project:1,date:'June 9, 1930',photo:'empire-state/archive/june.jpg',model:'empire-state/archive/june-model.webp',
     record:'empire-state-june',split:52,note:'Find the front corner of the low roof. How many floors can you count above it?',credit:'Knickerbocker (attributed) · The Architectural Forum',url:'https://www.usmodernist.org/AF/AF-1930-08-2.pdf#page=53'},
    {project:6,date:'1881–83',photo:'statue-of-liberty/14921.jpg',model:'statue-of-liberty/view14921.webp',
     record:'statue-of-liberty-robe',split:48,note:'Use the scaffold posts to line up the two views. Where does the copper robe end?',credit:'Pierre Petit · Library of Congress',url:'https://www.loc.gov/pictures/item/2020634765/'}
  ]
  const frame=$('compare'),range=$('divider')
  function slide(){
    const x=Number(range.value)
    frame.style.setProperty('--split',x+'%')
    frame.querySelector('.original').hidden=x*frame.clientWidth/100<127
    frame.querySelector('.rendering').hidden=(100-x)*frame.clientWidth/100<110
    range.setAttribute('aria-valuetext',x+'% photograph, '+(100-x)+'% reconstruction')
  }
  let selection=0
  async function choose(index,initial=false){
    const request=++selection
    const p=photos[index]
    for(const [i,button] of [...$('plates').children].entries())button.setAttribute('aria-pressed',i===index)
    $('bridge-link').hidden=p.project!==0
    range.disabled=true
    frame.classList.remove('single')
    const print=$('print'),model=$('model')
    // Never put a new photograph over the previous model during a switch.
    print.hidden=model.hidden=true
    print.src=initial?print.dataset.src:p.photo
    model.src=initial?model.dataset.src:p.model
    model.alt=name(p.project)+' reconstruction'
    $('record').href=p.record+'.html'
    $('record').setAttribute('aria-label','Full record and photograph of the '+name(p.project)+', '+p.date)
    print.alt=name(p.project)+', '+p.date
    $('note').textContent=p.note
    $('credit').href=p.url
    $('credit').textContent=p.credit
    range.value=p.split
    slide()
    const results=await Promise.allSettled([print.decode(),model.decode()])
    if(request!==selection)return
    const [photoOK,modelOK]=results.map(r=>r.status==='fulfilled')
    print.hidden=!photoOK
    model.hidden=!modelOK
    if(photoOK&&modelOK)range.disabled=false
    else{
      frame.classList.add('single')
      range.value=photoOK?100:0
      slide()
      if(!photoOK&&!modelOK){
        frame.querySelector('.rendering').hidden=true
        $('note').textContent='Images unavailable. Open the record to inspect the photograph.'
      }
    }
  }
  photos.forEach((p,i)=>{
    const button=document.createElement('button')
    button.innerHTML='<span>'+name(p.project)+'</span><small>'+p.date+'</small>'
    button.setAttribute('aria-pressed',i===0)
    button.onclick=()=>choose(i)
    $('plates').append(button)
  })
  range.oninput=slide
  new ResizeObserver(slide).observe(frame)
  approach(frame,()=>{if(!selection)choose(0,true)})
}

function approach(element,load){
  const observer=new IntersectionObserver(entries=>{
    if(!entries.some(entry=>entry.isIntersecting))return
    observer.disconnect()
    load()
  },{rootMargin:'320px 0px'})
  observer.observe(element)
}
highlights()
archive()
for(const template of document.querySelectorAll('#cards template')){
  approach(template.parentElement,()=>template.replaceWith(template.content))
}
