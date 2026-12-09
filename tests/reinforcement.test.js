import test from 'node:test';import assert from 'node:assert/strict';import {Agent,step} from '../src/reinforcement.js';
test('paredes e limites penalizam',()=>{assert.deepEqual(step(0,0),{state:0,reward:-3,done:false});assert.equal(step(1,2).state,1);});
test('recompensas terminais',()=>{assert.equal(step(23,1).reward,20);assert.equal(step(7,1).reward,-20);assert.equal(step(7,1).done,true);});
test('aprende caminho sem exploração',()=>{const a=new Agent();a.train(3000);const r=a.episode(0,false);assert.equal(r.success,true);assert.ok(r.path.length<=12);});
test('avaliação não altera memória',()=>{const a=new Agent();a.train(100);const p=a.snapshot();a.episode(0,false);assert.deepEqual(a.snapshot(),p);});
test('persistência e validação',()=>{const a=new Agent();a.train(20);assert.deepEqual(Agent.restore(a.snapshot()).snapshot(),a.snapshot());assert.throws(()=>Agent.restore({}));assert.throws(()=>a.train(-1));});
