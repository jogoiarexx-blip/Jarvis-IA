import test from 'node:test';import assert from 'node:assert/strict';import {NeuralNetwork,xor} from '../src/neural.js';
test('inicialização reproduzível e não uniforme',()=>{const a=new NeuralNetwork(),b=new NeuralNetwork();assert.deepEqual(a.snapshot(),b.snapshot());assert.notEqual(a.w[0][0],a.w[1][0]);});
test('aprende XOR por retropropagação',()=>{const n=new NeuralNetwork(),before=n.loss(xor);n.train(xor,10000);assert.ok(n.loss(xor)<before);assert.ok(n.loss(xor)<0.03);for(const r of xor)assert.equal(Number(n.predict(r.x)>=0.5),r.y);});
test('persistência dos pesos',()=>{const n=new NeuralNetwork();n.train(xor,100);assert.equal(NeuralNetwork.restore(n.snapshot()).predict([0,1]),n.predict([0,1]));});
test('rejeita dados inválidos sem treinar',()=>{const n=new NeuralNetwork(),before=n.snapshot();assert.throws(()=>n.train([...xor,{x:[0,1],y:NaN}]));assert.deepEqual(n.snapshot(),before);assert.throws(()=>n.predict([2,0]));assert.throws(()=>NeuralNetwork.restore({}));});
