import test from 'node:test';import assert from 'node:assert/strict';
import {TRAIN,HOLDOUT,LAYERS,PARAMETERS,trainProgramming,predictProgramming,evaluateProgramming} from '../src/programming-neural.js';
import {PROGRAMMING_MODEL} from '../src/programming-model.js';
import {reasonProgramming,formatProgrammingReason,programmingEvaluation} from '../src/programming-cognition.js';
test('CP6: treino neural reproduzível, dados separados e pesos reais',()=>{
 assert.deepEqual(LAYERS,[512,24,6]);assert.equal(PROGRAMMING_MODEL.weights.length,PARAMETERS);
 const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
 const seen=new Set(TRAIN.map(r=>normal(r.text)));assert.equal(seen.size,TRAIN.length);assert.ok(HOLDOUT.every(r=>!seen.has(normal(r.text))));
 const trained=trainProgramming();assert.deepEqual(trained.weights,PROGRAMMING_MODEL.weights);assert.ok(trained.lastLoss<trained.firstLoss);assert.equal(trained.trainCount,72);
 const m=evaluateProgramming(trained.weights);assert.equal(m.total,30);assert.ok(m.correct>=18);assert.ok(m.unknownWrong<=2);console.log('PROGRAMMING_NEURAL_EVAL '+JSON.stringify({...m,details:undefined}));
});
test('CP6: recuperação de conhecimento e experiência com referência aos trechos',()=>{
 const r=reasonProgramming('Corrigir Math.pi em JavaScript; otimizar FPS e preservar texturas');
 assert.equal(r.policy,'REVIEW_ONLY');assert.equal(r.intent.label,'desconhecido');assert.ok(r.knowledge.length>0&&r.knowledge.length<=5);
 assert.ok(r.knowledge.every(k=>k.refs.length&&k.reference));assert.equal(r.experiences.length,1);assert.equal(r.experiences[0].recipe.id,'math-pi');
 assert.match(formatProgrammingReason(r),/Nenhum código executado/);assert.ok(r.plan.subjects.every(s=>s.status==='não iniciado'));
});
test('CP6: linguagem, fontes e nenhuma ação mesmo com alta confiança',()=>{
 const r=reasonProgramming('Compilar Rust para Windows');assert.ok(r.knowledge.some(k=>k.id==='rust/ownership'));assert.equal(r.intent.advisory,true);
 const restricted=reasonProgramming('Não publicar na main');assert.equal(restricted.intent.label,'desconhecido');assert.equal(restricted.policy,'REVIEW_ONLY');
 const quoted=reasonProgramming('Melhorar HUD\n> Corrigir Math.pi');assert.equal(quoted.experiences.length,0);assert.equal(quoted.intent.label,'desconhecido');
 assert.throws(()=>reasonProgramming(''));assert.throws(()=>predictProgramming([], 'rust'));
});
test('CP6: avaliação separada e limites explícitos',()=>{const e=programmingEvaluation();assert.equal(e.total,HOLDOUT.length);assert.equal(e.trainCount,TRAIN.length);assert.match(e.scope,/não é avaliação independente/);});
