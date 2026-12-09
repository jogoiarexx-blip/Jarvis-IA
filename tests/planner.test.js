import test from 'node:test';import assert from 'node:assert/strict';import {plan,executePlan} from '../src/planner.js';
const data={facts:[],rules:[]};
test('planeja dependências na ordem',()=>assert.deepEqual(plan(data,'relatório disponível').steps,['prepare-report','verify-report','download-report']));
test('objetivo desconhecido não executa',()=>assert.equal(plan(data,'abrir terminal').ok,false));
test('fato ensinado não simula execução',()=>assert.equal(plan({facts:['relatório disponível'],rules:[]},'relatório disponível').steps.length,3));
test('exige autorização',async()=>assert.rejects(executePlan(data,'relatório disponível',{},false)));
test('interrompe falha',async()=>{let called=false;const r=await executePlan(data,'relatório disponível',{'prepare-report':()=>false,'verify-report':()=>{called=true;return true;}},true);assert.equal(r.ok,false);assert.equal(called,false);});
test('executa e verifica cada etapa',async()=>{const r=await executePlan(data,'relatório disponível',{'prepare-report':()=>true,'verify-report':()=>true,'download-report':()=>true},true);assert.equal(r.ok,true);assert.equal(r.completed.length,3);});
