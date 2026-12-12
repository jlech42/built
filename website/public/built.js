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
const ids=data.map((_,i)=>i),name=i=>data[i][0].replace('|',' '),status=i=>pageFor(i)?'Available now':'Coming soon'
const icon=(d,fill='none')=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="'+fill+'"><path d="'+d+'"/></svg>'
const play=icon('M5 3L20 12L5 21Z','currentColor')
for(const [id,d] of Object.entries({search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',menu:'M2 8h20M2 16h20',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M5 19 19 5'}))$(id).innerHTML=icon(d,id==='grid'?'currentColor':'none')
function art(i,tag=false){
 if(pageFor(i)==='empire-state.html')return `<span class="art a0"><img src="empire-state/title.jpg" alt="">${tag?'<span class="tag live">'+status(i)+'</span>':''}</span>`
 if(pageFor(i)==='statue-of-liberty.html')return `<span class="art a0"><img src="statue-of-liberty/still0.webp" alt="">${tag?'<span class="tag live">'+status(i)+'</span>':''}</span>`
 const n=i<5?2:3,k=i<5?i-1:i-5
 return `<span class="art a${i}" style="--n:${n};--x:${-(k%n+.5)*100/n}%;--y:${-(Math.floor(k/n)+.5)*100/n}%"><img src="${!i?'cover':n===2?'previews':'more'}.jpg" alt="">${tag?'<span class="tag '+(pageFor(i)?'live':'')+'">'+status(i)+'</span>':''}</span>`
}
function cards(indices){
 return indices.map(i=>`<${pageFor(i)?'a href="'+pageFor(i)+'"':'button data-project="'+i+'"'} class="card">${art(i,true)}<div class="copy"><h3>${name(i)}</h3><small>${data[i][1]} &nbsp;·&nbsp; ${data[i][2]}</small></div><span class="status">${status(i)}</span></${pageFor(i)?'a':'button'}>`).join('')||'<p>No matching projects. Try a city, year or structure.</p>'
}
const filters=['All projects','Available now','Coming soon',...new Set(data.map(a=>a[5]))]
function filter(f){
 $('filter').innerHTML=filters[f]+icon('M5 9l7 7 7-7')
 $('cards').innerHTML=cards(ids.filter(i=>f===0||status(i)===filters[f]||data[i][5]===filters[f]))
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
 }catch{el.remove()}
}
function show(key){
 let body=''
 if(key==='about')body='<div class="label">About BUILT</div><h2>Watch history take shape.</h2><p>BUILT tells the story of great structures through the work it took to build them. Move forward or backward through a construction site, study the engineering drawings and compare the model with archival photographs.</p><p>Explore the Golden Gate Bridge, the Empire State Building and the Statue of Liberty. The remaining projects are previews. The opening photograph is Lewis Hine’s Old Timer Structural Worker, taken during construction of the Empire State Building in 1930. The Liberty thumbnail is a 3D reconstruction. Other project thumbnails are AI-generated illustrations. Original photographs and drawings are credited in each project archive.</p><a class="cta" href="golden-gate.html">'+play+'Explore construction</a>'
 else if(key==='search')body='<h2>Search projects</h2><input type="search" id="query" aria-label="Search by name, city or date" placeholder="Search by name, city or date"><div class="rows" id="results">'+cards(ids)+'</div>'
 else if(key==='timeline')body='<h2>Timeline</h2><div class="rows">'+cards([4,9,7,6,2,5,1,3,0,8,11,10])+'</div>'
 else if(key==='atlas')body='<h2>Atlas</h2><p>Choose a location to see its projects.</p><svg id="map" viewBox="0 0 1080 520" aria-label="World map"></svg><div class="rows" id="locations">'+cards(ids)+'</div>'
 else {let i=Number(key);body='<div class="label">Coming soon</div><h2>'+name(i)+'</h2>'+art(i)+'<p>'+data[i][1]+' &nbsp;·&nbsp; '+data[i][2]+'</p><p>'+data[i][6]+'</p><a href="golden-gate.html" class="cta">'+play+'Explore Golden Gate Bridge</a>'}
 article.innerHTML=body;dialog.setAttribute('aria-label',article.querySelector('h2').textContent)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 if(key==='atlas')map()
 if(key==='search'){$('query').focus();$('query').oninput=e=>$('results').innerHTML=cards(ids.filter(i=>data[i].join(' ').replace('|',' ').toLowerCase().includes(e.target.value.trim().toLowerCase())))}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a,circle')
 $('choices').hidden=!(b===$('filter')&&$('choices').hidden);$('filter').setAttribute('aria-expanded',!$('choices').hidden)
 $('menu').setAttribute('aria-expanded',$('links').classList.toggle('open',b===$('menu')&&!$('links').classList.contains('open')))
 if(e.target===dialog)dialog.close()
 if(!b)return
 let {filter:f,project:i,page,place}=b.dataset
 if(f!==undefined)filter(+f)
 if(page||i)show(page||i)
 if(place)$('locations').innerHTML=cards(ids.filter(j=>data[j][1]===data[place][1]))+'<button data-page="atlas">Show all locations</button>'
})
document.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.key==='Escape'){$('choices').hidden=true;$('links').classList.remove('open');$('menu').setAttribute('aria-expanded','false');$('filter').setAttribute('aria-expanded','false')}
})