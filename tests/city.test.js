import test from "node:test"
import {createWorld3d} from '../src/world3d-engine.js'
import {runtimeConfig} from '../src/studio/build.js'
import {fresh} from '../src/studio/model.js'
import assert from 'node:assert/strict'
test('Cidade 3D permite coletar todos os cristais e vencer em 175 configurações',()=>{
for (let size=9;size<=17;size+=2)for(let goal=2;goal<=8;goal++)for(let i=0;i<5;i++){
 const seed=999999-9973*i
 const {state:s,step}=createWorld3d(runtimeConfig({...fresh('cidade'),size,goal,seed}))
 for(const obj of [...s.crystals,s.exit]){
  if(obj.collected||s.status==='won')continue
  const queue=[[Math.floor(s.player.x/4),Math.floor(s.player.z/4),[]]],seen=new Set()
  let found=false
  for (let [x,z,path] of queue){
   if(seen.has(z*size+x))continue
   seen.add(z*size+x)
   if(x*4+2===obj.x&&z*4+2===obj.z){
    for(let key of path)for(let k=0;k<10;k++){step(4/4.125/10,{[key]:true})}
    found=true; break
   }
   for (const [dx,dz,key] of [[0,1,'forward'],[0,-1,'back'],[1,0,'right'],[-1,0,'left']]){
    if(!s.grid[z+dz][x+dx])queue.push([x+dx,z+dz,[...path,key]])
   }
  }
  assert.ok(found)
 }
 assert.equal(s.collected,goal)
 assert.equal(s.status,'won')
}
})

import {compile} from '../src/studio/build.js'
import {makeDocument,propose,readDesign} from '../src/studio/documents.js'
import {planFeature} from '../src/game-feature.js'

test('Cidade 3D mantém parâmetros do GDD e integra o pacote com a carreira',async()=>{
 const project=propose('Crie um jogo de cidade 3D com 6 cristais e semente 218')
 assert.equal(project.kind,'cidade')
 assert.equal(project.goal,6)
 assert.equal(project.seed,218)
 const loaded=readDesign(makeDocument(project),fresh('cidade')).project
 assert.deepEqual(runtimeConfig(loaded),runtimeConfig(project))
 const {files,standalone}=compile(loaded)
 assert.match(standalone,/function bootCity/)
 assert.match(files['src/main.js'],/jarvis:fase/)
 const source=Object.entries(files).map(([webkitRelativePath,text])=>Object.assign(new Blob([text]),{webkitRelativePath}))
 const plan=await planFeature({files:source,dirs:[]},'index.html',{career:true})
 assert.ok(plan.config.city)
 assert.match(plan.test[0],/Cidade 3D/)
})
