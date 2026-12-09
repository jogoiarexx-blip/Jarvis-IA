import test from 'node:test';import assert from 'node:assert/strict';
import {lazyModule,singleMemo,createLazyRegistry} from '../src/runtime-cache.js';
import {benchmarkRuntime} from '../src/runtime-benchmark.js';
test('lazy inicializa uma vez inclusive chamadas simultâneas',async()=>{let n=0;const m=lazyModule(async()=>++n);assert.equal(m.stats().ready,false);assert.deepEqual(await Promise.all([m.get(),m.get(),m.get()]),[1,1,1]);assert.equal(n,1);assert.equal(m.stats().ready,true);});
test('falha permite nova tentativa de inicialização',async()=>{let n=0;const m=lazyModule(()=>{if(++n===1)throw Error('falha');return n;});await assert.rejects(()=>m.get());assert.equal(await m.get(),2);assert.equal(m.stats().attempts,2);});
test('memo limitado e invalidado por chave e clear',()=>{const m=singleMemo(x=>x*2);assert.equal(m.get('a',2),4);assert.equal(m.get('a',2),4);assert.equal(m.get('b',3),6);m.clear();assert.equal(m.get('b',3),6);assert.deepEqual(m.stats(),{hits:1,misses:3,entries:1});});
test('registro não inicializa módulos não usados',async()=>{const r=createLazyRegistry();r.register('a',()=>1);r.register('b',()=>2);assert.equal(await r.get('a'),1);assert.deepEqual(r.stats().map(x=>x.ready),[true,false]);});
test('benchmark confirma equivalência, sem exigir tempo de máquina',()=>{const r=benchmarkRuntime({observations:20,queries:8,neural:false});assert.equal(r.identical,true);assert.deepEqual(r.cache,{hits:7,misses:1,entries:1});});
