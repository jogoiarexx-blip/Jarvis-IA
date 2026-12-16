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

import {createDistrict} from '../src/studio/district.js'
const district=()=>createDistrict(runtimeConfig(fresh('cidade')),createWorld3d)

test('Trânsito, direção, frenagem, desembarque e limite da rua',()=>{
 const game=district(),s=game.state
 const first=s.traffic[0].z
 game.ride()
 assert.ok(s.driving)
 for(let i=0;i<20;i++)game.step(.1,{forward:true})
 assert.equal(s.car.speed,9)
 assert.ok(s.traffic[0].z>first)
 game.ride()
 assert.ok(s.driving)
 for(let i=0;i<80;i++)game.step(.1,{forward:true})
 assert.ok(s.player.z<48&&s.player.z>46)
 game.ride()
 assert.ok(!s.driving)
 assert.equal(s.player.r,.27)
 assert.equal(s.car.speed,0)
})

test('Bateria, dois painéis distintos, entrega e turbo sem alterar a coleta',()=>{
 const g=district(),s=g.state
 const walk=(key,n)=>{for(let i=0;i<n;i++)g.step(.1,{[key]:true})}
 const enter=i=>{Object.assign(s.player,s.doors[i]);g.interact();assert.equal(s.room,i);walk('forward',12);g.interact()}
 const leave=()=>{walk('back',10);g.interact();assert.equal(s.room,null)}
 enter(1);assert.equal(s.quest,0);leave()
 enter(0);assert.equal(s.quest,1);leave()
 enter(1);assert.equal(s.quest,2)
 walk('left',11);g.interact();assert.ok(s.panels[0].on)
 assert.equal(s.quest,2)
 walk('right',22);g.interact();assert.equal(s.quest,3)
 walk('left',11);g.interact();assert.equal(s.quest,4)
 leave()
 assert.equal(s.collected,0)
 Object.assign(s.player,{x:6,z:6})
 g.ride();walk('forward',23)
 assert.equal(s.car.speed,13)
 assert.equal(district().state.quest,0)
})

test('Um pedido de cidade com carros gera o motor urbano e o GDD da missão',()=>{
 const project=propose('Crie um jogo de cidade 3D com carros e trânsito')
 assert.equal(project.kind,'cidade')
 assert.match(makeDocument(project),/turbo/)
 assert.match(compile(project).files['src/district.js'],/function createDistrict/)
})
