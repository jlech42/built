import {tailor,likeness} from './tailoring.js'
const both=[-1,1],wool=0xf8f3ed,skin=0xd89f77

// The opening reel shows long coats, mid-calf skirts, a variety of hats,
// and children mixed into the two streams. These figures model the near rows.
export const outfits=['felt','cloche','waves','hatband','overcoat','hair','cap','schoolboy']
export function visitors(){
 const forms=Object.fromEntries(outfits.map(name=>[name,dress(name)]))
 return {...forms,camera:dress('hatband',true),greeting:dress('greeting'),ribbon:dress('ribbon')}
}

function dress(form,photographer=false){
 const pattern=tailor(),{cut,seam,oval}=pattern
 const joint=photographer?(part,s)=>pattern.joint(17,part===1?0:part===4?2:part===2?s*3:1):pattern.joint
 const skirt=['cloche','felt','waves','ribbon'].includes(form)
 const long=form==='overcoat'||form==='cloche'
 const school=form==='schoolboy'||form==='greeting'
 const child=form==='greeting'||form==='ribbon'
 const young=school||form==='cap'
 const width=skirt?.91:1
 const hem=long?.528:skirt?.401:.786
 const hat=school?'cap':form==='ribbon'?'waves':form
 const contrast=form==='felt'||form==='cap'||form==='hair'
 const buttons=long?0xaa8b62:0x403633
 const dye=contrast?.51:.91
 for(let s of both){
   const z=.102*s
   joint(skirt?8:1,s)
   cut([[0,.142,.059,.048,z],[.036,.153,.063,.051,z],[.078,.136,.064,.033,z],[.115,.088,.059,-.012,z],[.152,.063,.054,-.018,z]],0x302520,.09,9)
   if(skirt||school){
     cut([[.106,.044,.038,-.018,z,.7],[.174,.043,.041,-.019,z],[.259,.05,.042,-.012,z],[.36,.068,.054,.002,z],[.469,.063,.056,.009,z],[.593,.065,.06,.02,z]],skirt?0xb0876c:0xc0ad91,0,7)
     if(school){
       cut([[.29,.067,.059,-.002,z],[.318,.068,.06,.002,z]],0x524133,0,7)
       cut([[.479,.081,.074,.018,z,.74],[.57,.098,.086,.016,z],[.776,.094,.084,-.008,z],[.834,.085,.071,-.013,z]],0x6a6155,.56)
     }
   }else{
     cut([[.114,.092,.084,-.012,z,.62],[.14,.098,.091,-.012,z],[.182,.094,.089,-.016,z],[.211,.088,.085,-.021,z,.85],[.389,.092,.079,.009,z],[.459,.097,.082,.023,z],[.505,.088,.08,.022,z,.79],[.681,.099,.086,.002,z],[.756,.096,.085,-.006,z,.76],[.835,.083,.075,-.009,z,.72]],contrast?0x7c7367:0xc8c0b5,dye,8,.49)
     seam([[.084,.148,z],[.071,.26,z],[.117,.449,z],[.103,.68,z],[.084,.79,z]],contrast?0x958575:0xcfc5bb,.004,4,dye)
   }
   joint(2,s)
   if(form==='greeting'&&s===1){
     // The small hand turns about the bent elbow, clear of the cap.
     joint(0)
     seam([[.001,1.456,.172,.048],[.027,1.408,.221,.092],[.126,1.268,.286,.075],[.198,1.211,.354,.068]],wool,null,9,1)
     joint(5,1)
     seam([[.193,1.203,.343,.069],[.212,1.252,.389,.077],[.22,1.396,.427,.063],[.229,1.488,.451,.051]],wool,null,9,1)
     seam([[.225,1.465,.446],[.231,1.514,.451]],0xf2ddbc,.047)
     cut([[1.504,.026,.035,.235,.451],[1.527,.031,.046,.237,.452],[1.565,.027,.056,.236,.454],[1.595,.023,.052,.233,.454],[1.609,.015,.041,.231,.454]],skin,-1,12)
     for(let j=0;j<4;j++){
       const z=.417+j*.024,end=1.686-.009*(j-1)**2
       seam([[.236,1.584,z,.014],[.24,1.612,z+(j-1.5)*.004,.012],[.237,1.643,z+(j-1.5)*.008,.012],[.232,end-.011,z+(j-1.5)*.013,.009],[.228,end,z+(j-1.5)*.014,.004]],skin,null,8,-1)
     }
     seam([[.241,1.553,.427,.017],[.252,1.585,.384,.016],[.249,1.609,.372,.014],[.244,1.617,.37,.006]],skin,null,8,-1)
     continue
   }
   if(photographer){
     seam([[0,1.467,s*.196,.055],[.008,1.403,s*.194,.086],[.092,1.284,s*.23,.074],[.239,1.116,s*.256,.077],[.274,1.159,s*.234,.067],[.427,1.352,s*.132,.055]],wool,null,11,1)
     seam([[.401,1.321,s*.154],[.437,1.364,s*.128]],0xe5dcc9,.05)
     seam([[.431,1.339,s*.137],[.474,1.385,s*.116],[.515,1.409,s*.114]],skin,.036,8,-1)
     for(let j=0;j<4;j++){
       const h=1.38+.021*j
       seam([[.494,h,s*.122],[.556,h,s*.109],[.574,h,s*.093]],skin,.011,7,-1)
     }
     continue
   }
   const handZ=s*(long?.278:.26)*width
   cut([[.821,.038,.023,.095,handZ],[.861,.052,.029,.086,handZ],[.909,.053,.033,.074,handZ],[.954,.04,.028,.052,handZ]],skin,-1,7)
   oval(.113,.889,handZ-s*.022,.018,.038,.016,skin,-1)
   cut([[.922,.052,.046,.054,handZ],[.963,.057,.05,.045,handZ]],0xe3d9c5,0,7)
   cut([[.943,.066,.056,.041,handZ, .7],[.978,.067,.059,.03,handZ],[1.045,.061,.053,.006,handZ],[1.151,.072,.063,-.038,handZ],[1.204,.083,.065,-.046,handZ,.83],[1.31,.078,.068,-.029,s*.237*width],[1.418,.089,.077,-.006,s*.203*width],[1.464,.064,.052,.004,s*.189*width],[1.477,.043,.035,.005,s*.18*width]],wool,1,8,.46)
   if(skirt&&form!=='ribbon'&&s===1){
     seam([[.055,.728,handZ],[.048,.81,handZ],[.097,.871,handZ],[.146,.812,handZ],[.154,.728,handZ]],0x463024,.012)
     cut([[.556,.114,.057,.09,handZ],[.584,.133,.059,.09,handZ],[.728,.114,.036,.096,handZ],[.757,.103,.023,.096,handZ]],0x4c3327,.2)
     seam([[-.013,.748,handZ],[.197,.748,handZ]],0xb78f55,.009,5)
   }
 }
 if(skirt||long){
   joint(3)
   cut([[hem,.222,.27,-.012,0,.71],[hem+.021,.223,.274,-.012],[.689,.195,.229,-.008],[.862,.166,.212,-.014],[1.008,.134,.184,-.009],[1.129,.115,.169,-.007]],form==='waves'?0xb4a59b:wool,1,12,.66)
   if(long)seam([[.194,hem,.064],[.158,.703,.054],[.132,.941,.055],[.099,1.122,.05]],0xbcb3a9,.007,4,.95)
 }
 joint(0)
 const waist=skirt||long?[[1.074,.121,skirt?.153:.182,-.008]]:[[.733,.165,.235,-.006,0,.72],[.753,.165,.233,-.007],[.941,.151,.206,-.01,0,.88]]
 cut([...waist,[1.082,.126,skirt?.154:.184,-.007],[1.191,.129,.186*width,-.004],[1.302,.151,.216*width,.006],[1.41,.137,.226*width,.009],[1.455,.111,.202*width,.006],[1.492,.083,.153*width,.016],[1.519,.074,.079,.019]],wool,1,12,.34)
 if(skirt||long){
   cut([[1.072,.132,skirt?.163:.192,-.006,0,.86],[1.114,.132,skirt?.163:.192,-.006]],0x9b836d,.59,12)
   oval(.127,1.095,0,.011,.028,.044,0x886d46)
 }
 // Shirt, lapels and tie or silk neck scarf against the darker wool.
 cut([[1.218,.004,.01,.148],[1.337,.012,.053,.153],[1.43,.017,.083,.13],[1.509,.034,.078,.085]],0xe7ded1,.03,8)
 for(let s of both){
   seam([[.148,1.217,s*.009],[.147,1.304,s*.061,.019,.026],[.11,1.418,s*.129,.026,.033],[.104,1.43,s*.095,.026,.026],[.094,1.492,s*.084,.023,.032],[.014,1.504,s*.096,.019,.026],[-.086,1.482,s*.058,.023,.024]],long?0xb1a395:0xd4ccc4,.016,6,.97)
   for(let j=0;j<3;j++)if(long||s===1)oval(.13+(j===2?.009:0),1.014+.091*j,long?s*.054:0,.009,.01,.01,buttons,0,5)
 }
 if(skirt){
   cut([[1.438,.092,.106,.027],[1.476,.109,.124,.027],[1.515,.095,.112,.022]],form==='waves'?0xab4c39:0xe2cb9f,.21,12,.55)
   seam([[.121,1.503,.05],[.129,1.407,.091],[.141,1.339,.125],[.123,1.298,.149]],0xe0bc81,.018,5,.12)
   oval(.149,1.439,.065,.03,.022,.034,0xe0bc81)
 }else if(school){
   for(let s of both)oval(.156,1.411,s*.037,.014,.032,.043,0x813127)
   oval(.17,1.41,0,.015,.019,.016,0x452621)
 }else{
   cut([[1.241,.006,.014,.154],[1.317,.011,.023,.164],[1.419,.012,.014,.155],[1.444,.013,.023,.152]],young?0x415164:0x853d2c,.11,6)
   if(!young)seam([[.149,1.327,-.026],[.122,1.343,-.103]],0xa99a83,.005,5)
 }
 joint(4,child?school?1:-1:0)
 likeness(pattern,hat,true,false,child)
 if(form==='ribbon'){
   const ribbon=[]
   for(let i=0;i<=12;i++){
     const a=Math.PI*i/12
     ribbon.push([.032,1.672+.104*Math.sin(a),.097*Math.cos(a)])
   }
   seam(ribbon,0xeed7aa,.008)
   for(let s of both)oval(.055,1.756+s*.016,.072,.027,.017,.026,0xbc4939)
   oval(.074,1.756,.072,.014,.011,.013,0xe06b48)
 }
 if(form==='hair'||form==='cloche')for(let s of both){
   const frame=[]
   for(let i=0;i<=10;i++){
     let a=i*Math.PI/5
     frame.push([.133,1.631+.022*Math.cos(a),s*.036+.023*Math.sin(a)])
   }
   seam(frame,0x382619,.0026,4)
   seam([[.135,1.638,.057*s],[.018,1.632,.088*s]],0x382619,.0024,4)
 }
 const g=pattern.finish()
 if(school||form==='ribbon'){
   const {position:p,joint:j}=g.attributes
   for(let i=0;i<p.count;i++){
     if(j.getX(i)===4)p.setXYZ(i,p.getX(i)*1.12,1.49+(p.getY(i)-1.49)*1.14,p.getZ(i)*1.18)
     else if(child)p.setZ(i,p.getZ(i)*.908)
   }
   g.computeVertexNormals()
 }
 return g
}
