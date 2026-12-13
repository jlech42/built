// Three narrow slices of the existing stories. Pull all positions from the live clocks.
import {createStory} from './story.mjs'
import {chapters as bridgeChapters,sources} from '../../projects/golden-gate/research/history.js'
import {pos} from '../../projects/golden-gate/construction/timeline.js'
import {moments} from '../../projects/golden-gate/cinematography/moments.js'
import {archive as bridgeArchive} from '../../projects/golden-gate/interface/archive.js'
import {chapters as towerChapters} from '../../projects/empire-state/research/history.js'
import {sources as towerSources} from '../../projects/empire-state/research/archive.js'
import {clock as towerClock,day} from '../../projects/empire-state/construction/timeline.js'
import {archive as towerArchive} from '../../projects/empire-state/interface/archive.js'
import {clock as statueClock,chapters as statueChapters} from '../../projects/statue-of-liberty/construction/sequence.js'
import {archive as statueArchive} from '../../projects/statue-of-liberty/interface/archive.js'

// One adapter for the three chapter layouts. A changed chapter name warrants review.
function span(id,name,rows,toPosition){
  const i=rows.findIndex(row=>row[1]===name)
  if(i<0)throw new Error('Missing chapter '+name)
  return {id,name,start:toPosition(rows[i][0]),end:rows[i+1]?toPosition(rows[i+1][0]):1}
}

const lift=moments.find(m=>m.key==='lift')
export const bridge=createStory({
  id:'golden-gate',
  chapters:[span('towers','Raising the towers',bridgeChapters,pos)],
  items:bridgeArchive().items,
  subjects:[
    {id:'traveler',kind:'engineering',name:'Climbing platform'},
    {id:'signals',kind:'people',name:'Signalmen and operators'}
  ],
  sources:[[184,44],[185,45]].map(([page,leaf])=>({
    id:'wcn-'+page,title:'Western Construction News, July 1935',locator:'p. '+page,
    url:sources.tower.split('#')[0]+'#page='+leaf
  })),
  events:[{
    id:'tower-lift',chapter:'towers',start:pos(lift.start),end:pos(lift.end),
    when:{label:'Spring 1935',precision:'season'},
    question:'How did the derricks climb with the tower?',
    subjects:['traveler','signals'],
    claims:[
      {status:'documented',text:'The two derricks stood on a movable platform called a traveler. A typical climb raised the platform 35 feet.',sources:['wcn-184']},
      {status:'documented',text:'A signalman on each mast used electric lights to direct the operator below.',sources:['wcn-185']},
      {status:'illustrative',text:'Here the crew guides a 45-foot steel section into place. The platform stays put during this lift.',sources:['wcn-184']},
      {status:'unknown',text:'The exact day and crew for this reconstructed lift are unknown.',sources:[]}
    ],
    related:[
      {item:'2',use:'context',note:'The Marin tower in 1934, across the strait from this lift.'},
      {item:'patent',use:'context',note:'The drawing shows how the tower cells fit together. It does not show the climb.'}
    ]
  }]
})

const [album,title,,url]=towerSources.find(([key])=>key==='S')
const frame=towerChapters.find(c=>c.name==='The rising frame')
export const tower=createStory({
  id:'empire-state',
  chapters:[span('frame',frame.name,towerChapters.map(c=>[c.t,c.name]),towerClock.pos)],
  items:towerArchive.items,
  subjects:[{id:'trades',kind:'people',name:'Ironworkers, metalworkers and stone setters'}],
  sources:[{id:album,title,url,locator:'No. 221'}],
  events:[{
    id:'column-splice',chapter:'frame',start:towerClock.pos(day(726)),end:towerClock.pos(day(727)),
    when:{label:'July 26, 1930',precision:'day'},
    question:frame.question,subjects:['trades'],
    claims:[
      {status:'documented',text:'Floor steel had reached 43, metal trim 35 and limestone 29.',sources:[album]},
      {status:'illustrative',text:'The two workers show one way to guide the next column into place.',sources:[]}
    ],
    related:[{item:'iron',use:'context',note:'Hine’s photograph informed the poses. Its date does not establish the day of the splice.'}]
  }]
})

const robe=span('robe','Inside the robe',statueChapters.map(([t,,,name])=>[t,name]),statueClock.pos)
const photo=statueArchive.items.find(item=>item.id==='14921')
export const statue=createStory({
  id:'statue-of-liberty',chapters:[robe],items:statueArchive.items,
  subjects:[{id:'pylon',kind:'engineering',name:'Iron pylon'}],
  sources:[{id:'P1',title:photo.name,url:photo.links[0][0],locator:photo.credit+' · ds.14921'}],
  events:[{
    id:'paris-frame',chapter:robe.id,start:robe.start,end:robe.end,
    when:{label:photo.date,precision:'range'},
    question:'What can you see above the folds of the robe?',subjects:['pylon'],
    claims:[
      {status:'documented',text:'The iron pylon rises above the copper inside the timber scaffold.',sources:['P1']},
      {status:'inferred',text:'The reconstruction estimates the stage of assembly from the height of the robe.',sources:['P1']}
    ],
    related:[{item:photo.id,use:'comparison',note:photo.note}]
  }]
})
