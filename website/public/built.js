const $=id=>document.getElementById(id)
const data=[
['Golden Gate|Bridge','San Francisco, USA','1933–1937',-122.48,37.82,'Bridges','Follow the crews who built two towers, spun the cables and hung a roadway across the Golden Gate.'],
['Empire State|Building','New York, USA','1930–1931',-73.98,40.75,'Skyscrapers','How did steel crews and delivery teams keep a Manhattan skyscraper rising several floors a week?'],
['Eiffel|Tower','Paris, France','1887–1889',2.29,48.86,'Towers','Four sloping iron legs had to meet at the first platform. How did engineers line them up?'],
['Hoover|Dam','Black Canyon, USA','1931–1936',-114.74,36,'Infrastructure','Before workers could pour concrete in Black Canyon, they had to move the Colorado River out of their way.'],
['Great Pyramid|of Giza','Giza, Egypt','c. 26th century BCE',31.13,29.98,'Monuments','How did builders move limestone blocks onto the plateau? Explore the evidence behind competing theories.'],
['Panama|Canal','Panama','1904–1914',-79.6,9,'Infrastructure','Steam shovels, railroads and enormous locks reshaped a route between the oceans during the American construction period.'],
['Statue of|Liberty','New York, USA','1875–1886',-74.04,40.69,'Monuments','A copper skin took shape in France, crossed the Atlantic in pieces and rose again in New York Harbor.'],
['Brooklyn|Bridge','New York, USA','1870–1883',-74,40.71,'Bridges','Under the East River, crews dug inside pressurized chambers to lay the foundations of the stone towers.'],
['Sydney|Opera House','Sydney, Australia','1959–1973',151.21,-33.86,'Architecture','A single sphere offered a way to build the many curved shells of the roof from repeatable parts.'],
['The|Colosseum','Rome, Italy','c. 70–80 CE',12.49,41.89,'Architecture','How did Roman builders combine stone arches and concrete vaults to support tiers of spectators?'],
['Burj|Khalifa','Dubai, UAE','2004–2010',55.27,25.2,'Skyscrapers','A three-winged core and a series of setbacks helped a slender tower stand up to the wind.'],
['International|Space Station','Low Earth orbit','1998 onward',null,null,'Space','Space crews joined laboratories, trusses and solar arrays in orbit, one mission at a time.']
]
const pages=new Map([
 ['Golden Gate|Bridge','golden-gate.html'],
 ['Empire State|Building','empire-state.html'],
 ['Statue of|Liberty','statue-of-liberty.html']
])
const pageFor=i=>pages.get(data[i][0])
const ids=data.map((_,i)=>i).sort((a,b)=>Number(!!pageFor(b))-Number(!!pageFor(a)))
const name=i=>data[i][0].replace('|',' '),status=i=>pageFor(i)?'Available now':'Coming soon'
const icon=(d,fill='none')=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"><path d="'+d+'"/></svg>'
const play=icon('M5 3L20 12L5 21Z','currentColor')
for(const [id,d] of Object.entries({search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',menu:'M2 8h20M2 16h20',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M5 19 19 5'}))$(id).innerHTML=icon(d,id==='grid'?'currentColor':'none')
const covers=new Map([
 ['golden-gate.html',['bridge','5:09']],
 ['empire-state.html',['iron','3:18']],
 ['statue-of-liberty.html',['copper','2:36']]
])
function art(i){
 const cover=covers.get(pageFor(i))
 if(cover){
   const [key,duration]=cover
   return `<span class="art a0"><img src="reel/${key}-card.webp" alt="" decoding="async"><span class="duration">${play}${duration}</span></span>`
 }
 // Preview positions refer to the original contact sheets, independent of display order.
 const n=i<5?2:3,k=i<5?i-1:i-5
 return `<span class="art a${i}" style="--n:${n};--x:${-(k%n+.5)*100/n}%;--y:${-(Math.floor(k/n)+.5)*100/n}%"><img src="${n===2?'previews':'more'}.jpg" alt="" loading="lazy"></span>`
}
function cards(indices){
 return indices.map(i=>{
   const page=pageFor(i)
   const copy=`<div class="copy"><h3>${name(i)}</h3><small>${data[i][1]} <i class="when"><span>·</span> ${data[i][2]}</i></small></div>`
   const label=`<span class="status">${status(i)}</span>`
   return page
     ?`<a class="card" href="${page}">${art(i)}${copy}${label}</a>`
     :`<button class="card" data-project="${i}" aria-haspopup="dialog">${art(i)}${copy}${label}</button>`
 }).join('')||'<p>No matching projects. Try a city, year or structure.</p>'
}
const filters=['All projects','Available now','Coming soon',...new Set(data.map(a=>a[5]))]
function filter(f){
 $('filter').innerHTML=filters[f]+icon('M5 9l7 7 7-7')
 const results=ids.filter(i=>f===0||status(i)===filters[f]||data[i][5]===filters[f])
 const groups=[results.filter(pageFor),results.filter(i=>!pageFor(i))].filter(group=>group.length)
 const heading=group=>status(group[0])+' <sup>'+group.length+'</sup>'
 $('first-group').innerHTML=heading(groups[0])
 $('cards').innerHTML=groups.map((group,index)=>{
   const id=index?'next-group':'first-group'
   const label=index?`<h2 id="${id}">${heading(group)}</h2>`:''
   return `${label}<div class="project-grid ${pageFor(group[0])?'available':'soon'}" role="group" aria-labelledby="${id}">${cards(group)}</div>`
 }).join('')
 $('choices').innerHTML=filters.map((s,i)=>'<button class="'+(i===f?'on':'')+'" data-filter="'+i+'">'+s+'</button>').join('')
}
filter(0)
for(const id of ['list','grid'])$(id).onclick=()=>{$('cards').classList.toggle('rows',id==='list');for(const k of ['grid','list'])$(k).setAttribute('aria-pressed',k===id)}
const dialog=document.querySelector('dialog'),article=document.querySelector('article')
$('close').onclick=()=>dialog.close()
let land
async function map(){
 const el=$('map')
 try{
 land??=await fetch('land.json').then(r=>r.json())
 const project=([x,y])=>[(x+180)*3,(90-y)*3]
 let shapes=topojson.feature(land,land.objects.land).features[0].geometry.coordinates
 let d=shapes.flatMap(p=>p.map(r=>{
 let previous=r[0][0]
 const ring=r.map(([x,y])=>{while(x-previous>180)x-=360;while(x-previous< -180)x+=360;previous=x;return project([x,y])})
 return [-1080,0,1080].map(offset=>'M'+ring.map(([x,y])=>Math.round(x+offset)+','+Math.round(y)).join('L')+'Z').join('')
 })).join('')
 el.innerHTML='<path fill="#889994" fill-rule="evenodd" d="'+d+'"/>'+[0,1,2,3,4,5,8,9,10].map(i=>{const [x,y]=project(data[i].slice(3));return `<circle tabindex="0" role="button" aria-label="${data[i][1]}" data-place="${i}" cx="${x}" cy="${y}" r="10"><title>${data[i][1]}</title></circle>`}).join('')
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}}
 }catch{el.replaceWith('The map is unavailable. Browse all locations below.')}
}
function show(key){
 let body=''
 if(key==='about')body=`<div class="label">About Built by Humans</div>
 <h2>Watch history <em>take shape.</em></h2>
 <p>Built by Humans brings together the scattered historical record of humanity’s greatest construction projects so anyone can experience how they came to be.</p>
 <p>Explore <a href="archive.html">the Golden Gate archive</a> through the eyes of the people who designed, opposed, built and photographed the crossing. Each record takes you back to its source.</p>
 <p>Play each construction sequence or move through it at your own pace. Compare the 3D views with the photographs and drawings that informed them. The dates follow historical records. Viewpoints and individual movements are estimates.</p>
 <a class="cta" data-browse href="#collection">${play}Explore available projects</a>
 <div class="credits"><h3>Image credits</h3>
 <p>The opening film and all three playable covers come from our 3D reconstructions. Upcoming projects use AI-generated illustrations. Each project credits its archival sources.</p>
 <p>The Statue of Liberty model adapts <a href="https://zenodo.org/records/10307962" target="_blank" rel="noopener">gomeasure3d’s replica scan</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. We simplified and divided the mesh, scaled it and added a copper finish.</p></div>`
 else if(key==='search')body='<h2>Search projects</h2><input type="search" id="query" aria-label="Search by name, city or date" placeholder="Name, city or year"><div class="rows" id="results">'+cards(ids)+'</div>'
 else if(key==='timeline')body='<h2>Timeline</h2><div class="rows">'+cards([4,9,7,6,2,5,1,3,0,8,11,10])+'</div>'
 else if(key==='atlas')body='<h2>Atlas</h2><p>Choose a location to see its projects.</p><svg id="map" viewBox="0 0 1080 520" aria-label="World map"></svg><div class="rows" id="locations">'+cards(ids)+'</div>'
 else {let i=Number(key);body='<div class="label">Coming soon</div><h2>'+name(i)+'</h2>'+art(i)+'<p>'+data[i][1]+' &nbsp;·&nbsp; '+data[i][2]+'</p><p>'+data[i][6]+'</p><a class="cta" data-browse href="#collection">'+play+'Explore available projects</a>'}
 article.className=key==='about'?'about':''
 article.innerHTML=body;dialog.setAttribute('aria-label',article.querySelector('h2').textContent)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 if(key==='atlas')map()
 if(key==='search'){$('query').focus();$('query').oninput=e=>$('results').innerHTML=cards(ids.filter(i=>data[i].join(' ').replace('|',' ').toLowerCase().includes(e.target.value.trim().toLowerCase())))}
}
function navigation(open){
 $('menu').setAttribute('aria-expanded',open)
 $('links').classList.toggle('open',open)
}
function choices(open){
 $('filter').setAttribute('aria-expanded',open)
 $('choices').hidden=!open
}
document.addEventListener('focusin',e=>{
 if(!e.target.closest('#menu,#links'))navigation(false)
 if(!e.target.closest('#filter,#choices'))choices(false)
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,circle')
 const fromMenu=$('links').classList.contains('open')&&$('links').contains(b)
 choices(b===$('filter')&&$('choices').hidden)
 navigation(b===$('menu')&&!$('links').classList.contains('open'))
 if($('links').classList.contains('open'))$('links').firstElementChild.focus({preventScroll:true})
 if(e.target===dialog)dialog.close()
 if(!b)return
 const {filter:f,project:i,page,place}=b.dataset
 if(b.hasAttribute('data-browse')){
   dialog.close()
   filter(1)
   $('cards').querySelector('a')?.focus({preventScroll:true})
 }
 if(f!==undefined){
   filter(+f)
   $('filter').focus({preventScroll:true})
 }
 if(page||i){
   if(fromMenu)$('menu').focus({preventScroll:true})
   show(page||i)
 }
 if(place)$('locations').innerHTML=cards(ids.filter(j=>data[j][1]===data[place][1]))+'<button data-page="atlas">Show all locations</button>'
})
document.addEventListener('keydown',e=>{
 if(dialog.open||e.key!=='Escape')return
 if(!$('choices').hidden)$('filter').focus()
 if($('links').classList.contains('open'))$('menu').focus()
 choices(false)
 navigation(false)
})
