// Design example only. No DOM, rendering, playback state or parallel clock.
function check(ok,message){
  if(!ok)throw new Error(message)
}

function index(rows,kind){
  const table=new Map()
  for(const row of rows){
    check(typeof row.id==='string' && row.id.trim() && !table.has(row.id),
      `Invalid or duplicate ${kind} ID ${row.id}`)
    table.set(row.id,row)
  }
  return id=>{
    check(table.has(id),`Unknown ${kind} ID ${id}`)
    return table.get(id)
  }
}

export function createStory({id,chapters,events,subjects,sources,items}){
  const chapter=index(chapters,'chapter')
  const subject=index(subjects,'subject')
  const source=index(sources,'source')
  const item=index(items,'archive')
  for(const s of subjects)check(['engineering','people'].includes(s.kind) && s.name,'Invalid subject')
  for(const s of sources)check(s.title && s.url && s.locator,'Incomplete citation')

  const resolved=events.map(event=>{
    const {start,end,when,question,claims,related}=event
    const parent=chapter(event.chapter)
    check(0<=parent.start && parent.start<=start && start<end && end<=parent.end && parent.end<=1 &&
      [parent.start,start,end,parent.end].every(Number.isFinite),`Invalid interval for ${event.id}`)
    check(when.label && ['day','season','range'].includes(when.precision),'Missing date or precision')
    check(question && claims.length && event.subjects.length,'Incomplete event')
    return {...event,chapter:parent,subjects:event.subjects.map(subject),
      claims:claims.map(claim=>{
        check(claim.text && ['documented','inferred','illustrative','unknown'].includes(claim.status),
          'Invalid claim')
        check(!['documented','inferred'].includes(claim.status) || claim.sources.length,
          'Missing evidence')
        return {...claim,sources:claim.sources.map(source)}
      }),
      related:related.map(link=>{
        const plate=item(link.item)
        check(link.note && ['context','comparison'].includes(link.use),'Explain the relationship')
        if(link.use==='comparison'){
          check(plate.match && plate.p>=start && (plate.p<end || end===1 && plate.p===1),
            'Comparison needs a matched view within the event')
        }
        return {...link,item:plate}
      })}
  }).sort((a,b)=>a.start-b.start)
  const byId=index(resolved,'event')
  for(let i=1;i<resolved.length;i++)check(resolved[i-1].end<=resolved[i].start,'Overlapping events')

  function at(p){
    check(Number.isFinite(p) && p>=0 && p<=1,'Invalid playhead')
    return resolved.find(e=>e.start<=p && (p<e.end || p===1 && e.end===1)) ?? null
  }
  return {id,byId,at}
}
