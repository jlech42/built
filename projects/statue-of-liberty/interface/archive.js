import {external,noteFigure} from '../../../engine/interface/ui.js'
import {views} from '../cinematography/archive.js'
import {chapters,clock} from '../construction/sequence.js'

const photos=[
  ['The rising robe','Paris · 1881–83','The lower folds are already in place inside the wooden staging. The rectangular tower of iron still rises above them.',
    'The camera follows the base and outer scaffold posts.','Pierre Petit · Library of Congress'],
  ['The workshop yard','Paris · 1881–83','Look at the ground beside the scaffold. The head and torch are waiting there while the lower half of the body stands upright.',
    'The crane and the workshop roof guide this view.','Library of Congress'],
  ['At the exposition','Paris · 1878','A visitor could see the face up close years before it rose above New York Harbor.',
    'The chin and crown guide this angle.','Library of Congress']
]
export const archive={
  first:({index})=>index===2?'14924':index===4?'14922':'14921',
  items:views.map(({id,t,width},i)=>{
    const [name,date,caption,note,credit]=photos[i]
    return {
      name,date,caption,credit,note:note+' The alignment is approximate.',
      id:String(id),p:clock.pos(t),ratio:width/1024,src:'statue-of-liberty/'+id+'.jpg',
      match:'statue-of-liberty/view'+id+'.webp',
      links:[['https://www.loc.gov/resource/ds.'+id+'/','Library of Congress · ds.'+id]]
    }
  })
}
export const about=`
  <h3>The statue they built twice</h3>
  <p>How can a hollow copper figure stand up to a harbor wind? In Paris, workers fit the copper around an iron pylon inside a timber scaffold. In New York, they climb the pylon to assemble the statue again.</p>
  <h4>Exploring the model</h4>
  <p>Choose <b>Orbit view</b> to rotate the figure by dragging sideways. Use <b>Cutaway</b> during either assembly to uncover the iron support. Without WebGL2 the story uses a still for each chapter.</p>
  <h4>Reading the evidence</h4>
  <p>The milestones follow the National Park Service. Intermediate dates, lifts, dismantling, color, vessel, scenery, sound and weather are interpretations. The opening workshop demonstrates the copper-forming method. The arrangement of tools and the pattern of seams are illustrative. Work on the foundation began in 1883 and overlapped the Paris assembly. The story rejoins it in 1885.</p>
  <p>The figure uses a scaled, cropped and simplified scan of a replica. Fine details, including the torch, differ from the 1886 original. The iron and stonework are schematic. The Library of Congress photographs guide the Paris comparisons.</p>`
const records=[
  ['https://www.nps.gov/stli/learn/historyculture/places_creating_statue.htm','National Park Service · Construction history'],
  ['https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm','Dimensions and materials'],
  ['https://www.nps.gov/stli/learn/historyculture/liberty-island-a-chronology.htm','Liberty Island chronology'],
  ['https://www.npshistory.com/handbooks/historical/11/hh11g.htm','Historical handbook · The pedestal'],
  ['https://npgallery.nps.gov/pdfhost/docs/NRHP/Text/66000058.pdf#page=9','National Register · Pedestal'],
  ['https://www.nps.gov/articles/liberty.htm','National Park Service · The voyage'],
  ['https://www.loc.gov/item/97502750/','Library of Congress · Working the copper'],
  ['https://www.academie-arts-sciences-mer.fr/sillages/Sillages51.pdf#page=23','Académie des Arts et Sciences de la Mer · Isère'],
  ['https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/photos/120354pu.tif','Library of Congress · Robe armature, 1984 (TIFF)'],
  ['https://tile.loc.gov/storage-services/master/pnp/habshaer/ny/ny1200/ny1251/photos/120357pu.tif','Library of Congress · Interior frame, 1984 (TIFF)'],
  ['https://tile.loc.gov/storage-services/master/pnp/cph/3a50000/3a53000/3a53300/3a53375u.tif','Library of Congress · Reconstruction engraving, 1886 (TIFF)'],
  ['https://tile.loc.gov/storage-services/master/pnp/ds/04400/04491u.tif','Library of Congress · Presidential arrival and harbor salute (TIFF)'],
  ['https://www.statueofliberty.org/statue-of-liberty/overview-history/','Statue of Liberty–Ellis Island Foundation · History']
]
export const sources='<h4>Construction records</h4>'+records.map(pair=>external(...pair)).join('')+
  '<h4>Photographs</h4><p>The archive credits each Library of Congress print. The Paris workshop album was published in 1883. The exact exposure dates are uncertain.</p>'+
  '<h4>3D model</h4><p>The copper surface and its rendered views use a cropped, rotated, scaled, simplified and shaded scan of a replica, partitioned for the assembly sequence.</p>'+
  external('https://zenodo.org/records/10307962','Statue of Liberty 3D Scan · gomeasure3d')+
  external('https://creativecommons.org/licenses/by/4.0/','Creative Commons Attribution 4.0')+
  '<h4>Sound</h4><p>Hammer blows on wood and metal combine to suggest copper being shaped over a timber form.</p>'+
  external('sound-credits.html','Sound credits')

