import test from 'node:test';import assert from 'node:assert/strict';import {assess,predict,prepare,execute} from '../src/cognition.js';import {NeuralNetwork} from '../src/neural.js';
const empty={facts:[],rules:[]};
test('conflito suspende resposta e recuperação',()=>{const r=assess({facts:['a','não a'],rules:[]},'a',{answer:()=>{throw Error('não chamar')}});assert.equal(r.status,'conflict');});
test('recuperação não vira prova',()=>{const r=assess(empty,'a',{related:()=> 'b',documents:()=> 'texto'});assert.equal(r.status,'unknown');assert.equal(r.related,'b');});
test('previsão neural não altera memória',()=>{const r=predict(new NeuralNetwork().snapshot(),[0,1],empty,'a');assert.equal(r.status,'unknown');assert.ok(r.value>=0&&r.value<=1);assert.deepEqual(empty.facts,[]);});
test('auditoria bloqueia execução',async()=>{const d={facts:['não relatório disponível'],rules:[]};assert.equal(prepare(d,'relatório disponível').ok,false);assert.equal((await execute(d,'relatório disponível',{},true)).ok,false);await assert.rejects(execute(empty,'relatório disponível',{},false));});
test('execução autorizada preserva verificações',async()=>{const r=await execute(empty,'relatório disponível',{'prepare-report':()=>true,'verify-report':()=>true,'download-report':()=>true},true);assert.equal(r.ok,true);});
