import test from 'node:test';import assert from 'node:assert/strict';import {dataset,split,metrics} from '../src/supervised.js';import {NeuralNetwork} from '../src/neural.js';
const rows=Array.from({length:10},(_,i)=>({x:[i/10,0],y:Number(i>=5)}));
test('separação reproduzível sem vazamento de entradas',()=>{const a=split([...rows,rows[0]]);assert.deepEqual(a,split(rows));assert.equal(a.validation.length,2);assert.equal(a.train.length,8);assert.ok(a.validation.every(v=>!a.train.some(t=>JSON.stringify(t.x)===JSON.stringify(v.x))));});
test('rejeita dados inválidos e contraditórios',()=>{assert.throws(()=>dataset([{x:[0,0],y:0},{x:[0,0],y:1}]));assert.throws(()=>dataset([{x:[2,0],y:0},rows[0]]));assert.throws(()=>dataset([rows[0],rows[0]]));});
test('métricas de classificação',()=>{const m=metrics({predict:x=>x[0]},[{x:[0,0],y:0},{x:[1,0],y:1}]);assert.equal(m.accuracy,1);assert.equal(m.mse,0);});
test('treinamento personalizado reduz erro',()=>{const n=new NeuralNetwork(),s=split(rows),before=n.loss(s.train);n.train(s.train,1000);assert.ok(n.loss(s.train)<before);assert.ok(Number.isFinite(metrics(n,s.validation).mse));});
