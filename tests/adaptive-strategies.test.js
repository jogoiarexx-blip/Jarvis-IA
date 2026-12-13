import test from 'node:test';import assert from 'node:assert/strict';
import {rankStrategies,assessZIPStrategy,formatStrategyRanking} from '../src/adaptive-strategies.js';
const context={scope:'projeto',project:'game-a',problem:'erro configuração inicial',revision:'r2'};
const row=(id,changes={})=>({id,project:'game-a',problem:context.problem,attempt:'Validar configuração',evidence:'Teste declarado',revision:'r2',outcome:'funcionou',at:'2026-12-12T00:00:00Z',...changes});
const state=entries=>({version:1,entries});
const prefix='Patch ZIP — testes declarativos: ';
const hashEvidence='Base SHA-256: '+ 'a'.repeat(64)+'; candidata SHA-256: '+ 'b'.repeat(64)+'; testes SHA-256: '+ 'c'.repeat(64)+'.';
test('prioriza reteste na mesma revisão, isola projeto e separa casos semelhantes',()=>{
 const r=rankStrategies(state([row('a'),row('b',{attempt:'Revisar import',revision:'r1'}),row('c',{attempt:'Reiniciar',outcome:'falhou'}),row('d',{project:'game-b',attempt:'Outro projeto'}),row('e',{problem:'erro configuração inicial adicional',attempt:'Caso parecido'})]),context);
 assert.deepEqual(r.strategies.map(x=>x.status),['reteste mesma revisão','reteste outra revisão','investigar']);
 assert.equal(r.similar.length,1);assert.ok(!formatStrategyRanking(r).includes('Outro projeto'));
});
test('agrupar comparação repetida não infla evidência; conflito impede recomendação',()=>{
 const attempt=prefix+'math-pi, json-trailing-comma';
 const r=rankStrategies(state([row('a',{attempt,evidence:hashEvidence}),row('b',{attempt,evidence:hashEvidence,revision:'r1'}),row('c',{attempt,evidence:hashEvidence,outcome:'falhou'})]),context);
 assert.equal(r.strategies[0].observations,1);assert.equal(r.strategies[0].records,3);assert.equal(r.strategies[0].conflicts,1);assert.equal(r.strategies[0].status,'investigar');
 const one=assessZIPStrategy(r,{patches:[{bundle:{edits:[{rule:'math-pi'}]}}]});assert.equal(one.status,'sem histórico exato');
 const all=assessZIPStrategy(r,{patches:[{bundle:{edits:[{rule:'math-pi'},{rule:'json-trailing-comma'}]}}]});assert.equal(all.status,'investigar');
});
test('sem revisão não assume equivalência; incerteza bloqueia prioridade e novos registros atualizam ranking',()=>{
 const a=row('a');const b=row('b',{outcome:'inconclusivo',evidence:'Resultado instável'});
 assert.equal(rankStrategies(state([a]),{...context,revision:''}).strategies[0].status,'reteste outra revisão');
 assert.equal(rankStrategies(state([a,b]),context).strategies[0].status,'inconclusivo');
 assert.equal(rankStrategies(state([]),context).strategies.length,0);
 assert.throws(()=>rankStrategies(state([]),{...context,scope:'geral'}));
});