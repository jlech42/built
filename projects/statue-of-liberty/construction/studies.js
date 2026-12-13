import {clock} from './sequence.js'

// Hold the exterior while the camera studies the connection.
export const jointStart=116.55,jointEnd=118.2
export const jointProgress=p=>(p*clock.duration-jointStart)/(jointEnd-jointStart)
export const jointStudy=(p,story=true,cut=false)=>story&&!cut&&jointProgress(p)>=0&&jointProgress(p)<1
export const jointCaption='Schematic detail · A copper saddle holds the curved bar. A flat tie connects it to the frame.'
export const insideWork=p=>p*clock.duration>=125.65&&p*clock.duration<127.6
export const ropeWork=p=>p*clock.duration>=127.6&&p*clock.duration<131
export const ropeDetail=p=>ropeWork(p)&&p*clock.duration>=128.4
export const deckWork=p=>p*clock.duration>=40.25&&p*clock.duration<42.7
export const inHold=p=>p*clock.duration>=58.6&&p*clock.duration<61

export function studyCaption(p,i,story,cut){
 if(i===11&&p*clock.duration>=91.3&&p*clock.duration<93.3)return 'At the foot of the pylon, a worker tightens a connection where the braces meet a leg. The fitting and action are illustrative.'
 if(i===14&&cut)return 'The cutaway exposes the bars that follow the robe. Short ties carry the load back to the iron frame.'
 if(!story)return
 if(!cut&&deckWork(p))return 'A worker on the timber staging hauls a plank up the outside of the scaffold. This lift is illustrative.'
 if(inHold(p))return 'Below deck, wooden cases carry the dismantled statue. This illustrative cutaway opens one case to show a copper fold.'
 if(jointStudy(p,story,cut))return jointCaption
 if(!cut&&insideWork(p))return 'An October 1886 report describes men hammering dents out from inside the statue. The tool and working position are illustrative.'
 if(!cut&&ropeWork(p))return 'An October 1886 report describes men on ropes smoothing the copper outside. Inside, others hammered out dents. The seats and positions are illustrative.'
}
