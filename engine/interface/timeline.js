import {$,clamp,content,timecode} from './ui.js'
import {bindRange} from './range.js'

// Only pointer gestures have a magnetic zone. Taper its shoulders back
// to 1:1 so approaching a cut never skips the frames either side.
export function snap(p,chapters,radius){
  for(let i=0;i<chapters.length;i++){
    const cut=chapters[i].p,d=p-cut
    if(Math.abs(d)>=2*radius)continue
    const r=Math.min(radius,(cut-(chapters[i-1]?.p??0))/4,((chapters[i+1]?.p??1)-cut)/4)
    if(Math.abs(d)<2*r)return cut+Math.sign(d)*2*Math.max(0,Math.abs(d)-r)
  }
  return p
}

export function frameDate(info,shot){
  return shot?.print?shot.print.date+' · Exact day unknown':info.date
}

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
    b.onclick=()=>{input.focus({preventScroll:true});go(p)}
    marksRow.append(b)
    return b
  })
  const when=$('when'),compact=matchMedia('(max-width:760px)')
  let position=0,width=0,label=0,bounds=[]
  // Cache all measurements on resize. The moving date takes precedence
  // over nearby calendar shortcuts, including at either end of the rail.
  function place(){
    const x=position*width
    let center=x
    if(compact.matches&&bounds.length&&label){
      // Keep both endpoints where the thumb still falls inside the date.
      const a=bounds[0][2]+14,b=bounds.at(-1)[1]-14
      if(x>=a&&x<=b&&b-a>=label)center=clamp(x,a+label/2,b-label/2)
    }
    when.style.setProperty('--x',center+'px')
    const left=clamp(center-label/2,0,width-label),gap=12
    for(const [button,start,end] of bounds){
      const near=start<left+label+gap&&end>left-gap
      if(near&&button===document.activeElement&&!document.body.classList.contains('title'))input.focus()
      button.classList.toggle('near',near)
    }
  }
  function arrange(){
    // Retain both endpoints and as many historical labels as will fit.
    width=marksRow.getBoundingClientRect().width
    const end=width-stamps.at(-1).offsetWidth
    let edge=stamps[0].offsetWidth
    for(let i=1;i<stamps.length-1;i++){
      const b=stamps[i]
      b.hidden=false
      const x=marks[i][0]*width,r=b.offsetWidth/2
      const hide=x-r<edge+12||x+r>end-12
      if(hide&&document.activeElement===b)input.focus()
      b.hidden=hide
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
  let previous,mode
  function update(p,description,date,camera){
    mode=camera
    content(when,date)
    position=p
    place()
    const value=Math.round(p*max)
    if(Number(input.value)!==value)input.value=value
    scrub.style.setProperty('--p',100*p+'%')
    if(description!==previous){
      input.setAttribute('aria-valuetext',description)
      previous=description
    }
    content($('elapsed'),p===1?total:timecode(p*duration))
  }
  let dragging=false
  function preview(fraction,drag,width,type){
    const p=snap(fraction,chapters,(type==='touch'?5:3)/width)
    if(drag&&(!dragging||p!==position))go(p)
    dragging=drag
    const i=chapterAt(p),c=chapters[i]
    const shot=mode==='story'&&c.shots?.find(s=>p>=s.p&&p<s.end)
    const date=drag?when.textContent:frameDate(describe(p,i,mode),shot)
    content(tip,date+' · '+c.name)
    tip.hidden=false
    tip.style.setProperty('--x',100*p+'cqw')
  }
  function leave(){dragging=false;tip.hidden=true}
  bindRange(input,{change:value=>go(cuts.get(value)??fromTick?.(value)??value/max),preview,leave})
  return {update,chapterAt,leave,get dragging(){return dragging}}
}
