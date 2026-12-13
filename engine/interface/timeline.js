import {$,clamp,content,timecode} from './ui.js'
import {bindRange} from './range.js'

// Preserve exact edit points when a normalized date passes through the
// integer slider. A rounding error can change the displayed chapter.
export function timeline({duration,chapters,marks,fromTick,describe},go){
  const input=$('seek'),tip=$('tip'),scrub=$('scrub'),marksRow=$('months')
  const max=Number(input.max)
  const cuts=new Map(chapters.map(c=>[Math.round(max*c.p),c.p]))
  const chapterAt=p=>Math.max(0,chapters.findLastIndex(c=>c.p<=p+1e-10))
  const total=timecode(Math.round(duration))
  $('duration').textContent=$('total').textContent=total
  $('markers').innerHTML=chapters.map(c=>'<b style="left:'+c.p*100+'%"></b>').join('')
  const stamps=marks.map(([p,title])=>{
    const b=document.createElement('button')
    b.textContent=title
    b.style.left=p*100+'%'
    b.onclick=()=>go(p)
    marksRow.append(b)
    return b
  })
  const when=$('when')
  let position=0,width=0,label=0,bounds=[]
  // Cache all measurements on resize. The moving date takes precedence
  // over nearby calendar shortcuts, including at either end of the rail.
  function place(){
    const left=clamp(position*width-label/2,0,width-label)
    for(const [button,start,end] of bounds){
      button.classList.toggle('near',start<left+label+20&&end>left-20)
    }
  }
  function arrange(){
    // Retain both endpoints and as many historical labels as will fit.
    width=marksRow.clientWidth
    const end=width-stamps.at(-1).offsetWidth
    let edge=stamps[0].offsetWidth
    for(let i=1;i<stamps.length-1;i++){
      const b=stamps[i]
      b.hidden=false
      const x=marks[i][0]*width,r=b.offsetWidth/2
      b.hidden=x-r<edge+12||x+r>end-12
      if(!b.hidden)edge=x+r
    }
    const origin=marksRow.getBoundingClientRect().left
    bounds=stamps.filter(b=>!b.hidden).map(b=>{
      const r=b.getBoundingClientRect(),x=r.left-origin
      return [b,x,x+r.width]
    })
    place()
  }
  new ResizeObserver(([entry])=>{label=entry.contentRect.width;place()}).observe(when)
  new ResizeObserver(arrange).observe(marksRow)
  document.fonts.ready.then(arrange)
  let previous
  function update(p,description,date){
    content(when,date)
    position=p
    place()
    const value=Math.round(p*max)
    if(Number(input.value)!==value)input.value=value
    scrub.style.setProperty('--p',100*p+'%')
    when.style.setProperty('--x',100*p+'cqw')
    if(description!==previous){
      input.setAttribute('aria-valuetext',description)
      previous=description
    }
    content($('elapsed'),p===1?total:timecode(p*duration))
  }
  function preview(p){
    const i=chapterAt(p),c=chapters[i]
    const info=describe(p,i,'story')
    const shot=c.shots?.find(s=>p>=s.p&&p<s.end)
    tip.textContent=info.date+' · '+(shot?.name||info.title||c.name)
    tip.hidden=false
    const half=tip.offsetWidth/2
    tip.style.left=clamp(p*scrub.clientWidth,half,scrub.clientWidth-half)+'px'
  }
  function leave(){tip.hidden=true}
  bindRange(input,{change:value=>go(cuts.get(value)??fromTick?.(value)??value/max),preview,leave})
  return {update,chapterAt,leave}
}
