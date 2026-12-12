import * as T from '../../../engine/renderer/three.js'
export const v = (...a) => new T.Vector3(...a)
export const both = [-1,1]
export function group(parent,x=0,y=0,z=0) {
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}
export const unit = {
  block: new T.BoxGeometry(1,1,1),
  rod: new T.CylinderGeometry(.5,.5,1,8),
  drum: new T.CylinderGeometry(.5,.5,1,28),
  dot: new T.SphereGeometry(.5,8,5),
  ball: new T.SphereGeometry(.5,24,16),
  nut: new T.CylinderGeometry(.5,.5,1,6),
  bow: new T.CylinderGeometry(.5,.42,1,20)
}
const up=v(0,1,0), scratch=new T.Object3D()
export function align(obj,from,to,width,depth=width) {
  const dir=v(...to).sub(v(...from))
  obj.position.set(...from).addScaledVector(dir,.5)
  obj.scale.set(width,dir.length(),depth)
  obj.quaternion.setFromUnitVectors(up,dir.normalize())
  return obj
}
// One instanced draw per material and profile within each moving assembly.
export function kit(root,materials) {
  const batches=new Map()
  function save(kind,shape,color) {
    const id=kind+':'+shape
    if(!batches.has(id))batches.set(id,{kind,shape,instances:[]})
    scratch.updateMatrix()
    batches.get(id).instances.push([scratch.matrix.clone(),new T.Color(color)])
  }
  function part(kind,shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    scratch.position.set(x,y,z)
    scratch.rotation.set(rx,ry,rz)
    scratch.scale.set(w,h,d)
    save(kind,shape,color)
  }
  const box=(color,...args)=>part('metal','block',color,...args)
  const wood=(color,...args)=>part('timber','block',color,...args)
  const disk=(color,x,y,z,w,h,d=w,rx=0,ry=0,rz=0)=>part('metal','drum',color,x,y,z,w,h,d,rx,ry,rz)
  function bar(c,a,b,w,d=w,shape='block',kind='metal') {
    align(scratch,a,b,w,d)
    save(kind,shape,c)
  }
  const rope=(a,b,d=.035,c=0x443f37)=>bar(c,a,b,d,d,'rod','wire')
  function finish(shadow=true) {
    for(const {kind,shape,instances} of batches.values()){
      const m=new T.InstancedMesh(unit[shape],materials[kind],instances.length)
      instances.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
      m.castShadow=shadow && kind!=='rivet'
      m.receiveShadow=shadow
      root.add(m)
    }
    batches.clear()
  }
  return {box,wood,bar,rope,part,disk,finish}
}
export function line(parent,material,points,r=.015,segments=40) {
  const path=new T.CatmullRomCurve3(points.map(a=>v(...a)))
  const mesh=new T.Mesh(new T.TubeGeometry(path,segments,r,8,false),material)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}
export function movable(parent,material,profile='rod') {
  const mesh=new T.Mesh(unit[profile],material)
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}
export function seeded(initial) {
  let seed=initial
  return ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}
