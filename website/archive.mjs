// Generate permanent, script-independent pages. Only the catalogue filter needs JS.
import {existsSync,readdirSync} from 'node:fs'

// A project's research/collection.mjs exports collection with id equal to its folder.
// plate selects interface/archive.js archive.items (or archive().items) by id.
// scene selects a moments[].key from cinematography/moments.js, if present.
const root=new URL('../projects/',import.meta.url)
export async function projectCatalogue(slug,data){
  const dir=new URL(slug+'/',root)
  data??=(await import(new URL('research/collection.mjs',dir))).collection
  if(data?.id!==slug)throw Error('Archive · '+slug+' needs a matching collection id')
  const gallery=new URL('interface/archive.js',dir)
  const {archive}=existsSync(gallery)?await import(gallery):{}
  const shots=new URL('cinematography/moments.js',dir)
  return catalogue(data,(typeof archive==='function'?archive():archive)?.items,
    existsSync(shots)?(await import(shots)).moments:[])
}
export function catalogues(){
  return Promise.all(readdirSync(root).filter(id=>existsSync(new URL(id+'/research/collection.mjs',root)))
    .map(id=>projectCatalogue(id)))
}

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function catalogue(data,plates=[],shots=[]){
  function check(ok,message){
    if(!ok)throw new Error('Archive · '+data.id+' · '+message)
  }
  const ids=new Set()
  function identify(id){
    check(typeof id==='string' && /^[a-z][a-z0-9-]*$/.test(id) && !ids.has(id),'Invalid or duplicate ID '+id)
    ids.add(id)
  }
  identify(data.id)
  const seen=new Set()
  const records=data.records.map(entry=>{
    identify(entry.id)
    let record={...entry}
    if(entry.plate){
      const p=plates.find(p=>p.id===entry.plate)
      check(p,'Missing exhibit '+entry.id)
      record={title:p.name,text:p.caption,date:p.date,precision:'day',type:'Photograph',note:p.credit,
        image:p.src,video:p.video,alt:p.alt,url:p.links[0][0],compare:!!p.match,...entry}
    }
    for(const field of ['title','date','type','creator','holder','locator','url','text'])
      check(typeof record[field]==='string' && record[field].trim(),entry.id+' needs '+field)
    check(['day','month','year','range','approximate','unknown'].includes(record.precision),'Missing precision '+entry.id)
    check(!record.scene || shots.some(m=>m.key===record.scene),'Unknown scene '+entry.id)
    for(const url of [record.url,record.context].filter(Boolean))check(URL.canParse(url) && new URL(url).protocol==='https:','Unsafe link '+entry.id)
    const key=record.url+'|'+record.locator
    check(!seen.has(key),'Duplicate source '+entry.id)
    seen.add(key)
    check(!record.image && !record.video || record.rights,'Missing reproduction basis '+entry.id)
    record.access=record.image?'Reproduction':'Link only'
    record.reviewed=entry.reviewed||data.reviewed
    check(/^\d{4}-\d\d-\d\d$/.test(record.reviewed),'Missing review date '+entry.id)
    check(Array.isArray(record.related),'Missing related '+entry.id)
    return record
  })
  const byId=new Map(records.map(r=>[r.id,r]))
  check(byId.get(data.cover)?.image,'Missing cover '+data.cover)
  for(const r of records)for(const other of r.related)
    check(other!==r.id && byId.has(other),'Invalid connection '+r.id+' → '+other)
  for(const story of data.stories){
    identify(story.id)
    check(byId.get(story.cover)?.image,'Missing cover '+story.id)
    for(const [id,heading,body] of story.sections)check(byId.has(id)&&heading&&body,'Invalid section '+id)
  }
  return {...data,records,byId,path:r=>data.id+'-'+r.id+'.html'}
}

function playerRecords({records,path}){
  return '<template id="records">'+records.map(r=>
    (r.scene?`<a id="scene-${esc(r.scene)}" href="${path(r)}">The record behind this scene: ${esc(r.title)} →</a>`:'')+
    (r.plate?`<a id="plate-${esc(r.plate)}" href="${path(r)}">Full record and sources →</a>`:'')
  ).join('')+'</template>\n'
}

