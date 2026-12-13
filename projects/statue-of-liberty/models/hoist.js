import * as T from '../../../engine/renderer/three.js'
import {artisan,link,shape,stageDeck} from './artisan.js'
import {bays,liftState,robeCourse} from './panels.js'

const V=T.Vector3,hemp=0x523d29,steel=0x372e28,oak=0x976139

export function hoist(scene,values,fittings){
 const group=new T.Group()
 scene.add(group)
 const derrick=new T.Group()
 group.add(derrick)
 const foot=link(derrick,.12,steel),shoe=link(derrick,.072,steel)
 const mast=link(derrick,.115,oak),boom=link(derrick,.096,oak),stay=link(derrick,.025,hemp)
 const tie=link(derrick,.022,hemp),guy=link(derrick,.022,hemp)
 const stageRig=new T.Group()
 derrick.add(stageRig)
 const davit=link(stageRig,.083,oak),brace=link(stageRig,.034,hemp)
 const sheaves=[0,1].map(()=>shape(group,new T.CylinderGeometry(.146,.146,.15,16),steel,0,0,0))
 // Timber cheeks and axle head separate the moving block from the ironwork.
 const block=new T.Group()
 group.add(block)
 for(const side of [-1,1]){
   shape(block,new T.CylinderGeometry(.177,.177,.045,16),0xb5763f,0,0,side*.093).rotation.x=Math.PI/2
   shape(block,new T.CylinderGeometry(.061,.061,.04,12),steel,0,0,side*.122).rotation.x=Math.PI/2
 }
 const lines=[-1,1].map(side=>{
   const rope=link(group,.017,hemp),upper=link(group,.021,hemp),lower=link(group,.021,hemp)
   const dog=shape(group,new T.BoxGeometry(.112,.165,.11),steel,0,0,0)
   const support=link(group,.018,hemp)
   return (eye,hook,tip,release,deck,head,slack)=>{
     const delta=new V(side*.069,0,0)
     rope(hook.clone().add(delta),tip.clone().add(delta))
     dog.position.copy(eye);dog.position.y-=.035
     dog.position.z+=release*.33;dog.position.y+=release*.75
     const mid=dog.position.clone().lerp(hook,.5)
     mid.y-=slack*.29
     lower(dog.position,mid);upper(mid,hook)
     support(deck.clone().add(new V(side*.67,2.63,0)),head)
   }
 })
 const cradle=new T.Group();cradle.name='Suspended stage';group.add(cradle)
 const board=stageDeck(cradle),spread=stageDeck(cradle,true)
 const {man,pose}=artisan(cradle,0x849697)
 man.name='Guide'
 const tag=link(group,.021,0x967447),tail=link(group,.015,hemp)
 const handle=new V(.22,1.29,.56),grip=new V(-.06,1.18,.49)
 return (s,base,cut)=>{
   const {index,phase,release,offset,fastened}=liftState(s)
   const summer=s.ny&&index>=0&&index<5
   values.skin.value=summer?robeCourse(index):s.skin
   const bottom=summer?bays[index][1]:0
   values.course.value.set(bottom,summer?bottom+bays[index][3]:50)
   values.ceiling.value=summer&&index<4?values.course.value.y:50
   values.fastened.value=fastened??1
   values.assembled.value=Number(s.ny||s.paris)
   values.bay.value=index
   values.shift.value.set(...offset)
   group.visible=index>=0&&!cut
   spread.visible=summer&&index===1
   board.visible=!spread.visible
   if(!group.visible)return
   group.position.y=s.paris?.18:base
   derrick.visible=!s.paris
   const [x,y,width,height]=bays[index],contacts=fittings[index].map(p=>new V(...p).add(values.shift.value))
   const hook=new V().lerpVectors(...contacts,.5)
   // Ease the block down only after the opening is closed. The sag
   // disappears as the detached clamps rise.
   const slack=summer?Math.min(1,fastened*1.5)*(1-release):0
   hook.y+=.98+release*1.25-.18*slack
   hook.z+=.09+release*.4
   block.visible=summer
   block.position.copy(hook)
   const pivot=new V(x-1.8,y-.1,index>=6?2.2:1)
   const top=pivot.clone().add(new V(0,8,0))
   const tip=new V(hook.x,s.paris?Math.ceil((y+height+2.45)/3)*3:y+6.1,hook.z)
   foot(pivot,new V(index>5?x:0,y, index>5?pivot.z:0))
   shoe(pivot,new V(index>5?x:0,y-1.5,index>5?pivot.z-.5:0))
   mast(pivot,top);boom(pivot,tip);stay(top,tip)
   tie(top,new V(x+.8,y-1,-1));guy(top,new V(x-2.2,y-1,-1))
   for(const [j,pos] of [tip,hook].entries()){
     sheaves[j].rotation.x=Math.PI/2
     sheaves[j].position.copy(pos)
   }
   // A suspended stage stays beside the opening. The rigger hauls on a
   // separate tag line while the overhead tackle takes the vertical load.
   const deck=cradle.position.set(x+width*.5+(summer?1.31:1.06),y+height-1.53,index>=8?6.15:index>=6?4.25:summer&&index===1?8.3:6)
   // Independent purchase above the stage. Its head stays put while
   // the sheet swings in. Keep both falls outside the sling triangle.
   stageRig.visible=summer
   const heightOnPylon=y+5.6,corner=2.05-heightOnPylon*.037
   const heel=new V(corner,heightOnPylon,corner-.04*heightOnPylon)
   const head=new V(deck.x,y+5.6,deck.z)
   davit(heel,head);brace(top,head)
   lines.forEach((draw,j)=>draw(contacts[j],hook,tip,release,deck,summer?head:tip,slack))
   const from=contacts[1].clone().add(new V(0,release*.75-.035,release*.33))
   man.rotation.y=Math.atan2(from.x-deck.x,from.z-deck.z)
   const pull=.085*Math.sin(phase*Math.PI*6)
   handle.z=.55+pull;grip.z=.45+pull
   pose(grip,handle,.26+pull)
   const toDeck=p=>p.clone().applyQuaternion(man.quaternion).add(deck)
   tag(from,toDeck(handle));tail(toDeck(handle),toDeck(grip))
 }
}

