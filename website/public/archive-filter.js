// Keep filters in the URL so Back, refresh and shared searches agree.
const form=document.querySelector('form[role=search]')
const {q,type,project}=form.elements
const rows=[...document.querySelectorAll('.register > div')]
const params=new URLSearchParams(location.search)
q.value=params.get('q')??params.get('query')??''
type.value=params.get('type')||''
project.value=params.get('project')||''
for(const field of [project,type])if(field.selectedIndex<0)field.value=''
function filter(){
  const terms=q.value.toLowerCase().trim().split(/\s+/)
  let count=0
  for(const row of rows){
    const haystack=(row.textContent+' '+row.dataset.search).toLowerCase()
    row.hidden=!!(project.value && project.value!==row.dataset.project) || !!(type.value && type.value!==row.dataset.type) || !terms.every(t=>haystack.includes(t))
    if(!row.hidden)count++
  }
  form.querySelector('output').textContent=count+' of '+rows.length
  document.getElementById('empty').hidden=!!count
}
function update(){
  const url=new URL(location.href)
  url.searchParams.delete('query')
  for(const field of [q,type,project]){
    if(field.value)url.searchParams.set(field.name,field.value)
    else url.searchParams.delete(field.name)
  }
  url.hash='records'
  history.replaceState(null,'',url)
  filter()
}
form.addEventListener('input',update)
form.addEventListener('submit',e=>{e.preventDefault();update()})
form.addEventListener('reset',e=>{
  e.preventDefault()
  q.value=type.value=project.value=''
  update()
  q.focus()
})
q.hidden=false
filter()
window.addEventListener('pageshow',filter)
