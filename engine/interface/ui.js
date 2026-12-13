import {icon} from './icons.js'

export const $=id=>document.getElementById(id)
export const recordLink=id=>$('records')?.content.getElementById(id)?.outerHTML||''
export const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value))
export const pad=value=>String(value).padStart(2,'0')
export function timecode(seconds){
  const s=Math.floor(seconds+1e-7)
  return Math.floor(s/60)+':'+pad(s%60)
}
export function label(button,text,art,key){
  button.title=text+(key?' ('+key+')':'')
  button.setAttribute('aria-label',text)
  if(art)button.querySelector('i').innerHTML=icon(art)
}
export function content(node,text){
  if(node.textContent!==text)node.textContent=text
}
// Leaders and dimensions are projected in stage pixels. Keep labels out of
// the actual caption and controls, including wrapped text and safe areas.
export function overlayBounds(){
  const story=$('story').getBoundingClientRect()
  return {
    top:document.querySelector('header').getBoundingClientRect().bottom+8,
    bottom:$('transport').getBoundingClientRect().top-8,
    textTop:story.top-10,
    textRight:story.right+10
  }
}
export const external=(url,name)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+'<i>'+icon('link')+'</i></a>'
export function noteFigure({name,src,id,p}){
  const target=id?'data-print="'+id+'"':'data-location="'+p+'"'
  return '<button class="notePrint" '+target+'><img src="'+src+'" alt="'+name+'">'+
    '<span>View in '+(id?'archive':'story')+' <i>'+icon('arrowRight')+'</i></span></button>'
}
