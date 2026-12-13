// Generate permanent, script-independent pages. Only the catalogue filter needs JS.
import {collection} from '../projects/golden-gate/research/collection.mjs'
import {archive} from '../projects/golden-gate/interface/archive.js'
import {moments} from '../projects/golden-gate/cinematography/moments.js'

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function check(ok,message){
  if(!ok)throw new Error('Archive · '+message)
}

export function catalogue(data,plates=[],shots=[]){
  const ids=new Set()
  function identify(id){
    check(/^[a-z][a-z0-9-]*$/.test(id) && !ids.has(id),'Invalid or duplicate ID '+id)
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
      check(record[field]?.trim(),entry.id+' needs '+field)
    check(['day','month','year','range','approximate','unknown'].includes(record.precision),'Missing precision '+entry.id)
    check(!record.scene || shots.some(m=>m.key===record.scene),'Unknown scene '+entry.id)
    for(const url of [record.url,record.context].filter(Boolean))check(new URL(url).protocol==='https:','Unsafe link '+entry.id)
    const key=record.url+'|'+record.locator
    check(!seen.has(key),'Duplicate source '+entry.id)
    seen.add(key)
    check(!record.image && !record.video || record.rights,'Missing reproduction basis '+entry.id)
    record.access=record.image?'Reproduction':'Link only'
    record.reviewed=entry.reviewed||data.reviewed
    check(/^\d{4}-\d\d-\d\d$/.test(record.reviewed),'Missing review date '+entry.id)
    return record
  })
  const byId=new Map(records.map(r=>[r.id,r]))
  for(const r of records)for(const other of r.related)
    check(other!==r.id && byId.has(other),'Invalid connection '+r.id+' → '+other)
  for(const story of data.stories){
    identify(story.id)
    check(byId.get(story.cover)?.image,'Missing cover '+story.id)
    for(const [id,heading,body] of story.sections)check(byId.has(id)&&heading&&body,'Invalid section '+id)
  }
  return {...data,records,byId,path:r=>data.id+'-'+r.id+'.html'}
}
export const bridge=catalogue(collection,archive().items,moments)

export function playerRecords({records,path}=bridge){
  return '<template id="records">'+records.map(r=>
    r.scene?`<a id="scene-${esc(r.scene)}" href="${path(r)}">The record behind this scene: ${esc(r.title)} →</a>`:
    r.plate?`<a id="plate-${esc(r.plate)}" href="${path(r)}">Full record and sources →</a>`:''
  ).join('')+'</template>'
}

