import {setDivider} from '../../../engine/archive/divider.js'
import {clamp} from '../research/survey.js'
import {sources,prints} from '../research/archive.js'
import {chapters,chapterAt} from '../research/history.js'
import {day,dateLabel} from '../construction/timeline.js'
import {matches} from '../cinematography/photographs.js'
import {$,icon} from './icons.js'

const small=n=>String(n).padStart(2,'0')
const external=(url,text)=>'<a target="_blank" rel="noopener" href="'+url+'">'+text+'<i>'+icon('link')+'</i></a>'
const list=c=>'<button class="chapter" data-chapter="'+c.i+'">'+
  '<img width="91" height="59" alt="" src="empire-state/chapters/'+(c.i+1)+'.webp">'+
  '<span><small>'+small(c.i+1)+' &nbsp; · &nbsp; '+dateLabel(c.t,true)+'</small>'+c.name+'</span><i>'+icon('right')+'</i></button>'
const opening='<button class="backLink" data-action="title"><i>'+icon('left')+'</i>Back to the title</button>'
function notes(c){
  const photo=prints.find(i=>i.id===c.image)
  const checkpoint=c.i===4?726:c.i===5?903:null
  const guide=checkpoint?'<button class="backLink jumpGuide" data-level="'+checkpoint+'">'+icon('level')+
    'See the floors on '+dateLabel(day(checkpoint)).split(',')[0]+'</button>':''
  return '<div class="essay"><small>Chapter '+small(c.i+1)+' &nbsp; / &nbsp; '+c.name+'</small>'+
    '<h3>'+c.question+'</h3><p>'+c.one+'</p>'+
    '<button class="notePrint" data-print="'+photo.id+'"><img src="'+photo.src+'" alt="'+photo.name+'">'+
    '<span>View in archive <i>'+icon('right')+'</i></span></button><p>'+c.two+'</p>'+
    '<small>'+c.cite+'</small>'+guide+'<button class="backLink" data-action="sources">Read sources<i>'+icon('right')+'</i></button></div>'
}
const help=`
  <div class="essay">
    <small>New York City &nbsp; · &nbsp; 1930 – 1931</small>
    <h3>How do you build a tower with nowhere to put its parts?</h3>
    <p>For 410 days, the Empire State Building was a factory that kept moving upward. Ironworkers set the frame. Cars ran on tracks high above the street. By July, men near the ground were still working on stone while others were starting the 44th floor.</p>
    <p>Designed by Shreve, Lamb &amp; Harmon and built by Starrett Brothers &amp; Eken, the tower opened on May 1, 1931. This story begins on the official start date, March 17, 1930. Demolition of the Waldorf-Astoria and excavation had already begun.</p>
    <h4>Exploring the model</h4>
    <p>Scroll, drag the timeline, or swipe up and down to move through time. Pause at any point. The calendar slows down to show brief operations in detail.</p>
    <p>The <b>Floor guide</b> follows the leading crews. Choose <b>Whole building</b> or <b>Working floor</b> to rotate the live model by dragging sideways. <b>Steel frame</b> removes floors and exterior finishes. On devices without WebGL2, a recording of the story replaces the live camera and frame tools.</p>
    <dl><dt>Play or pause</dt><dd>Space</dd><dt>Move through time</dt><dd>← &nbsp; →</dd><dt>Jump chapters</dt><dd>Shift + ← / →</dd><dt>Start or end</dt><dd>Home / End</dd><dt>Chapters or archive</dt><dd>C / A</dd><dt>Hide controls</dt><dd>H</dd><dt>Toggle sound</dt><dd>M</dd><dt>Close a panel</dt><dd>Esc</dd></dl>
    <h4>Reading the evidence</h4>
    <p>The builders’ dated photographs, the architects’ plans and the published elevations anchor the timeline. Dates between records are interpolated. Watch how the open frame, metal trim and limestone rise at different rates.</p>
    <p>The model shows the original 1,250-foot tower. The later broadcast antenna is omitted. The frame, work platforms, setbacks and mast are simplified. The engineers’ documents refer to several roof and platform heights. Here, floor 86 is the outdoor deck at 1,050 feet.</p>
    <p>Camera positions are estimates fitted to the prints. Crew movements, hoist routes, floor-by-floor timing, surrounding city, sounds, weather and opening lights are illustrative. The workers are representative figures. The title image is an AI-generated illustration.</p>
    <button class="backLink" data-action="sources">Sources and credits <i>${icon('right')}</i></button>
  </div>`