// Inferred yard operation. A single fixed sheave exchanges equal lengths
// of fall and lift. One hand holds while the other reaches back up.
export function plankLift(scene){
 const group=new T.Group()
 scene.add(group)
 group.position.set(-.86,12.07,7.43)
 const {pose}=artisan(group,0xd5c5a7,true)
 const head=new V(0,5.75,.73)
 const sheave=shape(group,new T.CylinderGeometry(.16,.16,.106,16),steel,...head)
 sheave.rotation.z=Math.PI/2
 link(group,.044,oak)(new V(0,5.93,-.45),new V(0,5.93,.83))
 link(group,.035,steel)(head,new V(0,5.93,.73))
 const load=new T.Group()
 load.name='Slung yard plank'
 group.add(load)
 shape(load,new T.BoxGeometry(2.85,.235,.16),oak,0,0,0)
 for(const s of [-1,1]){
   link(load,.022,hemp)(new V(s*.98,.12,0),new V(0,.98,0))
   shape(load,new T.BoxGeometry(.056,.26,.18),hemp,s*.98,0,0)
 }
 const line=link(group,.019,hemp)
 link(group,.019,hemp)(new V(0,5.75,.57),new V(0,.05,.57))
 return (visible,time)=>{
   group.visible=visible
   if(!visible)return
   const phase=(time-40.25)*Math.PI*2
   const lift=(phase+.5*Math.sin(2*phase))/Math.PI*.25
   load.position.set(0,-1.04+lift,.89)
   line(new V(0,5.75,.89),new V(0,load.position.y+.98,.89))
   const hand=s=>new V(.025*s,1.27+s*.26*Math.sin(phase),.57+(s*Math.cos(phase)>0?.115*Math.cos(phase)**2:0))
   pose(hand(-1),hand(1),.19-.07*Math.cos(phase),-Math.PI/2,-Math.PI/2)
 }
}
