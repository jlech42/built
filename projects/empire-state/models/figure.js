import * as T from '../../../engine/renderer/three.js'

// figure.py writes a little-endian header, RGBA palette, one dye index
// per vertex, delta-coded XYZ in 1/20 mm and predicted triangle indices.
export async function loadFigure(key,shape){
  const response=await fetch('empire-state/figure/'+key+'.bin')
  if(!response.ok)throw Error(key+' '+response.status)
  const data=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const [count,faces,colors]=new Uint32Array(data,0,3)
  if(!count||!faces||!colors||colors>256||12+4*colors+7*count+12*faces!==data.byteLength)
    throw Error('Invalid figure header')
  const palette=new Uint8Array(data,12,4*colors)
  const dye=new Uint8Array(data,12+palette.length,count)
  const view=new DataView(data,dye.byteOffset+count)
  const base=new Float32Array(count*3),fabric=new Float32Array(count*4)
  const index=new Uint32Array(faces*3)
  const xyz=new Int16Array(3)
  for(let i=0;i<count;i++){
    if(dye[i]>=colors)throw Error('Invalid figure palette index')
    for(let j=0;j<3;j++){
      const k=3*i+j
      xyz[j]+=view.getInt16(2*k,true)
      base[k]=xyz[j]/20000
      fabric[4*i+j]=(palette[4*dye[i]+j]/255)**2
    }
  }
  for(let i=0;i<index.length;i++)index[i]=view.getInt32(6*count+4*i,true)+Math.floor(i/6)

  if(index.some(i=>i>=count))throw Error('Invalid figure triangle')
  const position=new T.BufferAttribute(base.slice(),3).setUsage(T.DynamicDrawUsage)
  shape.setIndex(new T.BufferAttribute(index,1))
  shape.setAttribute('position',position)
  shape.setAttribute('textile',new T.BufferAttribute(fabric,4))
  shape.computeVertexNormals()
  return (key==='rest'?seatedPose:swayPose)(shape,position,base)
}

// Bend above the belt. Ease the elbow arcs into the shoulder motion,
// fading to zero before either wrist. Distances refer to the rest pose.
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v)
function swayPose(shape,position,base){
  const moving=[]
  for(let i=0;i<base.length;i+=3){
    const x=base[i],y=base[i+1],z=base[i+2]
    if(y<=.33)continue
    const upper=Math.hypot(x+.686,y-1.136,z)
    const lower=Math.hypot(x+.402,y-.471,z)
    const w=smooth((Math.min(upper,lower)-.12)/.14)*smooth((y-.33)/.34)
    if(!w)continue
    const near=smooth(1-Math.hypot(x+.157,y-.458,z-.098)/.214)
    const far=smooth(1-Math.hypot(x+.635,y-.919,z+.148)/.24)
    const head=smooth((y-.72)/.11)*smooth((x+.51)/.19)
    moving.push([i,w*(.0122-.003*near-.007*far),
      w*(.007*near+.004*far),w*(.006*(1-head)-.017*near-.014*far),w*head])
  }
  let previous
  return function pose(sway){
    if(previous===sway)return
    previous=sway
    const a=.065*sway,c=Math.cos(a)-1,s=Math.sin(a)
    for(const [i,dx,dy,dz,h] of moving){
      const x=base[i]+.186,y=base[i+1]-.909
      position.array[i]=base[i]+dx*sway+h*(c*x+s*y)
      position.array[i+1]=base[i+1]+dy*sway+h*(c*y-s*x)
      position.array[i+2]=base[i+2]+dz*sway
    }
    position.needsUpdate=true
    shape.computeVertexNormals()
  }
}

// The seat, boots and far hand stay supported. The free forearm pivots
// about its elbow as the sitter settles. Fade the turn into the neck.
function seatedPose(shape,position,base){
  const moving=[]
  for(let i=0;i<base.length;i+=3){
    const x=base[i],y=base[i+1],z=base[i+2]
    if(y<=.25)continue
    const head=smooth((y-.61)/.08)
    const arm=smooth((z-.24)/.07)*smooth((y-.25)/.05)*smooth((.49-y)/.05)*smooth((x+.04)/.15)
    const breath=smooth((y-.3)/.28)*(1-arm)
    if(breath||arm)moving.push([i,breath,head,arm])
  }
  let previous,reach
  return function pose(breathe,gesture){
    if(previous===breathe&&reach===gesture)return
    previous=breathe
    reach=gesture
    const a=.16*gesture,c=Math.cos(a)-1,s=Math.sin(a)
    const b=.3*gesture,h=Math.cos(b)-1,k=Math.sin(b)
    for(const [i,w,head,arm] of moving){
      const x=base[i],y=base[i+1],z=base[i+2]
      position.array[i]=x+w*breathe*.005+head*(h*(x-.15)+k*(z-.17))+arm*(c*(x-.057)-s*(y-.332))
      position.array[i+1]=y+w*breathe*.003+arm*(s*(x-.057)+c*(y-.332))
      position.array[i+2]=z+head*(h*(z-.17)-k*(x-.15))
    }
    position.needsUpdate=true
    shape.computeVertexNormals()
  }
}