function page(title,description,content){
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Built by Humans</title>
<meta name="description" content="${esc(description)}">
<!-- built:head -->
<link rel="stylesheet" href="archive.css">
</head>
<body>
<header><a class="wordmark" href="./"><!-- built:mark -->Built by Humans</a>
<nav aria-label="Main"><a href="./#collection">Projects</a><a href="archive.html">Archive</a><a href="./#about">About</a></nav></header>
<main>${content}</main>
<footer><a href="archive.html#records">Browse the archive</a><a href="rights.html">Rights and credits</a></footer>
</body></html>`
}

export function archivePages(data=bridge){
  const {id,title,records,stories,byId,path}=data
  const pages=new Map()
  const image=(r,lazy=true)=>`<img ${lazy?'loading="lazy" ':''}src="${esc(r.image)}" alt="${esc(r.alt||r.title)}">`
  const label=r=>esc(r.type)+' &nbsp;·&nbsp; '+esc(r.date)
  const itemLink=r=>`<a class="record" href="${path(r)}">
    ${r.image?image(r):'<span class="blank" aria-hidden="true">↗</span>'}
    <span><small>${label(r)}</small><strong>${esc(r.title)}</strong></span>
    <span class="holder">${esc(r.holder)}</span><span aria-hidden="true">→</span></a>`
  const storyLink=s=>`<a class="story" href="${path(s)}">${image(byId.get(s.cover))}
    <h3>${esc(s.title)} <span aria-hidden="true">↗</span></h3><p>${esc(s.intro)}</p></a>`
  const cover=byId.get(data.cover)
  const types=[...new Set(records.map(r=>r.type))].sort()
  pages.set('archive.html',page(title+' archive',data.intro,`
    <section class="mast">
      <div><small>The archive &nbsp; / &nbsp; ${records.length} records</small><h1>${esc(title)}</h1></div>
      <p>${esc(data.intro)}</p>
    </section>
    <figure class="panorama"><a href="${path(cover)}">${image(cover,false)}</a>
      <figcaption><a href="${path(cover)}"><em>${esc(cover.title)}</em>, ${esc(cover.date)} ↗</a>
      <span>${esc(cover.creator)} / ${esc(cover.holder)}</span></figcaption>
    </figure>
    <section class="features"><h2>Stories from the archive</h2><div class="stories">${stories.map(storyLink).join('')}</div></section>
    <section id="records"><h2>The records</h2>
      <form hidden role="search"><input type="search" name="q" placeholder="Search people, places and records" aria-label="Search records">
      <select name="type" aria-label="Record type"><option value="">All formats</option>${types.map(t=>'<option>'+esc(t)+'</option>').join('')}</select>
      <button type="reset">Clear</button><output aria-live="polite"></output></form>
      <div class="register">${records.map(r=>`<div data-type="${esc(r.type)}" data-search="${esc([r.creator,r.locator,r.text,r.note].join(' '))}">${itemLink(r)}</div>`).join('')}</div>
      <p hidden id="empty">No records match. Try a different name or clear the filters.</p>
    </section><script src="archive-filter.js" defer></script>`))

  const crumb=`<a class="crumb" href="archive.html">← &nbsp; ${esc(title)} archive</a>`
  const credit=r=>r.creator===r.holder?r.holder:r.creator+' / '+r.holder
  for(const r of records){
    const storiesHere=stories.filter(s=>s.sections.some(([key])=>key===r.id))
    const visual=r.video?`<video controls playsinline preload="none" aria-label="${esc(r.alt)}" poster="${r.image}" src="${r.video}"></video>`:
      r.image?`<a href="${r.image}" aria-label="Open full image">${image(r,false)}</a>`:''
    const link=r.plate?`<a href="${id}.html#archive=${r.plate}">${r.compare?'Compare with the reconstruction':'View in the player archive'} →</a>`:
      r.scene?`<a href="${id}.html?scene=${r.scene}">Watch the reconstructed scene →</a>`:''
    pages.set(path(r),page(r.title+' · '+title,r.text,`
      ${crumb}<article class="detail ${visual?'':'text-only'}">
      ${visual?`<figure>${visual}<figcaption>${esc(credit(r))}</figcaption></figure>`:''}
      <div><small>${label(r)}</small><h1>${esc(r.title)}</h1><p>${esc(r.text)}</p>
      <div class="actions"><a href="${esc(r.url)}">${r.image?'Original source':'Open at source'} ↗</a>
      ${r.context?`<a href="${esc(r.context)}">Historical context ↗</a>`:''}${link}</div>
      ${r.note?`<p class="note">${esc(r.note)}</p>`:''}</div>
      <dl>${[['Creator',r.creator],['Collection',r.holder],['Reference',r.locator],['Use',r.rights||'Link only. Consult the source for reuse terms.'],['Reviewed',r.reviewed]]
        .map(([term,value])=>`<div><dt>${term}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl></article>
      ${storiesHere.map(s=>`<a class="read" href="${path(s)}">Read the story &nbsp; <em>${esc(s.title)}</em> →</a>`).join('')}
      <section class="related"><h2>Related records</h2>${r.related.map(k=>itemLink(byId.get(k))).join('')}</section>`))
  }
  for(const s of stories){
    pages.set(path(s),page(s.title+' · '+title,s.intro,`
      ${crumb}<article class="essay"><small>Archive story &nbsp; / &nbsp; ${esc(title)}</small>
      <h1>${esc(s.title)}</h1><p class="lead">${esc(s.intro)}</p>
      ${s.sections.map(([key,heading,body])=>{
        const r=byId.get(key)
        return `${r.image?`<figure><a href="${path(r)}">${image(r)}</a><figcaption>${esc(credit(r))}</figcaption></figure>`:''}
          <h2>${esc(heading)}</h2><p>${esc(body)}</p>
          <a class="citation" href="${path(r)}">${esc(r.title)} · ${esc(r.date)} →</a>`
      }).join('')}</article>
      <section class="features"><h2>More stories</h2><div class="stories">${stories.filter(other=>other!==s).map(storyLink).join('')}</div></section>`))
  }
  return pages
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
