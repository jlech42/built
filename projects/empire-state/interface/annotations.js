import {projectTags} from '../cinematography/levels.js'
import {$,overlayBounds} from '../../../engine/interface/ui.js'
const ns='http://www.w3.org/2000/svg'
const overlay=$('levels')
const groups=Array.from({length:3},()=>{
  const line=document.createElementNS(ns,'path'),node=document.createElementNS(ns,'circle')
  const text=document.createElement('div')
  text.innerHTML='<small></small><span></span>'
  node.setAttribute('r',3.5)
  overlay.querySelector('svg').append(line,node)
  overlay.append(text)
  return {line,node,text}
})
export function annotate(tags,camera,w,h){
  const points=projectTags(tags,camera,w,h,overlayBounds())
  for(const [i,{line,node,text}] of groups.entries()){
    const point=points[i]
    text.hidden=!point
    line.style.display=node.style.display=point?'':'none'
    if(!point)continue
    const {px,py,x,y,what,label}=point
    node.setAttribute('cx',px);node.setAttribute('cy',py)
    const elbow=px+(x-px)*.72
    line.setAttribute('d','M'+px+' '+py+'L'+elbow+' '+y+'H'+(x-9))
    text.style.transform='translate('+x+'px,'+y+'px) translateY(-50%)'
    if(text.firstChild.textContent!==what)text.firstChild.textContent=what
    if(text.lastChild.textContent!==label)text.lastChild.textContent=label
  }
}
