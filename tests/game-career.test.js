import test from 'node:test';
import assert from 'node:assert/strict';
import {careerState} from '../src/game-career.js';
import {planFeature,exportFeature} from '../src/game-feature.js';
import {openGameZip} from '../src/game-zip.js';
import {fresh} from '../src/studio/model.js';
import {compile,downloadPackage} from '../src/studio/build.js';
test('CP11 · recompensas únicas e inventário persistente',()=>{
 const c=careerState();
 assert.equal(c.act('claim',0),false);
 assert.equal(c.act('equip',1),false);
 assert.equal(c.act('finish',1),true);
 assert.equal(c.act('finish',1),false);
 assert.ok(c.act('claim',0));
 assert.equal(c.act('claim',0),false);
 assert.ok(c.act('equip',1));
 const restored=careerState(c.save());
 assert.deepEqual(restored.stats(),{level:2,xp:100,coins:5});
 assert.equal(restored.state.equip,1);
 restored.act('equip',0);restored.act('equip',1);
 assert.equal(restored.stats().coins,5);
 restored.act('finish',2);restored.act('finish',3,true);
 assert.ok(restored.act('claim',1));assert.ok(restored.act('claim',2));
 assert.deepEqual(restored.stats(),{level:4,xp:300,coins:205});
});
test('CP11 · recusa progresso inconsistente',()=>{
 const c=careerState();
 for(const change of [{cleared:[1,1]},{owned:[0,3]},{claimed:[0]},{equip:4},{won:true}]){
  assert.throws(()=>careerState(JSON.stringify({...c.state,...change})));
 }
 for(const n of [0,-1,1000,1.5,NaN,'1'])assert.equal(c.act('finish',n),false);
});
test('CP11 · integração automática nos quatro jogos 2D e sinal manual em outros projetos',async()=>{
 for(const kind of ['corrida','plataforma','sobrevivencia','coleta','labirinto']){
  const project=await openGameZip(downloadPackage(compile(fresh(kind))));
  const plan=await planFeature(project,'index.html',{career:true});
  assert.equal(plan.config.studio,kind!=='labirinto');
  const copy=await openGameZip(await exportFeature(project,plan,true));
  assert.equal(copy.files.length,project.files.length+2);
 }
});
