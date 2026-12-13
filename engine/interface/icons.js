const icons={
arrowLeft:'M20 12H4m7-7-7 7 7 7',arrowRight:'M4 12h16m-7-7 7 7-7 7',
photos:'M4 6H2v15h17v-2M6 3h16v14H6zM6 14l5-5 3.5 3.5 2.5-2.5 5 5M17.25 7h.5',
more:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M7.5 12h9M12 7.5v9',
minus:'M5 12h14',check:'m4 12 5 5L20 6',link:'M5 19 19 5M7 5h12v12',
frame:'M2.5 7 12 2l9.5 5v10L12 22l-9.5-5zm0 0 9.5 5 9.5-5M12 12v10M2.5 12l9.5 5 9.5-5M7.25 4.5v15m9.5-15v15',
level:'M2 4h20M5 4v16M19 4v16M5 9h14M5 14h14M2 20h20',
hide:'M3 3l18 18M8 5.75Q16 3 22.5 12a20 20 0 0 1-3.4 3.8M5.1 8a20 20 0 0 0-3.6 4q6.2 9.2 14.3 6M10 10a3 3 0 0 0 4.2 4.2',
left:'M14 5l-7 7 7 7',right:'M10 5l7 7-7 7',
compare:'M4 4h5v16H4zM15 4h5v16h-5zM12 2v20',
drag:'M8 6l-6 6 6 6m8-12 6 6-6 6',
tone:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 2v20M15 5v14m3-11v8',
film:'M3 5h18v14H3zM7 5v14M17 5v14M7 12h10M3 9h4m10 0h4M3 15h4m10 0h4',
list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
archive:'M3 5h18v4H3zM5 9v11h14V9M10 13h4',
mute:'M11 4 5.5 9H2v6h3.5l5.5 5zM16 10l5 5m0-5-5 5',
volume:'M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8M18 5q7 7 0 14',
info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M12 11v5m0-9v.6',
play:'M6 4.1q0-1.4 1.4-.65l13 7.7q1.4.85 0 1.7l-13 7.7Q6 21.3 6 19.9Z',
pause:'M6 4h4v16H6zM14 4h4v16h-4z',prev:'M4 5h1.5v14H4zM19 5 8 12l11 7z',next:'M20 5h-1.5v14H20zM5 5l11 7-11 7z',
replay:'M3 12a9 9 0 1 0 3-6.7L3 8m0-6v6h6',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
exit:'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3',
plus:'M5 12h14M12 5v14',close:'M5 5l14 14M5 19 19 5',down:'M5 9l7 7 7-7',
cam:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
measure:'M2 15 15 2l7 7-13 13zM6 11l3 3m0-6 2 2m1-5 3 3',
show:'M1 12Q12-4 23 12 12 28 1 12M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0'}
export function icon(n){
  if(!Object.hasOwn(icons,n))throw Error('Unknown player icon '+n)
  const fill=['play','pause','prev','next'].includes(n)?'currentColor':'none'
  return '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" fill="'+fill+'"><path d="'+icons[n]+'"/></svg>'
}
