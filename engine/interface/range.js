import {clamp} from './ui.js'

// Keep the native slider for keyboard and assistive technology. The track
// handles pointers so the drawn thumb can reach both edges without an inset.
export function bindRange(input,{change,preview,leave,pan,scroll}){
  const track=input.parentElement
  function point(e,drag){
    const {left,width}=input.getBoundingClientRect()
    const p=clamp((e.clientX-left)/width)
    if(preview)preview(p,drag,width,e.pointerType)
    else if(drag)change(p*Number(input.max))
  }
  const set=e=>point(e,true)
  let move,start
  input.oninput=()=>change(Number(input.value))
  track.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    e.preventDefault()
    input.focus({preventScroll:true})
    track.setPointerCapture(e.pointerId)
    move=pan?.(e)??set
    // A vertical swipe over a photograph should scroll to its caption.
    start=e.pointerType==='touch'&&scroll?.()?e:null
    if(!start)move(e)
  }
  track.onpointermove=e=>{
    if(track.hasPointerCapture(e.pointerId)){
      if(start){
        const dx=Math.abs(e.clientX-start.clientX)
        if(dx<5||dx<Math.abs(e.clientY-start.clientY))return
        start=null
      }
      move(e)
    }else if(preview&&e.pointerType!=='touch')point(e,false)
  }
  track.onlostpointercapture=()=>{start=move=null;leave?.()}
  track.onpointerleave=e=>{if(!track.hasPointerCapture(e.pointerId))leave?.()}
  track.onpointercancel=track.onpointerup=e=>{
    if(track.hasPointerCapture(e.pointerId)){
      if(start&&e.type==='pointerup'&&Math.abs(e.clientY-start.clientY)<6)move(e)
      track.releasePointerCapture(e.pointerId)
      start=move=null
      leave?.()
    }
  }
}
