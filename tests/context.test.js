import test from 'node:test';import assert from 'node:assert/strict';import {Conversation} from '../src/context.js';
test('referência sem contexto pede esclarecimento',()=>assert.equal(new Conversation().resolve('Por quê?').kind,'clarify'));
test('continuidade e reavaliação da memória',()=>{const c=new Conversation(),i=c.resolve('a?');c.remember('a?',i,'sim');const q=c.resolve('Por quê?');assert.equal(q.goal,'a');assert.match(c.answer({facts:[],rules:[]},q),/não tenho/);assert.match(c.answer({facts:['a'],rules:[]},q),/fato ensinado/);});
test('novo assunto substitui anterior',()=>{const c=new Conversation();for(const s of ['a?','b?'])c.remember(s,c.resolve(s),'');assert.equal(c.resolve('E isso?').goal,'b');});
test('ensino recusado não muda assunto',()=>{const c=new Conversation();c.remember('a?',c.resolve('a?'),'');c.remember('Aprenda que b',c.resolve('Aprenda que b'),'cancelado',false);assert.equal(c.topic,'a');});
test('pronome ambíguo não inventa referência',()=>{const c=new Conversation();c.remember('a?',c.resolve('a?'),'');assert.equal(c.resolve('Ele funciona?').kind,'clarify');});
test('histórico limitado e limpeza',()=>{const c=new Conversation();for(let i=0;i<40;i++)c.remember('a?',c.resolve('a?'),'');assert.equal(c.turns.length,30);c.clear();assert.equal(c.topic,null);assert.equal(c.turns.length,0);});
