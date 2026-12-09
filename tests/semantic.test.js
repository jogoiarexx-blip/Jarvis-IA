import test from 'node:test';import assert from 'node:assert/strict';import {tokens,vector,cosine,associations,search} from '../src/semantic.js';
test('normalização portuguesa',()=>assert.deepEqual(tokens('AÇÃO, ChÁVE!'),['acao','chave']));
test('cosseno e vetor vazio',()=>{assert.equal(cosine(vector('a'),vector('a')),1);assert.equal(cosine(vector(''),vector('a')),0);});
test('sinônimo ensinado recupera conceito',()=>{const d={facts:['automóvel azul'],rules:[]};assert.equal(search(d,'carro').length,0);assert.equal(search(d,'carro',[['carro','automóvel']])[0].label,'automóvel azul');});
test('grafo sugere sem comprovar',()=>{const d={facts:[],rules:[{premises:['chave'],conclusion:'porta aberta'}]};const r=search(d,'chave').find(x=>x.label==='porta aberta');assert.equal(r.kind,'unknown');assert.equal(r.source,'grafo');});
test('edição da memória reflete na busca',()=>{assert.equal(search({facts:[],rules:[]},'carro').length,0);assert.throws(()=>associations([['duas palavras','x']]));});
