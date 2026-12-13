const $=id=>document.getElementById(id)
const data=[
['Golden Gate|Bridge','San Francisco, USA','1933–1937'],
['Empire State|Building','New York, USA','1930–1931'],
['Eiffel|Tower','Paris, France','1887–1889'],
['Hoover|Dam','Black Canyon, USA','1931–1936'],
['Great Pyramid|of Giza','Giza, Egypt','c. 26th century BCE'],
['Panama|Canal','Panama','1904–1914'],
['Statue of|Liberty','New York, USA','1875–1886'],
['Brooklyn|Bridge','New York, USA','1870–1883'],
['Sydney|Opera House','Sydney, Australia','1959–1973'],
['The|Colosseum','Rome, Italy','c. 70–80 CE'],
['Burj|Khalifa','Dubai, UAE','2004–2010'],
['International|Space Station','Low Earth orbit','1998 onward']
]
const pages=new Map([
 ['Golden Gate|Bridge','golden-gate.html'],
 ['Empire State|Building','empire-state.html'],
 ['Statue of|Liberty','statue-of-liberty.html']
])
const pageFor=i=>pages.get(data[i][0])
const ids=data.map((_,i)=>i).sort((a,b)=>Number(!!pageFor(b))-Number(!!pageFor(a)))
const name=i=>data[i][0].replace('|',' ')
const icon=(d,fill='none')=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"><path d="'+d+'"/></svg>'
const play=icon('M5 3L20 12L5 21Z','currentColor')
const covers=new Map([
 ['golden-gate.html',['bridge','5:09']],
 ['empire-state.html',['iron','3:18']],
 ['statue-of-liberty.html',['copper','2:36']]
])
function details(i){
 return `${name(i)} <span>${data[i][1]} · ${data[i][2]}</span>`
}
function cards(indices){
 return indices.map(i=>{
   const page=pageFor(i)
   if(!page)return `<div class="planned">${details(i)}</div>`
   const [key,duration]=covers.get(page)
   const art=`<span class="art"><picture><source media="(max-width: 560px)" srcset="reel/${key}-small.webp"><img src="reel/${key}-card.webp" alt="" decoding="async"></picture><span class="duration">${play}${duration}</span></span>`
   const copy=`<div class="copy"><h3>${name(i)}</h3><small>${data[i][1]} <i class="when"><span>·</span> ${data[i][2]}</i></small></div>`
   return `<a class="card" href="${page}">${art}${copy}</a>`
 }).join('')||'<p>No matching projects. Try a city, year or structure.</p>'
}
function projectLists(){
 return {
   cards:cards(ids.filter(pageFor)),
   planned:ids.filter(i=>!pageFor(i)).map(i=>`<li class="planned">${details(i)}</li>`).join('')
 }
}

// The static build runs this script without a DOM.
const dialog=globalThis.document?.querySelector('dialog')
if(dialog){
const article=document.querySelector('article')
for(const [id,d] of Object.entries({search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',menu:'M2 8h20M2 16h20',close:'M5 5l14 14M5 19 19 5'}))$(id).innerHTML=icon(d)
if(!$('cards').childElementCount||!$('planned').childElementCount){
 const lists=projectLists()
 for(const id of ['cards','planned'])if(!$(id).childElementCount)$(id).innerHTML=lists[id]
}
$('close').onclick=()=>dialog.close()
function show(key){
 let body=''
 if(key==='about')body=`<div class="label">About Built by Humans</div>
 <h2>How it was <em>actually built.</em></h2>
 <p>Most people know these structures as finished objects. The work is harder to see. What was tried first? What held the unfinished thing up? Who took the risk?</p>
 <p>The records still exist, but they are scattered: a photograph in one library, a trade journal in another, a worker’s account on a tape made fifty years later. We gather them, tie each one to a day and a place on the structure, and build what they agree on in 3D. Pause on a scene and <a href="archive.html">the records behind it</a> are there.</p>
 <p><strong>What is certain and what isn’t.</strong> Dates follow the records. Camera positions and individual movements are our estimates, and where the records are thin we say so.</p>
 <p><strong>Who builds it.</strong> Built by Humans is made by <a href="https://jlech.com" target="_blank" rel="noopener">jlech</a>, who reviews and publishes every change today. The software, writing and models are openly licensed. If you know a structure better than we do, a catalogue link and one sentence are enough to correct us.</p>
 <a class="cta" data-browse href="#collection">${play}Explore the reconstructions</a>
 <div class="contribute">
  <a href="https://github.com/jlech42/builtbyhumans/issues/new?template=historical-correction.yml" target="_blank" rel="noopener">Correct a detail</a>
  <a href="https://github.com/jlech42/builtbyhumans/issues/new?template=propose-structure.yml" target="_blank" rel="noopener">Suggest a structure</a>
  <a href="mailto:hello@builtbyhumans.world?subject=Helping%20with%20Built%20by%20Humans">Get in touch</a>
 </div>
 <div class="credits"><h3>Image credits</h3>
 <p>The opening film and the three playable covers come from our 3D reconstructions. Archival photographs are credited beside each image.</p>
 <p>The Statue of Liberty model adapts <a href="https://zenodo.org/records/10307962" target="_blank" rel="noopener"><cite>Statue of Liberty 3D Scan</cite></a> by gomeasure3d (2019) under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. We cropped, simplified and divided the mesh, scaled it and added a copper finish.</p>
 <p><a href="rights.html">Full rights and credits →</a></p></div>`
 else if(key==='search')body='<h2>Search projects</h2><input type="search" id="query" aria-label="Search by name, city or date" placeholder="Name, city or year"><div class="rows" id="results">'+cards(ids)+'</div>'
 article.className=key==='about'?'about':''
 article.innerHTML=body;dialog.setAttribute('aria-label',article.querySelector('h2').textContent)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 if(key==='search'){$('query').focus();$('query').oninput=e=>$('results').innerHTML=cards(ids.filter(i=>data[i].join(' ').replace('|',' ').toLowerCase().includes(e.target.value.trim().toLowerCase())))}
}
function navigation(open){
 $('menu').setAttribute('aria-expanded',open)
 $('links').classList.toggle('open',open)
}
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#menu,#links'))navigation(false)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a')
 const fromMenu=$('links').classList.contains('open')&&$('links').contains(b)
 navigation(b===$('menu')&&!$('links').classList.contains('open'))
 if($('links').classList.contains('open'))$('links').firstElementChild.focus({preventScroll:true})
 if(e.target===dialog)dialog.close()
 if(!b)return
 const {page}=b.dataset
 if(b.hasAttribute('data-browse')){
   // Native fragment navigation would clear card focus after this handler.
   e.preventDefault()
   dialog.close()
   if(location.hash!==b.hash)history.pushState(null,'',b.hash)
   $('collection').scrollIntoView()
   $('cards').querySelector('a')?.focus({preventScroll:true})
 }
 if(page){
   if(fromMenu)$('menu').focus({preventScroll:true})
   show(page)
 }
})
document.addEventListener('keydown',e=>{
 if(dialog.open||e.key!=='Escape')return
 if($('links').classList.contains('open'))$('menu').focus()
 navigation(false)
})
if(location.hash==='#about')show('about')
}
