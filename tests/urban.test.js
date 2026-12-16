import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,validate,serialize,deserialize} from '../src/studio/model.js';
import {makeDocument,readDesign,propose} from '../src/studio/documents.js';
import {refine} from '../src/studio/refine.js';
import {compile,runtimeConfig} from '../src/studio/build.js';
import {createWorld3d} from '../src/world3d-engine.js';
import {createDistrict} from '../src/studio/district.js';
import {urbanDefaults} from '../src/studio/urban.js';

const input='Crie um jogo de cidade 3D com carro azul, personagem verde, mecânica Júlia, técnico André, prédios altos, trânsito intenso, missão de entrega e 6 cristais';
test('Cidade personalizada sobrevive a JSON, GDD e código exportado',()=>{
 const s=propose(input);
 assert.deepEqual([s.kind,s.theme,s.paint,s.skin,s.mechanic,s.tech,s.goal,s.buildings,s.flow,s.mission],['cidade','litoral','#4e9aff','#63f4a0','Júlia','André',6,'altos','intenso','entrega']);
 assert.equal(propose('trânsito leve',s).quality,s.quality);
 const cfg=runtimeConfig(s);
 assert.deepEqual(deserialize(serialize(s)),s);
 assert.deepEqual(runtimeConfig(readDesign(makeDocument(s),fresh('cidade')).project),cfg);
 const built=compile(s);
 assert.match(built.standalone,/Júlia/);
 assert.match(built.files['src/config.js'],/entrega/);
 assert.equal(createDistrict(cfg,createWorld3d).state.traffic.length,6);
});
test('Projetos antigos, alterações, limites e desfazer pelo chat',()=>{
 const old=fresh('cidade');
 for(const k in urbanDefaults)delete old[k];
 assert.deepEqual(validate(old),fresh('cidade'));
 const root={input,topic:'proposta do estúdio'};
 const change='carro vermelho, missão de reparo, prédios baixos e técnico José';
 const s=deserialize(refine(change,[root]).idea);
 assert.deepEqual([s.paint,s.mission,s.buildings,s.tech,s.mechanic,s.goal],['#fb594a','reparo','baixos','José','Júlia',6]);
 assert.deepEqual(deserialize(refine('desfazer ajuste',[root,{input:change,topic:'ajuste do estúdio'}]).idea),propose(input));
 for(const patch of [{mission:'inexistente'},{paint:'red'},{tech:'<script>'},{flow:7},{buildings:'livres'}])assert.throws(()=>validate({...s,...patch}));
 assert.throws(()=>propose('carro vermelho e carro azul',s));
});
for(const mission of ['opcional','entrega','reparo'])test('Farol e turbo com missão '+mission,()=>{
 const g=createDistrict(runtimeConfig({...fresh('cidade'),mission}),createWorld3d),s=g.state;
 for(const c of s.crystals){Object.assign(s.player,{x:c.x,z:c.z});g.step(.01)}
 function finish(){Object.assign(s.player,s.exit);g.step(.01)}
 finish();
 if(mission==='opcional')return assert.equal(s.status,'won');
 assert.equal(s.status,'playing');
 const move=(x,z)=>{Object.assign(s.player,{x,z});g.interact()};
 for(const door of s.doors){move(door.x,door.z);move(5,6);move(5,2)}
 if(mission==='reparo'){
  finish();assert.equal(s.status,'playing');
  move(s.doors[1].x,s.doors[1].z);move(1,5);move(9,5);move(5,6);move(5,2);
 }
 assert.equal(s.quest,4);finish();assert.equal(s.status,'won');
});
