import {photos,sources} from '../research/history.js'
import {month,pos} from '../construction/timeline.js'
import {cameras} from '../cinematography/cameras.js'

// Match the engineering subject of the current shot as well as the date.
export function nearest(t,mode){
  if(mode==='fort'&&t<29.74||t>=16.22&&t<17.005)return '8'
  if(t>=17.005&&t<17.87)return '7'
  if(t>=48.58)return '5'
  if(t>=41.55)return '4'
  if(t>=29.74)return '3'
  return t<16.22?'6':'2'
}
export function archive(draw){
  const items=photos.map(photo=>({
    id:String(photo.id),src:'archive'+photo.id+'.jpg',ratio:photo.ratio,
    name:photo.title,date:photo.date,caption:photo.text,links:photo.id===4
      ?[[photo.url,photo.source],['archive4.jpg','Uncropped photograph']]
      :[[photo.url,photo.source]],
    crop:photo.crop,split:photo.split,match:cameras[photo.id],featured:photo.id===3,
    t:photo.t,p:pos(photo.t)
  }))
  items.push({
    id:'patent',section:'plans',name:'Inside the tower',date:'September 22, 1936',
    src:'strauss.jpg',ratio:783/1150,p:pos(12.13),
    alt:'Patent drawing of the tower, upper crossbeams and two levels of X-bracing beneath the roadway.',
    caption:'Joseph Strauss drew the tower with some of its steel skin removed. The open lattice at the top left shows what lies inside the ribbed horizontal beams. The plan at upper right shows how steel cells fit together to make a leg. Below the road, two sets of X-braces join the legs.',
    links:[[sources.patent,'Tower patent · US 2,054,995'],[sources.drawings,'1937 plan and elevation · pages 155–156'],
      [sources.tower,'Tower fabrication · July 1935'],[sources.fender,'Fender sections · January 1935']]
  },{
    id:'film',section:'film',name:'Opening days',date:'May 1937',src:'film.jpg',video:'opening.mp4',p:pos(52.84),
    alt:'Silent archival footage of pedestrians and automobiles on the bridge in May 1937',
    caption:'Look for the curved streetlights, the painted lanes and the queues of cars. In the final shots, a crowd on foot disappears into the fog around a tower. Pedestrians crossed on May 27. Motor traffic followed on May 28.',
    credit:'56 seconds · Silent excerpt. The surviving reel cuts between the two days. Its catalog lists 1936, a year before the bridge opened.',
    links:[[sources.reel,'Full reel · Prelinger Archives'],[sources.key,'Opening dates · Bridge District']]
  })
  return {
    items,first:({intro,p,mode})=>intro?'3':nearest(month(p),mode),
    renderMatch:item=>draw(item.t,0,false,item.match)
  }
}
