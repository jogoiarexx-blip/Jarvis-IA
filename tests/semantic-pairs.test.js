import test from 'node:test';import assert from 'node:assert/strict';
import {trainSemanticPairs,evaluateSemanticPairs,compareSemanticPair,semanticPairCurriculum} from '../src/semantic-pairs.js';
import {PAIR_TEST} from '../src/semantic-pair-data.js';
const model=trainSemanticPairs();
test('currículo sem sobreposição e avaliação contrastiva reproduzível',()=>{
 assert.deepEqual(semanticPairCurriculum(),{train:54,development:18,fresh:22});
 const report=evaluateSemanticPairs(model);assert.equal(report.parameters,97);assert.equal(report.training,54);assert.equal(report.total,22);
 assert.deepEqual(report.candidate,{correct:22,falsePositive:0,missed:0});assert.deepEqual(report.neuralOnly,report.candidate);
 assert.deepEqual(evaluateSemanticPairs(model,PAIR_TEST).candidate,{correct:18,falsePositive:0,missed:0});
 assert.deepEqual(evaluateSemanticPairs(trainSemanticPairs({contrast:false})).candidate,report.candidate);
});
test('comparação simétrica e bloqueios para ação, números, contexto e intenção',()=>{
 const a='o que é GPU',b='o que é processador gráfico';
 assert.equal(compareSemanticPair(model,a,b).score,compareSemanticPair(model,b,a).score);
 for(const [x,y] of [['como usar LOD','não use LOD'],['o que é módulo 2','o que é módulo 22'],['o que é LOD','como usar LOD'],['como usar LOD','como usar LOD e GPU'],['o que é GPU','execute GPU'],['como usar LOD','como usar LOD no meu jogo']])assert.equal(compareSemanticPair(model,x,y).suggested,false,y);
 assert.throws(()=>compareSemanticPair(model,'','GPU'));
 assert.match(compareSemanticPair(model,a,b).warning,/não substitui respostas/);
});
test('qualificadores distinguem categoria, subtipo e formato',()=>{
 for(const [a,b] of [['o que é shader','o que é vertex shader'],['o que é culling','o que é frustum culling'],['o que é GPU','o que é GPU integrada'],['o que é glTF','o que é GLB']]){
 const r=compareSemanticPair(model,a,b);assert.equal(r.specificMismatch,true);assert.equal(r.suggested,false,b);}
 const same=compareSemanticPair(model,'o que é vertex shader','o que significa vertex shader');assert.equal(same.specificMismatch,false);assert.equal(same.suggested,true);
});
