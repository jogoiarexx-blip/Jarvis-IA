import test from 'node:test';import assert from 'node:assert/strict';
import {trainSemanticPairs,evaluateSemanticPairs,compareSemanticPair} from '../src/semantic-pairs.js';
import {PAIR_TRAIN,PAIR_TEST} from '../src/semantic-pair-data.js';
const model=trainSemanticPairs();
test('escola semântica reproduz avaliação e declara falso positivo',()=>{
 const key=r=>[r.a,r.b].map(s=>s.toLowerCase().trim()).sort().join('|');
 const train=new Set(PAIR_TRAIN.map(key));assert.ok(PAIR_TEST.every(r=>!train.has(key(r))));
 const report=evaluateSemanticPairs(model);assert.equal(report.parameters,81);assert.equal(report.training,30);assert.equal(report.total,18);
 assert.deepEqual(report.baseline,{correct:10,falsePositive:0,missed:8});assert.deepEqual(report.candidate,{correct:17,falsePositive:1,missed:0});
 assert.equal(report.rows.find(r=>r.suggested&&!r.equivalent).b,'o que é vertex shader');
});
test('comparação simétrica e bloqueios para ação, números, contexto e intenção',()=>{
 const a='o que é GPU',b='o que é processador gráfico';
 assert.equal(compareSemanticPair(model,a,b).score,compareSemanticPair(model,b,a).score);
 for(const [x,y] of [['como usar LOD','não use LOD'],['o que é módulo 2','o que é módulo 22'],['o que é LOD','como usar LOD'],['como usar LOD','como usar LOD e GPU'],['o que é GPU','execute GPU'],['como usar LOD','como usar LOD no meu jogo']])assert.equal(compareSemanticPair(model,x,y).suggested,false,y);
 assert.throws(()=>compareSemanticPair(model,'','GPU'));
 assert.match(compareSemanticPair(model,a,b).warning,/não substitui respostas/);
});
