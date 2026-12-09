import test from 'node:test';import assert from 'node:assert/strict';import {interpret,respond} from '../src/language.js';
test('ensino explícito',()=>assert.deepEqual(interpret('Aprenda que Tenho Chave.'),{kind:'fact',fact:'tenho chave'}));
test('regra conjuntiva',()=>assert.deepEqual(interpret('Se tenho chave e estou perto, então posso abrir porta.'),{kind:'rule',premises:['tenho chave','estou perto'],conclusion:'posso abrir porta'}));
test('pergunta não ensina',()=>{assert.notEqual(interpret('Aprenda que tenho chave?').kind,'fact');assert.equal(interpret('É verdade que tenho chave?').goal,'tenho chave');});
test('ambiguidade não vira fato',()=>{assert.equal(interpret('abra o navegador').kind,'unknown');assert.equal(interpret('Se a ou b então c').kind,'unknown');});
test('resposta usa inferência',()=>{const d={facts:['a'],rules:[{premises:['a'],conclusion:'b'}]};assert.match(respond(d,interpret('b?')),/b ← a/);assert.match(respond(d,interpret('c?')),/não tenho/);});
test('diagnóstico e saudação',()=>{assert.match(respond({facts:[],rules:[{premises:['a'],conclusion:'b'}]},interpret('b?')),/faltantes/);assert.equal(interpret('Olá!').kind,'greeting');});
