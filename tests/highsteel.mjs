// Check the visible contact surfaces in Hine's two low-angle studies.
// Distances below are to the supporting planes, not full collision tests.
import assert from 'node:assert/strict'
import {PerspectiveCamera,BoxGeometry,Matrix4,SphereGeometry,Vector3} from '../engine/renderer/three.js'
import {Batch,stride} from '../projects/empire-state/models/kit.js'
import {workwear} from '../projects/empire-state/models/crew.js'
import {highsteel,steelCamera} from '../projects/empire-state/models/highsteel.js'

const batch=new Batch(),v=new Vector3(),matrix=new Matrix4()
// Match the instance meshes in models/renderer.js. Allow 0.1 mm for the
// independent Float32 translations of the steel and clothing at y ≈ 1200 m.
const shapes={round:new SphereGeometry(.5,10,8),box:new BoxGeometry(),finger:workwear().finger}
const tolerance=.0001
function instances(name,match){
  const {count,data}=batch.streams[name],rows=[]
  for(let i=0;i<count*stride;i+=stride){
    const row=data.subarray(i,i+stride)
    if(match(row))rows.push(row)
  }
  return rows
}

// kit.js packs a basis vector and one translation component per vec4.
// Transform the mesh vertices, so a correct wrist alone cannot pass.
function clearance(name,a,{normal,height}){
  const points=shapes[name].attributes.position
  matrix.set(a[0],a[4],a[8],a[3], a[1],a[5],a[9],a[7], a[2],a[6],a[10],a[11], 0,0,0,1)
  let low=Infinity
  for(let j=0;j<points.count;j++){
    const p=v.fromBufferAttribute(points,j).applyMatrix4(matrix)
    low=Math.min(low,p.dot(normal)-height)
  }
  return low
}

// The climbing boom is the only inclined truss over 30 m long. Its four
// horizontal angle legs are 26 mm thick. Find the two upper faces by height.
function boomPlane(){
  const rails=instances('box',a=>Math.hypot(a[0],a[1],a[2])>30&&a[0]>0&&a[1]<0&&
    Math.abs(Math.hypot(a[4],a[5],a[6])-.026)<1e-6)
  assert.equal(rails.length,4)
  const normal=new Vector3().fromArray(rails[0],4).normalize()
  const heights=rails.map(a=>new Vector3(a[3],a[7],a[11]).dot(normal)+.5*Math.hypot(a[4],a[5],a[6]))
  heights.sort((a,b)=>b-a)
  assert.ok(heights[0]-heights[1]<tolerance)
  return {normal,height:heights[0]}
}

// Worker instance colors from highsteel.js distinguish palms, soles and
// heel blocks from other spheres and boxes in the moving batch.
const painted=color=>a=>Math.round(a[12]*255)*65536+Math.round(a[13]*255)*256+Math.round(a[14]*255)===color
const onFloor={normal:new Vector3(0,1,0),height:1200} // local stage datum
const onColumn={...onFloor,height:onFloor.height+1.12} // exposed column above the girder
for(const key of ['iron','derrick']){
  const iron=key==='iron',peak=[0,0,0,0]
  for(let tick=0;tick<=240;tick++){
    batch.reset()
    highsteel(batch,key,tick/240)
    if(iron){
      const lens=steelCamera(key,tick/240,1100/874.76)
      const cam=new PerspectiveCamera(lens.vertical,1100/874.76,.65,31500)
      cam.position.fromArray(lens.eye)
      cam.lookAt(...lens.target)
      cam.updateMatrixWorld()
      // H4. Leave sky between the nearer face and the standing man's
      // shoulder throughout the pullback. Lens shift translates both equally.
      const project=a=>new Vector3(a[3],a[7],a[11]).project(cam)
      const [left,right]=instances('face',()=>true).map(project)
      const shoulders=instances('round',a=>Math.abs(a[0]-.191)<1e-6).slice(0,2)
      assert.equal(shoulders.length,2)
      for(const p of shoulders.map(project))assert.ok((right.x-p.x)*550>53)
      if(tick===156){
        const separation=(right.x-left.x)*550
        assert.ok(separation>80&&separation<100&&Math.abs(right.y-left.y)*437.38<22)
      }
    }
    const steel=iron?onFloor:boomPlane()
    const palms=instances('round',painted(0x986739)),digits=instances('finger',painted(0x986739))
    const soles=instances('round',painted(0x201f1e)),heels=instances('box',painted(0x211b18))
    const count=iron?6:4 // two hands and boots per person
    assert.deepEqual([palms.length,digits.length,soles.length,heels.length],[count,count*5,count,count])
    let planted=0
    function check(i,part,distances){
      const low=Math.min(...distances),high=Math.max(...distances)
      const label=key+' tick '+tick+' '+part+' '+i
      assert.ok(low>=-tolerance,label+' intersects steel by '+(-low)+' m')
      if(iron)assert.ok(high<=tolerance,label+' misses steel by '+high+' m')
      else{
        peak[i]=Math.max(peak[i],low)
        if(high<=tolerance)planted++
      }
    }
    // The two upper connectors stand on the beam. Omit the third man
    // one level down and the standing connector's unbraced hand.
    for(let i=0;i<(iron?4:2);i++){
      check(i,'foot',[clearance('round',soles[i],steel),clearance('box',heels[i],steel)])
      if(iron&&i===0)continue
      const support=iron&&i===1?onColumn:steel
      const fingers=digits.slice(i*5,i*5+5).map(a=>clearance('finger',a,support))
      assert.ok(fingers.pop()>=-tolerance,'thumb intersects steel') // thumb curls clear
      check(i+2,'hand',[clearance('round',palms[i],support),...fingers])
    }
    if(!iron){
      const step=instances('box',a=>Math.abs(a[0]-1.42)<1e-5&&Math.abs(a[5]-.12)<1e-5)[0]
      const plane={normal:onFloor.normal,height:step[7]+.06}
      for(const i of [2,3]){
        assert.ok(Math.abs(clearance('round',soles[i],plane))<tolerance)
        assert.ok(Math.abs(clearance('box',heels[i],plane))<tolerance)
      }
    }
    if(!iron)assert.ok(planted>=3,'lost three-point contact at tick '+tick)
  }
  // Every hand and boot must actually move through the 140 mm swing.
  // Sampling can miss the peak by up to 1 mm.
  if(!iron)for(const lift of peak)assert.ok(Math.abs(lift-.14)<.001,'unexpected climb clearance '+lift)
}
