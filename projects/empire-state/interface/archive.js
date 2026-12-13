import {external,noteFigure} from '../../../engine/interface/ui.js'
import {icon} from '../../../engine/interface/icons.js'
import {sources,prints} from '../research/archive.js'
import {chapters} from '../research/history.js'
import {clock,day,dateLabel} from '../construction/timeline.js'
import {moments,momentAt} from '../cinematography/moments.js'
import {matches} from '../cinematography/photographs.js'

export const archive={
  first:({p,index,mode})=>(mode==='story'&&momentAt(p*clock.duration)?.key)||(index>=6?'october':'june'),
  items:prints.map(print=>{
    const scene=moments.find(m=>m.key===print.id)
    return {
      ...print,ratio:print.width/print.height,section:print.plan?'plans':'photos',
      note:scene?'This scene interprets Hine’s composition. The exact day and the worker movements are unknown.':undefined,
      match:scene||matches[print.id]?'empire-state/archive/'+print.id+'-model.webp':null,
      p:scene?scene.p:print.code?clock.pos(day(print.code)):null,links:[[print.url,'Original source']],featured:print.id==='june'
    }
  })
}
export function notes(i){
  const c=chapters[i],photo=prints.find(item=>item.id===c.image)
  const checkpoint=i===4?726:i===5?903:null
  const guide=checkpoint?'<button class="backLink jumpGuide" data-camera="guide" data-location="'+clock.pos(day(checkpoint))+'"><i>'+icon('level')+'</i>'+
    'See the floors on '+dateLabel(day(checkpoint)).split(',')[0]+'</button>':''
  return '<h3>'+c.question+'</h3><p>'+c.one+'</p>'+noteFigure(photo)+'<p>'+c.two+'</p>'+
    '<small>'+c.cite+'</small>'+guide
}

export const about=`
    <h3>How do you build a tower with nowhere to put its parts?</h3>
    <p>For 410 days, the Empire State Building was a factory that kept moving upward. Ironworkers set the frame. Cars ran on tracks high above the street. By July, men near the ground were still working on stone while others were starting the 44th floor.</p>
    <p>Designed by Shreve, Lamb &amp; Harmon and built by Starrett Brothers &amp; Eken, the tower opened on May 1, 1931. This story begins on the official start date, March 17, 1930. Demolition of the Waldorf-Astoria and excavation had already begun.</p>
    <h4>Exploring the model</h4>
    <p>The <b>Floor guide</b> follows the leading crews. In the camera menu, choose <b>Whole building</b> or <b>Working floor</b> to rotate the live model by dragging sideways. <b>Steel frame</b> removes floors and exterior finishes. On devices without WebGL2, a recording of the story replaces the live camera and frame tools.</p>
    <h4>Reading the evidence</h4>
    <p>The builders’ dated photographs, the architects’ plans and the published elevations anchor the timeline. Dates between records are interpolated. Watch how the open frame, metal trim and limestone rise at different rates.</p>
    <p>The model shows the original 1,250-foot tower. The later broadcast antenna is omitted. The frame, work platforms, setbacks and mast are simplified. The engineers’ documents refer to several roof and platform heights. Here, floor 86 is the outdoor deck at 1,050 feet.</p>
    <p>Four studies follow Lewis Hine onto the steel. The camera moves into his composition, then the original photograph appears. Choose <b>Compare photo</b> to inspect the differences. The placement of these scenes in the story is illustrative. The exact dates of the exposures are unknown.</p>
    <p>Camera positions are estimates fitted to the prints. Crew movements, hoist routes, floor-by-floor timing, surrounding city, sounds, weather and opening lights are illustrative. The workers are representative figures. The title image is an AI-generated illustration.</p>
`
export const bibliography='<p>The letters in the field notes refer to these records. Page numbers use the printed editions.</p>'+
  sources.map(([id,name,credit,url])=>external(url,'<span><small>'+id+'</small>'+name+'<em>'+credit+'</em></span>')).join('')+
  '<h4>Image credits</h4><p>Photographs and drawings published in 1930 are reproduced from <em>The Architectural Forum</em>, via USModernist and Wikimedia Commons. The archive credits each creator and links to its source. The Preus Museum identifies no known copyright restrictions on the two Hine studies. The two Met images are CC0.</p>'+
  '<p>The six comparison views and chapter images were rendered from this reconstruction. The original prints retain their proportions. Drag the divider to see differences in the equipment, surrounding blocks and progress of individual crews.</p>'+
  '<h4>Sound</h4><p>Vintage traffic and riveting effects help recreate the climb from the street to the steelwork.</p>'+
  external('sound-credits.html','Sound credits')
