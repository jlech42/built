import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {statSync,existsSync,readFileSync} from 'node:fs'
import * as T from '../engine/renderer/three.js'
import {ft} from '../projects/golden-gate/research/survey.js'
import {
  duration, phaseAt, liftAt, cameras, shot, length, cell, boom, pivot, jump, east, perch
} from '../projects/golden-gate/lift/motion.js'
import {steel} from '../projects/golden-gate/lift/steel.js'
import {crew} from '../projects/golden-gate/lift/crew.js'
import {finish} from '../dist/projects/golden-gate/lift/render.js'
import {onScreen,liftStart,liftTime,month,duration as storyDuration} from '../projects/golden-gate/construction/timeline.js'

assert.equal(duration,38)
assert.deepEqual([0,11.99,12,25.99,26,35.99,36,duration].map(phaseAt),[0,0,1,1,2,2,3,3])
assert.equal(length,45*ft)
assert.equal(jump,35*ft)
assert.equal(boom,90*ft)
assert.equal(cell,3.5*ft)
assert.deepEqual(cameras.slice(1),['Staging','Derricks','Rigging','Joint','Below','Mast'])
for(const path of ['lift/concepts','lift.css','projects/golden-gate/lift/player.js','projects/golden-gate/lift/gallery.js']){
  assert.ok(!existsSync('dist/'+path),path)
}
const redirect=readFileSync('dist/lift.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
function destination(search){
  let result
  runInNewContext(redirect,{URLSearchParams,location:{search,replace:url=>{result=url}}})
  return result
}
assert.equal(destination(''),'golden-gate.html?scene=lift')
assert.equal(destination('?at=17&view=6'),'golden-gate.html#t=121.15&view=lift-6')
assert.equal(destination('?at=0'),'golden-gate.html#t='+onScreen(liftStart))
for(let i=1;i<cameras.length;i++){
  for(const at of [0,17.25,duration,12]){
    const url=new URL(destination('?at='+at+'&view='+i),'https://example.org/')
    assert.equal(url.pathname+url.search,'/golden-gate.html')
    const hash=new URLSearchParams(url.hash.slice(1))
    assert.equal(hash.get('view'),'lift-'+i)
    const time=liftTime(month(Number(hash.get('t'))/storyDuration))
    assert.ok(time!==null&&Math.abs(time-at)<.002)
  }
}
assert.ok(statSync('dist/lift/film.mp4').size>1000000)

for(let i=0;i<=duration*60;i++){
  const t=i/60,q=liftAt(t)
  const dx=q.reach-pivot[0],dy=q.head-pivot[1]
  assert.ok(Math.abs(Math.hypot(dx,dy)-boom)<1e-8)
  assert.ok(q.head>q.hook+.5)
  const clearance=pivot[1]+(east-3.5*cell-pivot[0])*Math.tan(q.pitch)-length
  assert.ok(clearance>1,'Derrick must clear the installed steel')
  assert.ok(q.x+cell>=cell*Math.cos(q.yaw)+1.5*cell*Math.abs(Math.sin(q.yaw)),
    'Keep clear of the adjacent column')
  if(t<26)assert.ok(q.x>2*cell+.3 || q.clearance>.42,'Clear the splice plates before swinging in')
  else assert.ok(Math.abs(q.x)+Math.abs(q.z)+Math.abs(q.yaw)===0,'Align before lowering')
  if(t>=26&&t<36)assert.ok(q.clearance>0)
  if(t>=36)assert.equal(q.clearance,0)
  if(i%15===0)for(const aspect of [390/844,844/390,4/3,16/9]){
    for(let mode=0;mode<cameras.length;mode++){
      const {eye,aim,fov,view}=shot(t,mode,aspect)
      assert.ok([...eye,...aim,fov].every(Number.isFinite)&&fov>0&&fov<90)
      assert.ok(mode===0||view===mode)
      if(view===2||view===6){
        const camera=new T.PerspectiveCamera(fov,aspect,.2,320)
        camera.position.set(...eye)
        camera.lookAt(...aim)
        camera.updateMatrixWorld()
        const points=view===2?[[q.reach,q.head,0],[q.x,q.clearance,q.z],[q.x,q.hook,q.z]]:[perch(1),[q.x,q.hook,q.z]]
        for(const [x,y,z] of points){
          const p=new T.Vector3(x,y,z).project(camera)
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<1,'Lost the crew or load at '+[view,t,aspect,p.x,p.y])
        }
      }
    }
  }
}

// Check the actual articulated hierarchy, including all moving lines and the
// worker's gesture. Sampling the timeline alone cannot catch accumulated poses.
const m=new Proxy({}, {get:(o,key)=>o[key]??=new T.MeshStandardMaterial()})
const scene=new T.Scene(), move=finish(steel(scene,m)), gesture=finish(crew(scene,m))
function frame(t){
  move(t)
  gesture(t)
  scene.updateMatrixWorld()
  const transforms=[]
  scene.traverse(node=>transforms.push(...node.matrixWorld.elements))
  assert.ok(transforms.every(Number.isFinite))
  const {x,clearance,z}=liftAt(t)
  assert.deepEqual(scene.getObjectByName('section').position.toArray(),[x,clearance,z])
  return transforms
}
const grip=scene.getObjectByName('rail grip')
for(let i=0;i<=duration*10;i++){
  gesture(i/10)
  assert.ok(grip.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-1.22,1.422,3.644))<.0001,'Stay on the handrail')
}
const times=[0,5.4,10.65,11.99,14.4,19.25,20,26,29.9,30,35.97,36,38]
const forward=times.map(frame)
for(let i=times.length-1;i>=0;i--)assert.deepEqual(frame(times[i]),forward[i])

// Compare the centers of the actual cutouts, projected along the bolt axis.
function holes(plateName){
  return scene.getObjectsByProperty('name',plateName).flatMap(mesh=>
    mesh.geometry.parameters.shapes.holes.map(hole=>{
      const arc=hole.curves[0]
      return mesh.localToWorld(new T.Vector3(arc.aX,arc.aY,0))
    })
  )
}
function aligned(){
  const fixed=holes('splice plate').filter(p=>p.y>0)
  const moving=holes('foot plate')
  assert.equal(fixed.length,12)
  assert.equal(moving.length,12)
  return fixed.every(p=>moving.some(q=>Math.hypot(q.z-p.z,q.y-p.y)<1e-7))
}
frame(35)
assert.ok(!aligned())
frame(36)
assert.ok(aligned())

// Check both boot soles against the modeled plank ends in world coordinates.
const wood=scene.getObjectByName('tower').children.find(o=>o.material===m.timber)
const boards=[]
wood.geometry.computeBoundingBox()
for(let i=0;i<wood.count;i++){
  const matrix=new T.Matrix4()
  wood.getMatrixAt(i,matrix)
  const box=wood.geometry.boundingBox.clone().applyMatrix4(matrix.premultiply(wood.matrixWorld))
  if(Math.abs(box.max.y-.09)<.001 && box.max.x-box.min.x>7)boards.push(box)
}
assert.equal(boards.length,12)
for(const name of ['left boot','right boot']){
  const boot=new T.Box3().setFromObject(scene.getObjectByName(name),true)
  for(const {x,z} of [boot.min,boot.max]){
    assert.ok(boards.some(b=>b.min.x<x&&b.max.x>x&&b.min.z-.005<z&&b.max.z+.005>z&&Math.abs(boot.min.y-b.max.y)<.006),name)
  }
}
console.log('Passed Golden Gate lift geometry, staging, camera framing, timing and reverse motion.')
