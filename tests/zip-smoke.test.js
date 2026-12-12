import test from 'node:test';import assert from 'node:assert/strict';
import {parseSmokeCases,runSmokeCase,compareSmokeCases} from '../src/zip-smoke.js';
test('compara JSON inválido e corrigido, identifica melhora e regressão',()=>{
 const cases=parseSmokeCases(JSON.stringify([{kind:'json',path:'src/data.json',key:['speed'],expected:4},{kind:'json',path:'src/other.json',key:['on'],expected:true}]));
 const r=compareSmokeCases(cases,['{"speed":4,}','{"on":true}'],['{"speed":4}','{"on":false}']);
 assert.equal(r.ok,false);assert.equal(r.passed,1);assert.equal(r.regressions,1);assert.equal(r.rows[0].improved,true);assert.equal(r.rows[0].before.status,'erro');
});
test('interpretador const reconhece catálogo e recusa execução arbitrária',()=>{
 const c=parseSmokeCases('[{"kind":"const","path":"src/math.js","key":"pi","expected":3.141592653589793}]')[0];
 const r=compareSmokeCases([c],['const pi = Math.pi;'],['const pi = Math.PI;']);
 assert.equal(r.ok,true);assert.equal(r.rows[0].improved,true);
 for(const source of ['const pi = fetch("https://example.com");','const pi = Math.PI; while(true){}','import "./game.js"; const pi = Math.PI;'])assert.equal(runSmokeCase(c,source).status,'não suportado');
});
test('limites, caminhos e propriedades próprias',()=>{
 assert.throws(()=>parseSmokeCases('[]'));
 assert.throws(()=>parseSmokeCases('[{"kind":"json","path":"../config.json","key":[],"expected":1}]'));
 assert.throws(()=>parseSmokeCases('[{"kind":"json","path":"config.json","key":[],"expected":{}}]'));
 const c=parseSmokeCases('[{"kind":"json","path":"config.json","key":["constructor"],"expected":1}]')[0];
 assert.equal(runSmokeCase(c,'{}').status,'erro');assert.equal(runSmokeCase(c,'{"constructor":1}').status,'passou');
 assert.equal(runSmokeCase(c,null).status,'erro');
});