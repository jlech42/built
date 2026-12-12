// Schematic plates. Dimensions follow the Bridge District's Design & Construction Stats.
const paper = '#fff1d8', ember = '#ff9b64', mist = '#abcccd', deep = '#20373e'
const path = (d,c=paper,w=1,fill='none',dash='') =>
  `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" ${dash ? 'stroke-dasharray="'+dash+'"' : ''}/>`
const dot = (x,y,r=2.5,c=ember,fill=c,w=1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`
const label = (x,y,t,c=paper,a='middle',size=16) =>
  `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-family="DM, sans-serif" font-size="${size}">${t}</text>`
const n = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('')
const mirror = drawing => drawing + `<g transform="translate(440 0) scale(-1 1)">${drawing}</g>`
function dim(x,x2,y,t){
  return path(`M${x} ${y}H${x2}M${x} ${y-6}v12M${x2} ${y-6}v12`,ember)+
    path(`M${x-3} ${y+3}l6 -6M${x2-3} ${y+3}l6 -6`,ember,1.6)+label((x+x2)/2,y-9,t,ember)
}
function height(x,y,y2){
  return path(`M${x} ${y}V${y2}M${x-6} ${y}h12M${x-6} ${y2}h12`,ember)+
  path(`M${x-3} ${y+3}l6 -6M${x-3} ${y2+3}l6 -6`,ember,1.5)
}
const water = y => path(`M0 ${y}H440`,mist,1.3)+
 n(4,j=>n(10,i=>path(`M${(i*45+j*17)%433} ${y+5+4*j}h${5+((j+2)*(i+7)*7)%29}`,mist,.55)))
const shore = path('M0 99L15 109 28 106 37 115 46 112 53 120 65 122 73 134 89 142 99 153H0M440 114L430 115 414 123 397 119 383 129 376 130 365 151 352 153H440',mist,1,'url(#rock)')+
 path('M0 109L15 114 28 111 36 120 42 120 55 129 63 130 79 143M0 122L20 128 34 125 56 145M440 121L419 129 408 132 398 127 380 135 370 150M440 130L415 138 395 142 390 148',mist,.75)
const planners = () => shore+water(154)+
  path('M86 52V148M354 52V148M86 92Q220 146 354 92M86 92L36 124H404L354 92',paper,1,'none','4 4')+
  mirror(path('M84 91H88V150H84ZM80 154V150H92V154M84 126H88',paper,1,deep))+
  dim(86,354,48,'4,200 ft')+label(220,79,'Main span')+
  path('M174 149H246L235 156H183ZM191 149V139H227V149M203 139V135H220V139M207 135V128H212V135M187 149V133M186 134L194 139',paper,1,deep)+
  n(7,i=>path(`M${195+i*4.6} 142v3`,paper,1.6))+
  label(25,210,'Marin',paper,'start')+label(415,210,'San Francisco',paper,'end')+
  path('M86 187H354',mist,.7,'none','2 4')+dot(86,187)+dot(354,187)
const foundation = () => water(85)+
  path('M0 203L15 200 29 202 41 195 67 198 97 195H313L336 202 372 197 384 200 411 196 440 200V250H0Z',mist,1,'url(#rock)')+
  path('M119 193L128 57H145V42H264V57H281L290 193Z',paper,1.6,'#324d53')+
  path('M145 57H264M127 73H282M126 93H283M125 113H284M124 133H285M122 153H287M121 173H288',mist,.7,'none','3 3')+
  path('M139 42V36H153V22H186V36H194V42M217 42V36H225V22H258V36H271V42M153 36H186M225 36H258',paper,1,'url(#rock)')+
  path('M89 195L93 70H110V179H299V70H316L320 195Z',ember,1.4,'url(#concrete)')+
  path('M88 70H46V55',ember)+dot(101,70)+label(19,45,'Fender',ember,'start')+
  label(204,129,'Concrete pier')+label(333,63,'Low water',mist,'start')+
  height(346,85,195)+label(356,144,'110 ft',ember,'start')+
  label(205,226,'Bedrock',paper)
const towers = () => {
  const leg=path('M199 203V161H200V113H201V58H202V21H208V58H209V113H210V161H211V203Z',ember,1.3,'#713e2f')+
    path('M203 202V60M205 202V22M207 202V61M200 161H210M201 113H209M202 58H208',ember,.65)+
    path('M196 210L198 203H212L214 210',paper,1,'url(#rock)')
  return water(218)+path('M191 218V210H249V218',paper,1,'url(#rock)')+
   mirror(leg)+path('M211 201L229 185M229 201L211 185M211 185L229 169M229 185L211 169M211 185H229M211 169H229M211 201H229',ember,2)+
   [23,53,87,123].map((y,i)=>path(`M${208+i} ${y+10}l3 -4H${229-i}l3 4V${y}H${208+i}Z`,ember,1.3,'#844732')+
      n(7,j=>path(`M${211+j*3} ${y+1}v4`,ember,.6))).join('')+
   path('M177 153H263M176 156H264M211 156V162H229V156',paper,1.35,deep)+
   path('M116 21H198M242 21H330M116 218H190M267 153H330',mist,.9,'none','3 3')+
   height(116,21,218)+height(330,21,153)+
   label(103,112,'746 ft',ember,'end')+label(103,134,'over water',paper,'end')+
   label(341,74,'500 ft',ember,'start')+label(341,96,'above',paper,'start')+label(341,116,'roadway',paper,'start')
}
const footwalks = () => {
  // Perspective detail of one hanging walkway before the main cables were spun.
  const left=t=>[28+287*t,176+88*t-214*t*t]
  const right=t=>[136+211*t,228-13*t-161*t*t]
  const rail=(side,t)=>[side(t)[0],side(t)[1]-(54-41*t)]
  const curve=(side,k=0)=>n(61,i=>`${i?'L':'M'}${side(i/60)[0]} ${side(i/60)[1]-k*(54-41*i/60)}`)
  return path('M298 15H310V99H298ZM351 15H363V99H351ZM310 17H351V24H310ZM310 59H351V66H310Z',mist,1,'url(#rock)')+
  path('M311 28L317 24H344L350 28M311 70L317 66H344L350 70',mist)+
  path('M28 176Q171.5 220 315 50L347 54Q241.5 221.5 136 228Z',paper,.8,deep)+
  n(44,i=>{let t=1-Math.pow(1-i/44,1.7);return path(`M${left(t)}L${right(t)}`,mist,.8)})+
  [left,right].map(s=>path(curve(s),ember,2.1)+path(curve(s,1),paper,1.5)+
    path(curve(s,.48),paper,.85)+n(11,i=>{let t=1-Math.pow(1-i/10,1.42);return path(`M${s(t)}L${rail(s,t)}`,paper,1.1)})).join('')+
  path('M65 125V71H139',ember)+dot(65,125)+label(30,58,'Hand line',ember,'start')+
  path('M254 171L288 204H412',ember)+dot(254,171)+label(411,194,'Catwalk',ember,'end')+
  path('M110 196h7l8 -34 13 30h7M125 162l2 -29M127 134l10 12 14 -1M127 134l-10 9 -7 -5',paper,2.1)+
  dot(127,127,5,paper,deep)+path('M121 125L134 125M122 124Q127 116 132 124Z',paper,1.4)
}
const cables = () => {
  // Hexagonal packing of the 61 strands, exaggerated spacing for legibility.
  let strands=''
  for(let q=-4;q<=4;q++) for(let r=-4;r<=4;r++){
    if(Math.abs(q+r)>4)continue
    const x=119+18*(q+r/2),y=112+15.59*r
    const selected=q===3&&r===-2
    strands+=dot(x,y,8.6,selected?ember:paper,selected?'#a35335':'url(#wire)',.9)
  }
  return dot(119,112,90,ember,deep,3)+dot(119,112,85,ember,deep,1)+strands+
  dim(29,209,233,'36⅜ in')+
  path('M155 81L185 59H252M197 157L224 188H252',ember,1.15)+dot(155,81)+dot(197,157)+
  label(232,46,'61 strands',ember,'start',18)+label(232,84,'452 wires per strand',paper,'start')+
  label(232,117,'27,572 wires in all',paper,'start')+
  label(232,177,'Outer wrapping',ember,'start')
}
const truss = () =>
 path('M0 51Q221 109 440 97',paper,3)+
 n(4,i=>{const x=40+120*i,t=x/440,y=51+116*t-70*t*t
 return path(`M${x-2} ${y}V154M${x+2} ${y}V154`,paper,1.1)+
 path(`M${x-6} ${y-5}l12 ${3-i}v10l-12 ${-3+i}Z`,ember,1.2,deep)})+
 path('M0 153H440M0 157H440M0 213H440M0 217H440',ember,1.6)+
 n(5,i=>{let x=-80+120*i;return path(`M${x} 157l60 56 60 -56M${x+60} 157V213M${x+120} 157V213`,ember,2)+
 n(3,j=>dot(x+j*60,j===1?213:157,3,ember,deep))})+
 path('M160 41V70M280 41V81',mist,.9,'none','3 3')+dim(160,280,37,'50 ft spacing')+
 label(100,116,'Suspender')+label(100,137,'ropes')+
 label(220,239,'Stiffening truss',ember)
const roadway = () =>
 dim(40,400,42,'90 ft overall')+dim(100,340,95,'60 ft roadway')+
 mirror(path('M40 47V105M100 101V135',mist,1,'none','3 3')+
  path('M40 148V112H48V148M40 120H48M40 140H48M53 145V110H64V145M56 110V145M61 110V145',paper,1.1)+
  path('M40 145H100V158H40ZM55 158V206H72V158M52 206H75V211H52ZM56 164L70 177 56 190 70 204M80 145V141H100V145',paper,1,'url(#rock)')+
  path('M100 158L68 184M68 190L103 158',mist,1.15))+
 path('M100 147Q220 139 340 147V158H100Z',ember,1.5,'url(#concrete)')+
 path('M72 161H368V171H72ZM72 166H368',paper,1.1)+
 n(12,i=>path(`M${104+i*21} 158v13`,paper,1.4))+
 path('M220 149L242 202H273',ember)+dot(220,149)+label(220,227,'Concrete deck',ember)
const complete = () => {
  const cableY=t=>89+82*t*(1-t)
  return shore+water(154)+
   path('M20 123H420M20 126H420M20 130H420',paper,1)+
   n(40,i=>path(`M${20+10*i} 126l5 4 5 -4`,mist,.7))+
   mirror(path('M124 148V84H129V148ZM121 154V148H132V154ZM69 147V117H75V149ZM42 130V138M58 130V143',paper,1,deep)+
   path('M72 121Q96 112 126 89',ember,1.9)+
   n(8,i=>{let t=(i+1)/9;return path(`M${72+54*t} ${121-18*t-14*t*t}V123`,paper,.85)}))+
   path('M126 89Q220 130 314 89',ember,2)+n(31,i=>path(`M${126+188*(i+1)/32} ${cableY((i+1)/32)}V123`,paper,.8))+
   path('M20 52V94M420 52V106M72 153V216M368 153V216',mist,.9,'none','3 3')+
   dim(20,420,47,'8,981 ft including approaches')+
   dim(72,368,218,'6,450 ft suspended')
}
const drawings=[planners,foundation,towers,footwalks,cables,truss,roadway,complete]
const names=['Planned main span between Marin and San Francisco, 4,200 feet','South pier and fender. The foundation reaches 110 feet below mean low water.','Tower elevation, 746 feet above water and 500 feet above roadway','A temporary catwalk and hand lines leading up to a tower','Main cable section, 61 strands with a total of 27,572 wires','Suspender ropes spaced 50 feet apart support the truss','Roadway cross section, 60 feet between curbs and 90 feet overall','Bridge length, 8,981 feet overall with a 6,450-foot suspension span']
export function plate(index){
  return `<svg class="diagram" viewBox="0 0 440 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${names[index]}" stroke-linejoin="round" stroke-linecap="round">
  <defs><pattern id="rock" patternUnits="userSpaceOnUse" width="6" height="6">${path('M-1 1L1 -1M0 6L6 0M5 7L7 5','#739293',.6)}</pattern>
  <pattern id="wire" patternUnits="userSpaceOnUse" width="4" height="4">${dot(1,1,.6,paper)+dot(3,3,.6,mist)}</pattern>
  <pattern id="concrete" patternUnits="userSpaceOnUse" width="6" height="6">${path('M0 0L6 6M0 6L6 0',ember,.65)}</pattern></defs>
  ${drawings[index]()}</svg>`
}