const bibliography='<div class="essay"><p>The letters in the field notes refer to these records. Page numbers use the printed editions.</p>'+
  sources.map(([id,name,credit,url])=>external(url,'<span><small>'+id+'</small>'+name+'<em>'+credit+'</em></span>')).join('')+
  '<h4>Image credits</h4><p>Photographs and drawings published in 1930 are reproduced from <em>The Architectural Forum</em>, via USModernist and Wikimedia Commons. The archive credits each creator and links to its source. The Preus Museum identifies no known copyright restrictions on the two Hine studies. The Met image is CC0.</p>'+
  '<p>The two comparison views and chapter images were rendered from this reconstruction. The original prints retain their proportions. Drag the divider to see differences in the equipment, surrounding blocks and progress of individual crews.</p>'+
  '<h4>Sound</h4><p>Vintage traffic and riveting effects help recreate the climb from the street to the steelwork.</p>'+
  external('sound-credits.html','Sound credits')+'</div>'

export function exhibits({getTime,exitTitle,openDate,pause}){
  const sheet=$('sheet'),gallery=$('collection'),zoom=$('zoom'),paper=$('paper')
  let print=prints[1],magnification=1,fromNotes=false,pan
  function open(panel){
    pause()
    if(panel==='archive'){
      const i=chapterAt(getTime()).i
      item(i>=6?'october':'june')
      return
    }
    const c=chapterAt(getTime())
    const title={chapters:'Chapters',notes:'Field notes',about:'About',sources:'Sources'}[panel]
    $('sheetTitle').textContent=title
    $('sheetContent').innerHTML=panel==='chapters'?chapters.map(list).join('')+opening:
      panel==='notes'?notes(c):panel==='sources'?bibliography:help
    if(panel==='chapters'&&!document.body.classList.contains('title')){
      $('sheetContent').querySelectorAll('.chapter')[c.i].setAttribute('aria-current','step')
    }
    if(!sheet.open)sheet.showModal()
    sheet.scrollTop=0
    sheet.querySelector('.close').focus({preventScroll:true})
  }
  function fit(){
    if(!gallery.open)return
    const width=Math.min($('mount').clientWidth,$('mount').clientHeight*print.width/print.height)
    $('imageFrame').style.width=width+'px'
    $('imageFrame').style.height=width*print.height/print.width+'px'
  }
  new ResizeObserver(fit).observe($('mount'))
  function item(id){
    pause()
    if(!gallery.open){
      fromNotes=sheet.open
      if(fromNotes)sheet.close()
      gallery.showModal()
    }
    print=prints.find(p=>p.id===id)??prints[1]
    const {name,date,caption,credit,src,url,code,plan}=print
    const group=prints.filter(p=>p.plan===plan)
    const match=matches[print.id]
    $('guide').hidden=$('replica').hidden=!match
    $('print').src=src
    $('print').alt=name+' · '+date
    $('imageFrame').classList.toggle('matched',!!match)
    if(match){
      $('replica').src='empire-state/archive/'+print.id+'-model.webp'
      $('replica').alt='Reconstructed view on '+date
      setDivider($,50)
    }else $('replica').removeAttribute('src')
    $('count').textContent=small(group.indexOf(print)+1)+' / '+small(group.length)
    $('photos').setAttribute('aria-pressed',!plan)
    $('plans').setAttribute('aria-pressed',plan)
    $('description').innerHTML='<small>'+date+'</small><h3>'+name+'</h3><p>'+caption+'</p>'+
      (match?'<p class="instruction"><i>'+icon('compare')+'</i>Drag the divider to compare this photograph with an estimated camera match.</p>':'')+
      '<p class="credit">'+credit+'</p>'+external(url,'Original source')+
      (code?'<button class="backLink" data-date="'+code+'">See this day in the story<i>'+icon('right')+'</i></button>':'')
    $('wallText').scrollTop=0
    gallery.scrollTop=0
    fit()
  }
  function browse(dir){
    const group=prints.filter(p=>p.plan===print.plan)
    item(group[(group.indexOf(print)+dir+group.length)%group.length].id)
  }
  $('photos').onclick=()=>item('june')
  $('plans').onclick=()=>item('elevation')
  $('previousPrint').onclick=()=>browse(-1)
  $('nextPrint').onclick=()=>browse(1)
  const divider=$('divider')
  const move=e=>{
    const rect=$('imageFrame').getBoundingClientRect()
    setDivider($,(e.clientX-rect.left)/rect.width*100)
  }
  divider.oninput=()=>setDivider($,Number(divider.value))
  divider.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault()
    divider.focus({preventScroll:true})
    divider.setPointerCapture(e.pointerId);move(e)
  }
  divider.onpointermove=e=>{if(divider.hasPointerCapture(e.pointerId))move(e)}
  function enlarge(scale){
    const px=(paper.scrollLeft+paper.clientWidth/2)/paper.scrollWidth
    const py=(paper.scrollTop+paper.clientHeight/2)/paper.scrollHeight
    magnification=clamp(scale,1,5)
    const img=paper.querySelector('img')
    img.style.width=magnification*Math.min(paper.clientWidth,paper.clientHeight*print.width/print.height)+'px'
    img.style.aspectRatio=print.width+' / '+print.height
    paper.scrollLeft=paper.scrollWidth*px-paper.clientWidth/2
    paper.scrollTop=paper.scrollHeight*py-paper.clientHeight/2
    $('smaller').disabled=magnification===1
    $('larger').disabled=magnification===5
  }
  $('enlarge').onclick=()=>{
    paper.querySelector('img').src=print.src
    paper.querySelector('img').alt=print.name
    zoom.showModal()
    enlarge(1);enlarge(1.62)
  }
  $('smaller').onclick=()=>enlarge(magnification/1.48)
  $('larger').onclick=()=>enlarge(magnification*1.48)
  $('fit').onclick=()=>enlarge(1)
  paper.onpointerdown=e=>{
    if(e.pointerType==='touch'||e.button!==0)return
    e.preventDefault()
    pan={x:e.clientX+paper.scrollLeft,y:e.clientY+paper.scrollTop}
    paper.setPointerCapture(e.pointerId)
  }
  paper.onpointermove=e=>{if(pan){paper.scrollLeft=pan.x-e.clientX;paper.scrollTop=pan.y-e.clientY}}
  paper.onpointerup=paper.onpointercancel=()=>{pan=null}
  window.addEventListener('resize',()=>{if(zoom.open)enlarge(magnification)})
  document.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left)sheet.close()
    if(!b)return
    if(b.classList.contains('close')){b.closest('dialog').close();return}
    const {chapter,action,print:id,date,level}=b.dataset
    if(chapter!==undefined){sheet.close();openDate(chapters[chapter].t)}
    if(level){sheet.close();openDate(day(Number(level)),true)}
    if(action==='title'){sheet.close();exitTitle()}
    if(action==='sources')open('sources')
    if(id)item(id)
    if(date){fromNotes=false;gallery.close();openDate(day(Number(date)))}
  })
  gallery.addEventListener('close',()=>{
    if(fromNotes){fromNotes=false;open('notes')}
  })
  document.addEventListener('keydown',e=>{
    if(!gallery.open||zoom.open||e.target===divider)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      browse(e.key==='ArrowRight'?1:-1)
    }
  })
  return {open,item}
}
