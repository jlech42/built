// Keep filters in the URL so Back, refresh and shared searches agree.
const form=document.querySelector('form[role=search]')
const {q,type}=form.elements
const rows=[...document.querySelectorAll('.register > div')]
const params=new URLSearchParams(location.search)
q.value=params.get('q')||''
type.value=params.get('type')||''
if(type.selectedIndex<0)type.value=''
function filter(){
  const terms=q.value.toLowerCase().trim().split(/\s+/)
  let count=0
  for(const row of rows){
    const haystack=(row.textContent+' '+row.dataset.search).toLowerCase()
    row.hidden=!!(type.value && type.value!==row.dataset.type) || !terms.every(t=>haystack.includes(t))
    if(!row.hidden)count++
  }
  form.querySelector('output').textContent=count+' of '+rows.length
  document.getElementById('empty').hidden=!!count
}
function update(){
  const url=new URL(location.href)
  for(const field of [q,type]){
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
  q.value=type.value=''
  update()
  q.focus()
})
form.hidden=false
filter()
window.addEventListener('pageshow',filter)
