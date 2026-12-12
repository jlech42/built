import {photos,sources} from '../research/history.js'
const archive=id=>photos.find(p=>p.id===id).url
const engineering=page=>sources.tower.replace('#page=41','#page='+page)
export const concepts=[
  ['01-fort-point','Circa 1933','Off Fort Point','Two observers look down on the temporary rail trestle. It carried crews and equipment out to the site of the south pier.',archive(1)],
  ['02-the-traveler','Spring 1935','The traveler','The steel platform between the legs supported two derricks. The crew raised the platform as the tower grew.',engineering(44)],
  ['03-the-lift','Spring 1935','The lift','A view from the receiving crew. The illustration shortens the section to show its open cells and the sling in one frame.',engineering(43)],
  ['04-threading-the-strait','May 1936','Threading the strait','Footwalks trace the curves of the new main cables. Beneath them, open water still separates the towers.',archive(3)],
  ['05-the-last-gap','November 1936','The last gap','Traveling derricks face each other at midspan. The tugboats and the size of the opening are imagined.',archive(4)]
]
export function gallery($){
  let current=0, touch
  function set(i){
    current=(i+concepts.length)%concepts.length
    const [file,date,title,caption,url]=concepts[current]
    $('image').src='lift/concepts/'+file+'.jpg'
    $('image').alt='AI concept illustration. '+caption
    $('date').textContent=date+'  /  AI concept'
    $('name').textContent=title
    $('description').textContent=caption
    $('source').href=url
    $('count').textContent='0'+(current+1)+' / 05'
    $('gallery').scrollTop=0
  }
  $('next').onclick=()=>set(current+1)
  $('previous').onclick=()=>set(current-1)
  $('gallery').onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      set(current+(e.key==='ArrowRight'?1:-1))
    }
  }
  $('print').onpointerdown=e=>{touch=e.clientX;$('print').setPointerCapture(e.pointerId)}
  $('print').onpointerup=e=>{
    if(Math.abs(e.clientX-touch)>30)set(current+Math.sign(touch-e.clientX))
  }
  $('image').draggable=false
  return (i=current)=>{set(i);$('gallery').showModal()}
}