function page(title,description,content,extraHead=''){
  const rights=content.startsWith('<article class="rights">')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Built by Humans</title>
<meta name="description" content="${esc(description)}">
<!-- built:head -->
<link rel="stylesheet" href="archive.css">${extraHead}
</head>
<body>
<a class="skip" href="${rights?'rights.html':''}#content">Skip to content</a>
<header><a class="wordmark" href="./"><!-- built:mark -->Built by Humans</a>
<nav aria-label="Main"><a href="./#collection">Reconstructions</a><a href="archive.html">Archive</a><a href="./#about">About</a></nav></header>
${rights?'<div id="content" tabindex="-1"></div><main>':'<main id="content" tabindex="-1">'}${content}</main>
<footer><a href="archive.html#records">Browse the archive</a><a href="rights.html">Rights and credits</a></footer>
</body></html>`
}

export function archivePages(projects){
  const pages=new Map()
  const players=new Map(projects.map(p=>[p.id+'.html',playerRecords(p)]))
  const multi=projects.length>1
  const {title,intro}=multi?{title:'Construction archive',intro:projects.map(p=>p.title).join(' · ')}:projects[0]
  const records=projects.flatMap(p=>p.records)
  const types=[...new Set(records.map(r=>r.type))].sort()
  const sections=projects.map(data=>projectPages(data,pages,multi,types))
  // Native selects also work offline without scripts. Use numeric format keys
  // in selectors so free-form catalogue labels never become CSS.
  const fallback=`<noscript><style>
    ${projects.map(p=>`#records:has(option[value="${p.id}"]:checked) .project:not([data-project="${p.id}"]){display:none}`).join('\n')}
    ${types.map((_,i)=>`#records:has(option.kind-${i}:checked) .register>div:not(.kind-${i}){display:none}
    #records:has(option.kind-${i}:checked) .register:not(:has(.kind-${i}))::after{content:"No records in this format."}`).join('\n')}
  </style></noscript>`
  pages.set('archive.html',page(multi?title:title+' archive',intro,`
    <section class="mast">
      <div><h1>${esc(title)}</h1>
        <a class="browse" href="#records">Browse ${records.length} records <span aria-hidden="true">↓</span></a>
      </div>
      ${multi?`<nav aria-label="Stories by project"><small>Stories by project</small>
        ${projects.filter(p=>p.stories.length).map(p=>`<a href="#stories-${p.id}">${esc(p.title)}</a>`).join('')}
      </nav>`:`<p>${esc(intro)}</p>`}
    </section>
    ${sections.map(s=>s.feature).join('')}
    <section id="records"><h2>The records</h2>
      <form role="search"><input hidden type="search" name="q" placeholder="Search people, places and records" aria-label="Search records">
      <select name="project" aria-label="Structure"><option value="">All structures</option>${projects.map(p=>`<option value="${p.id}">${esc(p.title)}</option>`).join('')}</select>
      <select name="type" aria-label="Record type"><option value="">All formats</option>${types.map((t,i)=>`<option class="kind-${i}">${esc(t)}</option>`).join('')}</select>
      <button type="reset">Clear</button><output aria-live="polite"></output></form>
      ${sections.map(s=>s.register).join('')}
      <p hidden id="empty">No records match. Try a different name or clear the filters.</p>
    </section><script src="archive-filter.js" defer></script>`,fallback))

  return {pages,players}
}

function projectPages(data,pages,multi,types){
  const {id,title,records,stories,byId,path}=data
  for(const item of [...records,...stories])if(pages.has(path(item)))throw Error('Duplicate output '+path(item))
  const image=(r,lazy=true)=>`<img ${lazy?'loading="lazy" ':''}src="${esc(r.image)}" alt="${esc(r.alt||r.title)}">`
  const label=r=>esc(r.type)+' &nbsp;·&nbsp; '+esc(r.date)
  const itemLink=r=>`<a class="record" href="${path(r)}">
    ${r.image?image(r):'<span class="blank" aria-hidden="true">↗</span>'}
    <span><small>${label(r)}</small><strong>${esc(r.title)}</strong></span>
    <span class="holder">${esc(r.holder)}</span><span aria-hidden="true">→</span></a>`
  // A cover can date the subject or the publication rather than the exposure.
  const dateLabels={
    'empire-state-june':'Work shown', 'golden-gate-pier':'Copyright',
    'statue-of-liberty-robe':'Work shown', 'statue-of-liberty-yard':'Work shown', 'statue-of-liberty-head':'Display'
  }
  function storyLink(s){
    const r=byId.get(s.cover)
    const prefix=dateLabels[id+'-'+r.id]
    const date=r.precision==='unknown'?'Exposure date unknown':(prefix?prefix+' ':'')+r.date
    return `<article class="story">
      <a href="${path(s)}" aria-label="${esc(s.title)}">${image(r)}</a>
      <a class="byline" href="${path(r)}" aria-label="Photo record · ${esc(r.title)} · ${esc(date)} · ${esc(r.creator)}">
        <span>${esc(date)} · ${esc(r.creator)}</span><span aria-hidden="true">↗</span></a>
      <a href="${path(s)}"><h3>${esc(s.title)} <span aria-hidden="true">↗</span></h3><p>${esc(s.intro)}</p></a>
    </article>`
  }
  const cover=byId.get(data.cover)
  const crumb=`<a class="crumb" href="archive.html">← &nbsp; ${esc(title)} archive</a>`
  const credit=r=>r.creator===r.holder?r.holder:r.creator+' / '+r.holder
  for(const r of records){
    const frenchReference=id==='statue-of-liberty'&&['dedication','sand','lighters'].includes(r.id)
    const storiesHere=stories.filter(s=>s.sections.some(([key])=>key===r.id))
    const visual=r.video?`<video controls playsinline preload="none" aria-label="${esc(r.alt)}" poster="${r.image}" src="${r.video}"></video>`:
      r.image?`<a href="${r.image}" aria-label="Open full image of ${esc(r.alt||r.title)}">${image(r,false)}</a>`:''
    // NH 51386, 1500 × 1186. The facing derricks bracket x=340 near y=770.
    const gap=id==='golden-gate'&&r.id==='gap'&&r.image==='archive4.jpg'
    const description=gap?esc(r.text).replace(/^(.+?\.) (.+)$/,'<span>$1</span> <span>$2</span>'):esc(r.text)
    const plate=visual?`<figure>${visual}<figcaption>${esc(credit(r))}</figcaption></figure>`:''
    const illustrations=gap?`<div class="gap-views">${plate}
      <figure class="enlargement"><a class="gap-detail" href="${r.image}"><img src="${r.image}" alt="Two derricks facing each other above the open water"></a>
      <figcaption><small>Detail</small> The two derricks inside the outlined area.</figcaption></figure></div>`:plate
    const note=r.note?`<p class="note">${esc(r.note)}</p>`:''
    const link=(r.plate?`<a href="${id}.html#archive=${r.plate}">${r.compare?'Compare with the reconstruction':'View in the player archive'} →</a>`:'')+
      (r.scene?`<a href="${id}.html?scene=${r.scene}">Watch the reconstructed scene →</a>`:'')
    pages.set(path(r),page(r.title+' · '+title,r.text,`
      ${crumb}<article class="detail ${gap?'gap-record':visual?'':'text-only'}">
      ${illustrations}
      <div class="description"><div class="heading"><small>${label(r)}</small><h1>${esc(r.title)}</h1></div><p>${description}</p>
      ${gap?`<aside><small>Dating the reconstruction</small>${note}</aside>`:''}
      <div class="actions"><a href="${esc(r.url)}">${r.image?'Original source':'Open at source'} ↗</a>
      ${r.context?`<a href="${esc(r.context)}">Historical context ↗</a>`:''}${link}</div>
      ${gap?'':note}</div>
      <dl>${[['Creator',r.creator],['Collection',r.holder],['Reference',r.locator],['Use',r.rights||'Link only. Consult the source for reuse terms.'],['Reviewed',r.reviewed]]
        .map(([term,value])=>`<div><dt>${term}</dt><dd${term==='Reference'&&frenchReference?' lang="fr"':''}>${esc(value)}</dd></div>`).join('')}</dl></article>
      ${storiesHere.map(s=>`<a class="read" href="${path(s)}">Read the story &nbsp; <em>${esc(s.title)}</em> →</a>`).join('')}
      <section class="related"><h2>Related records</h2>${r.related.map(k=>itemLink(byId.get(k))).join('')}</section>`))
  }
  for(const s of stories){
    pages.set(path(s),page(s.title+' · '+title,s.intro,`
      ${crumb}<article class="essay"><small>Archive story &nbsp; / &nbsp; ${esc(title)}</small>
      <h1>${esc(s.title)}</h1><p class="lead">${esc(s.intro)}</p>
      ${s.sections.map(([key,heading,body])=>{
        const r=byId.get(key)
        return `${r.image?`<figure><a href="${path(r)}">${image(r)}</a><figcaption><a href="${path(r)}">${esc(r.title)} ↗</a><span>${esc(credit(r))}</span></figcaption></figure>`:''}
          <h2>${esc(heading)}</h2><p>${esc(body)}</p>
          <a class="citation" href="${path(r)}">${esc(r.title)} · ${esc(r.date)} →</a>`
      }).join('')}</article>
      <section class="features"><h2>More stories</h2><div class="stories">${stories.filter(other=>other!==s).map(storyLink).join('')}</div></section>`))
  }
  const panorama=`<figure class="panorama"><a href="${path(cover)}">${image(cover,false)}</a>
      <figcaption><a href="${path(cover)}"><em>${esc(cover.title)}</em>, ${esc(cover.date)} ↗</a>
      <span>${esc(cover.creator)} / ${esc(cover.holder)}</span></figcaption>
    </figure>`
  // The three home features have their own entry point. Lead here with
  // the other essays, keeping the repeated June photograph out of row one.
  const featured=new Set(['open-channel','upstairs','inside-out'])
  const ordered=[...stories].sort((a,b)=>Number(featured.has(a.id))-Number(featured.has(b.id)))
  const feature=`<section class="features" id="stories-${id}"><h2>${multi?esc(title):'Stories from the archive'}</h2><div class="stories">${ordered.map(storyLink).join('')}</div></section>`
  const register=`<div class="register">${records.map(r=>`<div class="kind-${types.indexOf(r.type)}" data-project="${id}" data-type="${esc(r.type)}" data-search="${esc([r.creator,r.locator,r.text,r.note].join(' '))}">${itemLink(r)}</div>`).join('')}</div>`
  return {
    feature:(multi?'':panorama+'\n    ')+(stories.length?feature:''),
    register:multi?`<section class="project" data-project="${id}"><h3>${esc(title)}</h3>${register}</section>`:register
  }
}

// Only the Markdown used by docs/rights.md. Repository paths stay plain text.
export function rightsPage(markdown){
  const inline=text=>esc(text).replace(/\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g,
    (_,label,url,strong,em,code)=>{
      if(label)return url.startsWith('https://')?`<a href="${url}">${label}</a>`:label
      if(strong)return `<strong>${strong}</strong>`
      if(em)return `<em>${em}</em>`
      return `<code>${code}</code>`
    })
  const row=(line,tag)=>'<tr>'+line.split('|').slice(1,-1)
    .map(cell=>`<${tag}>${inline(cell.trim())}</${tag}>`).join('')+'</tr>'
  const body=markdown.trim().split(/\r?\n\r?\n/).map(block=>{
    const heading=block.match(/^(#{1,3}) (.+)$/)
    if(heading){
      const tag='h'+heading[1].length
      return `<${tag}>${inline(heading[2])}</${tag}>`
    }
    if(block.startsWith('|')){
      const [head,,...rows]=block.split(/\r?\n/)
      return `<table><thead>${row(head,'th')}</thead><tbody>${rows.map(line=>row(line,'td')).join('')}</tbody></table>`
    }
    if(block.startsWith('- ')){
      const items=block.slice(2).split(/\r?\n- /)
      return '<ul>'+items.map(item=>`<li>${inline(item)}</li>`).join('')+'</ul>'
    }
    return `<p>${inline(block)}</p>`
  }).join('\n')
  return page('Rights and credits','Licenses, sources and credits for the reconstructions, photographs and recordings.',
    `<article class="rights">${body}</article>`)
}
