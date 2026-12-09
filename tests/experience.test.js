import test from 'node:test';import assert from 'node:assert/strict';import {choose,record,loadHistory,prepareReport} from '../src/experience.js';
const entry={goal:'relatório disponível',strategy:'direct',ok:false,log:[]};
test('estratégia inicial',()=>assert.equal(choose([],entry.goal),'direct'));
test('falha muda preferência',()=>assert.equal(choose(record([],entry),entry.goal),'roundtrip'));
test('sucesso aumenta preferência',()=>assert.equal(choose(record([],{...entry,ok:true}),entry.goal),'direct'));
test('experiência isolada por objetivo',()=>assert.equal(choose(record([],entry),'outro'),'direct'));
test('histórico limitado e imutável',()=>{const h=Array(200).fill(entry);const n=record(h,entry);assert.equal(n.length,200);assert.notEqual(n,h);});
test('memória inválida recuperável',()=>assert.deepEqual(loadHistory({getItem:()=>'{'}),[]));
test('estratégias geram relatório equivalente',()=>{const d={facts:['a'],rules:[]};assert.deepEqual(prepareReport(d,['a'],'direct'),prepareReport(d,['a'],'roundtrip'));assert.throws(()=>prepareReport(d,[],'unknown'));});
