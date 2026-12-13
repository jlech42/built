import {day,state,foundationAt} from '../construction/timeline.js'
import {clamp,during,mix,level,plate,deck,summit} from '../research/survey.js'

// A long lens makes the working fronts easier to read. A different
// composition on phones leaves room on the right, even below the sixth
// floor. All positions are projected from the model, including each setback.
export function levelView(t,aspect){
  const s=state(t), steel=Math.floor(s.steel),stone=Math.floor(s.stone)
  const height=level(Math.max(1,s.steel))+s.mast*(summit-deck)
  const bottom=s.mast?deck:s.stone>=6?level(s.stone):s.steel>17?level(6):0
  const y=height*.58+bottom*.42-4
  const low=1-during(height,15,66)
  const narrow=1-during(aspect,.65,1.2)
  const span=Math.max(108+low*37,(height-bottom+41)*1.53,(117+61*low)/aspect)
  const eye=[236,y+12+low*136,-112],target=[0,y,0]
  const visible=span+22*narrow
  const pose={eye,target,vertical:360/Math.PI*Math.atan(visible/494),
    fx:mix(.548,.31,narrow),fy:mix(.439,.339,narrow)}
  const tags=[]
  function mark(what,label,x,at,z){tags.push({what,label,position:[x,at,z]})}
  function front(what,n){
    const p=plate(n)
    mark(what,'Floor '+n,p.w-.18,level(n),-p.parts[0][2]+.74)
  }
  if(steel<1){
    mark('Sidewalk','Street level',2,.12,-34.6)
    const {x,z,pour,bed,col}=foundationAt(27.9,-8.6)
    if(t<pour)mark('Excavation','Rock',x,-10.3,z)
    else if(t<bed)mark('Bearing','Concrete',x,-10.52+1.39*during(t,pour,pour+1.7),z)
    else if(t<col)mark('Foundations','Grillage',x,-8.46,z)
    else mark('Basement','Column',x,-4.5,z)
  }else if(s.mast>0){
    mark('Mooring mast',s.mast===1?'1,250 ft':'Steel',0,height,0)
    mark('Outdoor deck','1,050 ft',20,deck,-13)
  }else{
    const p=plate(steel-1)
    mark(steel===86?'Outdoor deck':'Steel','Floor '+steel,p.w-.46,level(steel),-p.parts[0][2]+.48)
    if(s.trim>=6&&s.trim<86)front('Metal trim',Math.floor(s.trim))
    if(stone>=6&&stone<85)front('Limestone',stone)
    else if(steel>=8&&steel<30)front('Setback',6)
    else if(steel<8)mark('Sidewalk','Street level',59,.14,-31)
  }
  return {pose,tags}
}
export function guideCaption(t){
  const {steel,stone,trim,mast}=state(t)
  if(steel<1)return 'The sidewalk marks street level. The first derricks and column bases stand below it, in two future basement stories.'
  if(steel<8)return 'The first five stories run almost the length of the block. The sixth floor marks the first big setback.'
  if(trim<6)return 'A narrower footprint leaves space on the sixth floor for materials and the equipment that will move them.'
  if(stone<6)return 'The first metal frames outline the window openings. Limestone will cover the brickwork between them.'
  if(mast>0)return mast<1?'The mast adds another 200 feet to the frame above the 86th floor. Its upper rings carry the observation rooms.':
    'The original tower measured 1,250 feet from the sidewalk to the mooring head. The radio antenna came later.'
  const record=[day(726),day(903)].includes(Math.floor(t))
  const gap=Math.floor(steel)-Math.floor(stone)
  if(gap<3)return 'The limestone has nearly caught the steel. Work on the observation tower will change the silhouette one last time.'
  return record?'The builders recorded all three levels on this date. The limestone trailed the steel by '+gap+' floors.':
    'Steel leads the stonework by about '+gap+' floors. The model estimates each crew’s progress between dated records.'
}
// Place labels in reading order. Leader lines absorb any additional offset
// needed to keep neighboring labels distinct on narrow screens.
export function projectTags(tags,camera,width,height,bounds){
  const v=camera.position.clone()
  const phone=width/height<1.1
  const x=width-clamp(width*(phone?.306:.194),phone?109:126,342)
  const pad=height<540?20:29
  const minY=Math.max(81,height*.157,bounds?bounds.top+pad:0)
  const limit=bounds?(x<bounds.textRight?bounds.textTop:bounds.bottom)-pad:height
  const maxY=Math.min(limit,height-(phone?height*.49:Math.max(78,height*.21)))
  const gap=Math.min(clamp(height*.088,42,88),(maxY-minY)/Math.max(1,tags.length-1))
  let bottom=minY-gap
  return tags.map((tag,i)=>{
    v.fromArray(tag.position).project(camera)
    const px=(v.x+1)*width/2,py=(1-v.y)*height/2
    // Reserve space for lower labels before placing this one. Shifting the
    // whole column afterward can push a high floor above the header.
    const y=bottom=clamp(py,bottom+gap,maxY-gap*(tags.length-1-i))
    return {...tag,px,py,x,y}
  })
}
