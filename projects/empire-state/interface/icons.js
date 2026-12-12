export const $=id=>document.getElementById(id)
const lines={
  left:'M20 12H4m7-7-7 7 7 7',
  right:'M4 12h16m-7-7 7 7-7 7',
  chapters:'M8.5 5.5H22M8.5 12H22M8.5 18.5H22M2 5.5h1.9M2 12h1.9M2 18.5h1.9',
  archive:'M4 5H2v16h17v-2M6 3h16v14H6zM6 14l5-5 3.5 3.5 2.5-2.5 5 5M17.25 7h.5',
  mute:'M11 4 5.9 8.4H2v7.2h3.9L11 20zM16 9l6 6m-6 0 6-6',
  sound:'M11 4 5.9 8.4H2v7.2h3.9L11 20zM15 8a6 6 0 0 1 0 8M18 4a10 10 0 0 1 0 16',
  info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 10.8V17M12 7.1v.4',
  play:'M5.8 2.9 21 12 5.8 21.1Z',
  pause:'M5.1 3H10v18H5.1zm8.9 0h4.9v18H14z',
  replay:'M3.4 10a8.9 8.9 0 1 1 .65 6M3.4 4v6H9',
  prev:'M5.6 4v16M18.6 4 7 12l11.6 8z',
  next:'M18.4 4v16M5.4 4 17 12 5.4 20z',
  plus:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M7.5 12h9M12 7.5v9',
  minus:'M5 12h14',add:'M5 12h14M12 5v14',
  compare:'M12 1v22M8 4H2v16h6M16 4h6v16h-6',
  frame:'M2.5 7 12 2l9.5 5v10L12 22l-9.5-5zm0 0 9.5 5 9.5-5M12 12v10M2.5 12l9.5 5 9.5-5M7.25 4.5v15m9.5-15v15',
  camera:'M13.6 4H9.4L7 7H2v13h20V7h-5.9L14 4ZM16.2 13a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 1 1 8.4 0',
  level:'M2 4h20M5 4v16M19 4v16M5 9h14M5 14h14M2 20h20',
  down:'m5 9 7 7 7-7',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
  shrink:'M3 9h6V3m6 0v6h6m0 6h-6v6M9 21v-6H3',
  close:'M5 5l14 14M5 19 19 5',
  show:'M1.5 12Q12-3 22.5 12 12 27 1.5 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  hide:'M3 3l18 18M8 5.75Q16 3 22.5 12a20 20 0 0 1-3.4 3.8M5.1 8a20 20 0 0 0-3.6 4q6.2 9.2 14.3 6M10 10a3 3 0 0 0 4.2 4.2',
  both:'M9 7l-5 5 5 5M15 7l5 5-5 5',
  zoom:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M6 10.5h9M10.5 6v9',
  link:'M5 19 19 5M7 5h12v12',
  check:'m4 12 5 5L20 6'
}
export function icon(name){
  const filled=['play','pause'].includes(name)
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(filled?.9:1.65)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+lines[name]+'"/></svg>'
}
export function icons(){
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
}
export function label(id,text,art){
  const b=$(id)
  b.title=text
  b.setAttribute('aria-label',text)
  if(art)b.querySelector('i').innerHTML=icon(art)
}
