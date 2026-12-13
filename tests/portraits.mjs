import assert from 'node:assert/strict'
import {Vector3,Line3,PerspectiveCamera,SphereGeometry} from '../engine/renderer/three.js'
import {portraits,portraitShapes,portraitCamera} from '../projects/empire-state/models/portraits.js'
import {landmarks} from '../projects/empire-state/models/cityLandmarks.js'
import {Batch,stride} from '../projects/empire-state/models/kit.js'

const meshes={...portraitShapes(),round:new SphereGeometry(.5,10,8)}
const batch=new Batch(),city=new Batch()
landmarks(city)
function instances(name,source=batch){
  const {data,count}=source.streams[name]
  return Array.from({length:count},(_,i)=>{
    const start=i*stride
    const vec=j=>new Vector3().fromArray(data,start+j)
    return {basis:[vec(0),vec(4),vec(8)],center:new Vector3(data[start+3],data[start+7],data[start+11])}
  })
}
function vertices(name,instance){
  const points=meshes[name].attributes.position
  return Array.from({length:points.count},(_,i)=>{
    const p=instance.center.clone()
    for(const [k,axis] of instance.basis.entries())p.addScaledVector(axis,points.array[i*3+k])
    return p
  })
}
function clearance({center,basis},points){
  const axes=basis.map(a=>a.clone().normalize())
  return Math.min(...points.map(p=>{
    const local=p.clone().sub(center)
    return Math.max(...axes.map((a,i)=>Math.abs(local.dot(a))-basis[i].length()/2))
  }))
}
function touching(gap){
  assert(gap>=-.00003&&gap<.001,`Contact gap ${gap*1000} mm`)
}

function checkRig(){
  const iron=instances('box').find(({basis:[,y,z]})=>Math.abs(z.length()-.385)<1e-6&&Math.abs(y.length()-.036)<1e-6)
  const soles=instances('shoe').filter(({basis:[,y]})=>y.length()<.03)
  assert.equal(soles.length,2)
  for(const sole of soles)touching(clearance(iron,vertices('shoe',sole)))

  // Check the four curled fingers of each hand against the two straight
  // runs of the main cable. Use the cylinders' full radii as bounds.
  const rods=instances('rod')
  const runs=rods.filter(({basis:[x,y]})=>x.length()>.033&&x.length()<.039&&y.length()>.8&&y.length()<1.35)
  assert.equal(runs.length,2)
  const fingers=rods.filter(({basis:[x]})=>Math.abs(x.length()-.019)<1e-6)
  assert.equal(fingers.length,8*7)
  for(const [i,{center,basis:[diameter,axis]}] of runs.entries()){
    const cable=new Line3(center.clone().addScaledVector(axis,-.5),center.clone().addScaledVector(axis,.5))
    for(let j=0;j<4;j++){
      const start=(i*4+j)*7
      const gaps=fingers.slice(start,start+7).flatMap(({center,basis:[x,y]})=>[-.5,0,.5].map(f=>{
        const p=center.clone().addScaledVector(y,f)
        return cable.closestPointToPoint(p,true,new Vector3()).distanceTo(p)-(diameter.length()+x.length())/2
      }))
      touching(Math.min(...gaps))
    }
  }
}
function checkSeat(){
  const flange=instances('box')[1]
  const seat=instances('round').find(({basis:[x]})=>Math.abs(x.length()-.348)<1e-6)
  touching(clearance(flange,vertices('round',seat)))
  for(const name of ['pant','leg','shoe']){
    for(const part of instances(name))assert(clearance(flange,vertices(name,part))>=0)
  }
}

// Project through the same shifted film gate as the story renderer.
function checkMatch(key){
  const width=960,height=key==='icarus'?768:960*1336/1680
  const {eye,target,vertical,fx,fy}=portraitCamera(key,.65,width/height)
  const camera=new PerspectiveCamera(vertical,width/height,.65,31500)
  camera.position.fromArray(eye)
  camera.lookAt(...target)
  camera.setViewOffset(width,height,(.5-fx)*width,(.5-fy)*height,width,height)
  camera.updateMatrixWorld()
  function match(point,x,y,epsilon=10){
    const p=point.clone().project(camera)
    assert(Math.abs((1+p.x)*width/2-x)<epsilon&&Math.abs((1-p.y)*height/2-y)<epsilon)
  }
  if(key==='icarus'){
    // H1. Project the opposite shore at both margins of the print.
    function bank(x){
      const d=new Vector3(x,0,0).unproject(camera).sub(camera.position)
      const shore=camera.position.clone().addScaledVector(d,(2295-camera.position.x)/d.x)
      shore.y=0
      return (1-shore.project(camera).y)*height/2
    }
    // H1. The bright New York Life pyramid must clear the print.
    const roof=instances('box',city).find(({center})=>center.equals(new Vector3(291,166,555)))
    for(const side of [-1,1])for(const end of [-1,1]){
      const edge=roof.center.clone().addScaledVector(roof.basis[0],side/2).addScaledVector(roof.basis[2],end/2)
      assert.ok(edge.project(camera).x>1)
    }
    assert.ok(bank(-1)-bank(1)>65&&bank(0)>530&&bank(0)<580)
    match(instances('skull')[0].center,448,249)
    match(instances('rod')[0].center.clone().addScaledVector(instances('rod')[0].basis[1],.5),350,175)
    match(instances('box').find(({basis:[,y]})=>Math.abs(y.length()-.036)<1e-6).center,491,501)
  }else{
    const head=instances('skull')[0]
    match(head.center,365,365)
    const towardLens=camera.position.clone().sub(head.center).normalize()
    assert.ok(head.basis[2].clone().normalize().dot(towardLens)>.9)
    match(instances('box').find(({basis:[x]})=>x.length()===19).center,381,237)
    match(instances('knuckles')[0].center,397,493)
    // The skyline uses approximate surveyed positions. Allow two percent
    // of frame width at the Chrysler spire, behind the worker.
    const spire=instances('cone',city).find(({center})=>center.y>270)
    match(spire.center.clone().addScaledVector(spire.basis[1],.5),730,70,.02*width)
  }
}
for(const key of ['icarus','rest']){
  for(const u of [0,.3,.65,.8,1,.65,.3,0]){
    batch.reset()
    portraits(batch,key,u)
    if(key==='icarus')checkRig()
    else checkSeat()
    if(u===.65)checkMatch(key)
  }
}
