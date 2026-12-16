import test from 'node:test';
import assert from 'node:assert/strict';
import {generatedMap,inspectMap} from '../src/studio/city-map.js';
import {fresh,validate,deserialize,serialize} from '../src/studio/model.js';
import {makeDocument,readDesign} from '../src/studio/documents.js';
import {runtimeConfig,compile} from '../src/studio/build.js';
import {createWorld3d} from '../src/world3d-engine.js';

const project=fresh('cidade');
function patch(changes){
 const cells=generatedMap(project).split('');
 for(const [x,z,v] of changes){
  if(v==='F')cells[cells.indexOf('F')]='.';
  cells[z*project.size+x]=v;
 }
 return cells.join('');
}
test('Mapa automático preserva todos os destinos do gerador de cidade',()=>{
 for(let size=9;size<=17;size+=2)for(let goal=2;goal<=8;goal++)for(let seed=1;seed<=10;seed++){
  const s={...project,size,goal,seed},cityMap=generatedMap(s);
  const config=runtimeConfig(s),before=createWorld3d(config).state,after=createWorld3d({...config,cityMap}).state;
  assert.equal(inspectMap(cityMap,size).goal,goal);
  assert.deepEqual(before.grid,after.grid);
  assert.deepEqual(before.exit,after.exit);
  const coordinates=a=>a.crystals.map(c=>c.x+','+c.z).sort();
  assert.deepEqual(coordinates(before),coordinates(after));
 }
});
test('Recusa de bloqueios, destino isolado e dados incompatíveis',()=>{
 for(const [x,z] of [[1,1],[1,2],[2,1],[10,11],[3,3],[9,6]]){
  assert.throws(()=>inspectMap(patch([[x,z,'B']]),13),/livre/);
 }
 assert.throws(()=>inspectMap(patch([[6,6,'F'],[5,6,'B'],[7,6,'B'],[6,5,'B'],[6,7,'B']]),13),/Sem acesso/);
 assert.throws(()=>inspectMap(patch([[2,2,'P']]),13),/prédios/);
 assert.throws(()=>inspectMap(patch([[0,0,'.']]),13),/borda/);
 assert.throws(()=>inspectMap(patch([]).replace('F','.'),13),/farol/);
 assert.throws(()=>validate({...project,cityMap:patch([]),goal:3}),/cristais/);
 assert.throws(()=>validate({...project,cityMap:patch([]),size:15}),/dimensão/);
 assert.throws(()=>validate({...project,cityMap:'<script>'}),/incompatível/);
});
test('Mapa editado muda colisões e objetivos no jogo, JSON, GDD e fontes',()=>{
 const cityMap=patch([[4,4,'P'],[4,5,'B'],[1,5,'F'],[6,6,'C']]);
 const s=validate({...project,cityMap,goal:inspectMap(cityMap,13).goal});
 assert.deepEqual(deserialize(serialize(s)),s);
 assert.equal(readDesign(makeDocument(s),project).project.cityMap,cityMap);
 const kit=compile(s);
 assert.ok(kit.standalone.includes(cityMap));
 assert.ok(kit.files['src/config.js'].includes(cityMap));
 const g=createWorld3d(runtimeConfig(s)),a=g.state;
 assert.deepEqual(a.exit,{x:6,z:22});
 assert.ok(a.crystals.some(c=>c.x===26&&c.z===26));
 Object.assign(a.player,{x:18,z:18});
 for(let i=0;i<10;i++)g.step(.1,{forward:true});
 assert.ok(a.player.z>19&&a.player.z<20);
});
