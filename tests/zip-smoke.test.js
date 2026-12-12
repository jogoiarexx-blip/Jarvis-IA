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
test('função pura compara cálculo, variáveis e condições',()=>{
 const cases=parseSmokeCases('[{"kind":"function","path":"damage.js","key":"damage","args":[100,20],"expected":80}]');
 const r=compareSmokeCases(cases,['function damage(hp,hit){return hp+hit;}'],['function damage(hp,hit){const left=hp-hit;if(left<0){return 0;}return left;}']);
 assert.equal(r.ok,true);assert.equal(r.rows[0].improved,true);assert.equal(r.rows[0].after.actual,80);
});
test('função pura respeita precedência, escopo e curto-circuito',()=>{
 const c=parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":[4,true],"expected":14}]')[0];
 assert.equal(runSmokeCase(c,'function f(x,ok){const n=2+x*3;if(ok || 1/0 > 0){return n;}else{return 0;}}').status,'passou');
 assert.equal(runSmokeCase(c,'function f(x,ok){if(ok){const n=14;}return n;}').status,'erro');
 assert.equal(runSmokeCase(c,'function f(x,ok){const x=14;return x;}').status,'erro');
});
test('função pura recusa chamadas, laços, propriedades, tipos e fontes excedentes',()=>{
 const c=parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":[],"expected":1}]')[0];
 for(const source of ['function f(){return fetch(1);}','function f(){while(true){}return 1;}','function f(){return globalThis.x;}','function f(){return 1;} alert(1);','function f(){return true+1;}','function f(){return 1/0;}','function f(){return 1;}'+ ' '.repeat(12000)])assert.equal(runSmokeCase(c,source).status,'erro');
 assert.throws(()=>parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":[{}],"expected":1}]'));
});