// The same operation spans several shots. Keep the intermediate steps
// clearly distinguished from documented milestones.
const studies=[
  [2,'How thin could the copper be?',
    'The proposed figure stands about 46 meters tall. Its copper is only 3/32 of an inch thick. Craftsmen hammered sheets over wooden forms to give the surface its shape.',
    'The arm went on display in Philadelphia in 1876 and the head in Paris in 1878. Look below the chin for the draped shoulders. The base, visitors and park layout are approximate.',0,2],
  [5,'What holds up the folds?',
    'Follow the folds of the robe up through the wooden staging. The central iron pylon stands above the copper while the workers fit the lower sections.',
    'Flexible connections allow the copper to move as its temperature changes. The Paris photographs help locate the scaffold and pylon. The order of individual lifts is an estimate.',8,0],
  [8,'Why build the figure twice?',
    'Fitting the pieces together in Paris let the builders see the whole figure before its voyage. They took it apart and packed the sections into 214 cases.',
    'The Isère reached New York on June 17, 1885. The pedestal was still unfinished. The ship and the arrangement of crates in this view are illustrative.',5,1],
  [10,'How is the iron tied to the island?',
    'Two sets of iron girders sit inside the pedestal, 55 feet apart. The section through the masonry shows how the ties run between them and connect to the iron above.',
    'The foundation had been underway since 1883. The story picks up the work at the arrival of the ship. The pedestal reached its last stone on April 22, 1886.',3],
  [15,'Where did the scaffold go?',
    'Compare the open ironwork in New York with the timber staging in Paris. Here the crews work from the structure itself as the pylon and its braces rise above the stone.',
    'Many workers were immigrants. The rig, seams and order of lifts are illustrative. The joint study draws on Jet Lowe’s 1984 interior photographs. Its clearances are enlarged for visibility.',0,0],
  [18,'What was still missing in October?',
    'Workers fitted the last fingers around the torch on October 15. A canvas covered the face on October 20, three days before the statue was complete.',
    'The veil fell at the dedication on October 28. The new copper had yet to turn green. The harbor view borrows the side-wheelers and smoke from a photograph of the presidential arrival. Their placement at the unveiling is illustrative.',2]
]
// For the two New York studies without a matching print, link a still to
// the final second of its shot so the visitor can inspect the same view.
const stills={10:'Reconstruction of the ties inside the pedestal',18:'Reconstruction of the face behind the veil'}
export function notes(index){
  const [end,title,one,two,record,photo]=studies.find(([last])=>index<=last)
  const figure=archive.items[photo]??{
    name:stills[end],src:'statue-of-liberty/still'+end+'.webp',
    p:clock.pos(chapters[end][0])-1/clock.duration
  }
  return '<h3>'+title+'</h3><p>'+one+'</p>'+noteFigure(figure)+'<p>'+two+'</p>'+external(...records[record])
}
