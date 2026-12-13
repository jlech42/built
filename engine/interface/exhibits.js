import {$,pad,recordLink,timecode} from './ui.js'
import {icon} from './icons.js'
import {gallery} from '../archive/gallery.js'

const shortcuts=[
  ['Play or pause','Space / K'],['Step half a second','← / →'],
  ['Jump chapters','Shift + ← / →'],['Title or end','Home / End'],
  ['Chapters or archive','C / A'],['Toggle sound','M'],
  ['Hide or show controls','H'],['Fullscreen','F'],['Close a panel','Esc']
]
const help='<h4>Controls</h4><p>During playback, move the pointer or press Tab to show the controls. Tap the scene to pause or resume. Press H to hide the captions too.</p>'+
  '<p>Scroll or swipe up to move forward and down to rewind. Drag the timeline to stop at a date. Use the camera menu to change views without changing the date.</p>'+
  '<dl>'+shortcuts.map(([name,key])=>'<dt>'+name+'</dt><dd>'+key+'</dd>').join('')+'</dl>'
const sources='<button class="backLink" data-panel="sources">Sources and credits <i>'+icon('arrowRight')+'</i></button>'
const title='<button class="backLink" data-home><i>'+icon('arrowLeft')+'</i>Back to title</button>'

function currentShot(c,state){
  return !state.intro&&state.mode==='story'&&c.shots?.find(s=>state.p>=s.p&&state.p<s.end)
}

function chapterList(project,state){
  const {chapters,duration,study=''}=project
  return chapters.map((c,i)=>{
    const active=!state.intro&&state.index===i
    const shot=active&&currentShot(c,state)
    const row='<button class="chapter" data-chapter="'+i+'"'+(active&&!shot?' aria-current="step"':'')+'>'+
      '<img width="98" height="63" loading="lazy" alt="" src="'+c.image+'">'+
      '<span><small>'+pad(i+1)+' &nbsp; · &nbsp; '+c.date+'</small>'+c.name+'</span>'+
      '<time>'+timecode(duration*c.p)+'</time></button>'
    const shots=(c.shots||[]).map(s=>'<button class="shot" data-scene="'+s.key+'"'+
      (s===shot?' aria-current="step"':'')+'><i>'+icon('play')+'</i>'+s.name+
      '<time>'+timecode(s.p*duration)+'</time></button>').join('')
    return '<div class="entry">'+row+shots+'</div>'
  }).join('')+study+(state.intro?'':title)
}

// Reuse the loaded essay. Rebuilding its images can shrink the scroll range
// until they load, clamping the restored offset to zero.
export function rememberReading(sheet,article,heading,back){
  const essay=article.firstElementChild,offset=sheet.scrollTop,title=heading.textContent
  back.setAttribute('aria-label','Back to '+title)
  return ()=>{
    back.hidden=true
    heading.textContent=title
    article.replaceChildren(essay)
    sheet.scrollTop=offset
    article.querySelector('[data-panel="sources"]').focus({preventScroll:true})
  }
}

export function exhibits(project,actions){
  const {about,notes,chapters}=project
  const {pause,position,home,jump}=actions
  const sheet=$('sheet'),article=$('sheetContent')
  const archive=gallery(project.archive,actions)
  const back=$('backToReading'),heading=$('sheetTitle')
  const titles={chapters:'Chapters',about:'About',notes:'Field notes',sources:'Sources and credits'}
  function open(panel){
    const state=position()
    if(panel==='archive')return archive.show(project.archive.first(state))
    pause()
    const i=state.index
    back.onclick=panel==='sources'?rememberReading(sheet,article,heading,back):null
    back.hidden=panel!=='sources'
    heading.textContent=titles[panel]
    if(panel==='chapters')article.innerHTML=chapterList(project,state)
    else{
      let text
      if(panel==='about')text=about+sources+help+
        '<button class="backLink" data-keys>Single-key shortcuts '+($('stage').hasAttribute('data-quiet')?'off':'on')+'</button>'
      if(panel==='sources')text=project.sources
      if(panel==='notes')text='<small>Chapter '+pad(i+1)+' &nbsp; / &nbsp; '+chapters[i].name+'</small>'+
        recordLink('scene-'+currentShot(chapters[i],state)?.key)+notes(i)+sources
      article.innerHTML='<div class="essay">'+text+'</div>'
    }
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=0
    $(panel==='sources'?'backToReading':'close').focus({preventScroll:true})
    const current=article.querySelector('[aria-current="step"]')
    if(current&&current.getBoundingClientRect().bottom>sheet.clientHeight){
      sheet.scrollTop=current.offsetTop-(sheet.clientHeight-current.offsetHeight)/2
    }
  }
  $('close').onclick=()=>sheet.close()
  sheet.onclick=e=>{
    if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()
  }
  for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>open(b.dataset.panel)
  article.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const {chapter,scene,panel,print,location,camera}=b.dataset
    if(b.hasAttribute('data-keys')){
      b.textContent='Single-key shortcuts '+($('stage').toggleAttribute('data-quiet')?'off':'on')
      return
    }
    if(print)return archive.show(print)
    if(panel)return open(panel)
    sheet.close()
    if(b.hasAttribute('data-home'))home()
    else if(chapter!==undefined)jump(chapters[chapter].p)
    else if(scene)jump(chapters.flatMap(c=>c.shots||[]).find(s=>s.key===scene).p)
    else if(location)jump(Number(location),camera)
  }
  return {open,item:archive.show,paint:archive.paint}
}
