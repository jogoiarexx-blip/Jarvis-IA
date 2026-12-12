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
 assert.throws(()=>parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":["texto"],"expected":1}]'));
});

test('programa puro chama funções locais, lê objetos e soma arrays',()=>{
 const c=parseSmokeCases('[{"kind":"function","path":"game.js","key":"total","args":[[{"hp":10},{"hp":20}]],"expected":60}]')[0];
 const src='function twice(n){return n*2;}\nexport function total(items){\n let sum=0;\n for(const item of items){\n sum=sum+twice(item.hp);\n }\n return sum;\n}';
 const r=runSmokeCase(c,src);assert.equal(r.status,'passou');assert.equal(r.actual,60);assert.ok(r.trace.some(t=>t.fn==='twice'&&t.line===1));assert.equal(r.trace.filter(t=>t.operation==='iteração').length,2);
});
test('coleções literais, escopo e rastreamento de erro',()=>{
 const c=parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":[],"expected":6}]')[0];
 assert.equal(runSmokeCase(c,'function f(){const a=[2,4];const o={hp:a[1]};return o.hp+a.length;}').status,'passou');
 const r=runSmokeCase(c,'function f(){\nconst a=[2];\nreturn a[2];\n}');assert.equal(r.status,'erro');assert.equal(r.last.line,3);
 assert.equal(runSmokeCase(c,'function f(){let x=1;if(true){let x=2;x=3;}return x+5;}').status,'passou');
});
test('repetições e chamadas são limitadas; host e protótipos continuam bloqueados',()=>{
 const c=parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":[],"expected":1}]')[0];
 for(const src of ['function f(){return f();}','function f(){return fetch(1);}','function f(){const a={hp:1};return a.constructor;}','function f(){const a=[1];a[0]=2;return 1;}','function f(){let x=0;for(const i of [1,2]){for(const j of [1,2,3,4,5,6,7,8]){for(const k of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32]){x=x+1;}}}return x;}'])assert.equal(runSmokeCase(c,src).status,'erro');
 assert.throws(()=>parseSmokeCases('[{"kind":"function","path":"game.js","key":"f","args":[{"__proto__":1}],"expected":1}]'));
});
