import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validate,deserialize,serialize} from '../src/studio/model.js';
import {missionDefaults} from '../src/studio/mission.js';
import {compile,runtimeConfig} from '../src/studio/build.js';
import {readDesign,makeDocument} from '../src/studio/documents.js';
import {createWorld3d} from '../src/world3d-engine.js';
import {createDistrict} from '../src/studio/district.js';

const project={...fresh('cidade'),questTitle:'O último trem',mechanic:'Ana',tech:'João',cargo:'bobina',mission:'reparo',panelOrder:'direita',prize:'ima',offerText:'Urgente: leve a {carga} até {tecnico}.',repairText:'Ative o lado direito.',finishText:'{mecanica} agradece! Prêmio: {premio}.'};
function play(overrides={}){
 const g=createDistrict(runtimeConfig({...project,...overrides}),createWorld3d),s=g.state;
 const move=(x,z)=>{Object.assign(s.player,{x,z});g.interact()};
 const enter=i=>move(s.doors[i].x,s.doors[i].z);
 const talk=()=>move(5,6),leave=()=>move(5,2);
 return {g,s,move,enter,talk,leave};
}
test('Missão editada conserva campos em JSON, GDD e exportação, inclusive textos literais',()=>{
 const edited={...project,offerText:'</script> **{carga}**: {tecnico}.'};
 assert.deepEqual(deserialize(serialize(edited)),edited);
 assert.deepEqual(readDesign(makeDocument(edited),fresh('cidade')).project,edited);
 const kit=compile(edited);
 assert.ok(!kit.standalone.includes('</script> **bobina'));
 assert.ok(kit.files['src/config.js'].includes('**bobina**: João.'));
 const old=fresh('cidade');
 for(const k of Object.keys(missionDefaults))delete old[k];
 assert.deepEqual(validate(old),fresh('cidade'));
});
test('Rejeita pré-requisito impossível, recompensa desconhecida e fala inválida',()=>{
 for(const bad of [{minimum:6},{minimum:-1},{minimum:1.2},{prize:'outra'},{panelOrder:'inversa'},{repairText:'{inexistente}'},{finishText:' '},{offerText:'a'.repeat(141)}])
  assert.throws(()=>validate({...project,...bad}));
});
test('Falas, coleta mínima, ordem de reparo e recompensa ao concluir',()=>{
 const {g,s,enter,talk,leave,move}=play({minimum:1});
 enter(0);talk();assert.equal(s.quest,0);leave();
 const c=s.crystals[0];Object.assign(s.player,{x:c.x,z:c.z});g.step(.01);
 enter(0);talk();assert.equal(g.task(),'Ana — Urgente: leve a bobina até João.');leave();
 enter(1);talk();assert.equal(g.task(),'João — Ative o lado direito.');
 move(1,5);assert.equal(s.panels[0].on,false);
 move(9,5);move(1,5);assert.equal(s.quest,3);
 talk();assert.equal(s.quest,4);assert.equal(g.task(),'João — Ana agradece! Prêmio: ímã de cristais.');
 talk();assert.equal(s.quest,4);leave();
 assert.equal(s.collected,1);
});
for(const prize of ['turbo','passo','ima'])test('Entrega aplica apenas a recompensa escolhida · '+prize,()=>{
 const {g,s,enter,talk,leave}=play({mission:'entrega',prize});
 enter(0);talk();leave();enter(1);talk();leave();
 assert.equal(s.quest,4);
 Object.assign(s.player,{x:6,z:6,yaw:0});g.step(.1,{forward:true});
 assert.ok(Math.abs(s.player.z-6-.4125*(prize==='passo'?1.35:1))<1e-6);
 const c=s.crystals[0];Object.assign(s.player,{x:c.x+1.5,z:c.z});g.step(.01);
 assert.equal(c.collected,prize==='ima');
 Object.assign(s.player,{x:6,z:6});g.ride();
 for(let i=0;i<23;i++)g.step(.1,{forward:true});
 assert.equal(s.car.speed,prize==='turbo'?13:9);
});
