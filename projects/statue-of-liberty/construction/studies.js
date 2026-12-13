import {clock} from './sequence.js'

// Hold the exterior while the camera studies the connection.
export const jointStart=116.55,jointEnd=118.2
export const jointProgress=p=>(p*clock.duration-jointStart)/(jointEnd-jointStart)
export const jointStudy=(p,story=true,cut=false)=>story&&!cut&&jointProgress(p)>=0&&jointProgress(p)<1
export const jointCaption='Schematic detail · A copper saddle holds the curved bar. A flat tie connects it to the frame.'
export const ropeWork=p=>p*clock.duration>=127.6&&p*clock.duration<131
export const inHold=(p,portrait=false)=>!portrait&&p*clock.duration>=57.7&&p*clock.duration<60.15

export function studyCaption(p,i,story,cut,portrait=false){
 if(i===11&&p*clock.duration>=91.3&&p*clock.duration<93.3)return 'At the foot of the pylon, a worker tightens a connection where the braces meet a leg. The fitting and action are illustrative.'
 if(i===14&&cut)return 'The cutaway exposes the bars that follow the robe. Short ties carry the load back to the iron frame.'
 if(!story)return
 if(inHold(p,portrait))return 'Below deck, wooden cases carry the dismantled statue. This illustrative cutaway opens one case to show a copper fold.'
 if(jointStudy(p,story,cut))return jointCaption
 if(!cut&&ropeWork(p))return 'An October report describes men suspended by ropes smoothing the copper while others hammer out dents inside. The seats and positions are illustrative.'
}
