import {views} from '../cinematography/archive.js'
import {setDivider} from '../../../engine/archive/divider.js'
import {icon} from '../../../engine/interface/icons.js'

const $=id=>document.getElementById(id)
export function comparison(open,photos,k){
 const [id,date,title,credit,desc]=photos[k]
 const {width}=views.find(v=>v.id===id)
 open(`<div class="comparison">
 <div id="imageFrame" style="--ratio:${width/1024}">
   <img alt="Reconstructed stage" id="model" src="statue-of-liberty/view${id}.webp">
   <img alt="${desc}" id="original" src="statue-of-liberty/${id}.jpg">
   <span id="photoLabel">Photograph</span><span id="modelLabel">Model</span>
   <div class="seam"><span>${icon('drag')}</span></div>
   <input type="range" id="divider" aria-label="Reveal photograph or model" min="0" max="100" step=".1" value="50">
 </div>
 <section><small>ARCHIVE &nbsp; 0${k+1} / 03</small>
 <h2>${title}</h2><div>${credit}</div>
 <p>${desc}</p>
 <p class="hint">Drag the divider to compare. ${['The camera follows the base and outer scaffold posts.','The crane and the workshop roof guide this view.','The chin and crown guide this angle.'][k]} The alignment is approximate.</p>
 <a href="https://www.loc.gov/resource/ds.${id}/" target="_blank" rel="noopener">Library of Congress · ds.${id} ↗</a>
 <div class="options"><button id="gray" aria-pressed="false">Monochrome</button><button data-jump="${date}">View in 3D →</button></div>
 <div class="options"><button data-compare="${(k+2)%3}" aria-label="Previous comparison">← Previous</button><button data-photo="${k}">Archive</button><button data-compare="${(k+1)%3}" aria-label="Next comparison">Next →</button></div>
 </section></div>`)
 const slider=$('divider')
 slider.oninput=()=>setDivider($,+slider.value)
 const move=e=>{
   const r=slider.getBoundingClientRect()
   setDivider($,100*(e.clientX-r.left)/r.width)
 }
 slider.onpointerdown=e=>{e.preventDefault();slider.focus({preventScroll:true});slider.setPointerCapture(e.pointerId);move(e)}
 slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))move(e)}
 $('gray').onclick=()=>{
   $('gray').ariaPressed=String($('model').classList.toggle('mono'))
 }
 setDivider($,50)
 slider.focus({preventScroll:true})
}
