import {clamp} from './ui.js'

// Keep the native slider for keyboard and assistive technology. The track
// handles pointers so the drawn thumb can reach both edges without an inset.
export function bindRange(input,{change,preview,leave,pan,scroll}){
  const track=input.parentElement
  const fraction=e=>{
    const {left,width}=input.getBoundingClientRect()
    return clamp((e.clientX-left)/width)
  }
  const set=e=>change(fraction(e)*Number(input.max))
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
    }
    if(e.pointerType==='mouse')preview?.(fraction(e))
  }
  track.onpointerleave=()=>leave?.()
  track.onpointercancel=track.onpointerup=e=>{
    if(track.hasPointerCapture(e.pointerId)){
      if(start&&e.type==='pointerup'&&Math.abs(e.clientY-start.clientY)<6)move(e)
      track.releasePointerCapture(e.pointerId)
      start=move=null
    }
    leave?.()
  }
}
