import test from 'node:test';
import assert from 'node:assert/strict';
import {architectureMap,formatArchitecture} from '../src/software-architecture.js';
import {prepareCorrections,coordinateImports,approveCorrections} from '../src/multifile-corrections.js';
const file=(path,text)=>({path,text});
const edit=(before,after,path='api.js')=>({kind:'replace',path,before,after});
const api=file('api.js','export const fps=60;');
const rename=edit('fps','frameRate');
test('CP22 localiza regressão, preserva aliases e confirma a cadeia de consumidores',()=>{
 const input=[api,file('index.js','export {fps} from "./api.js";'),file('ui.js','import {fps} from "./index.js";'),file('log.js','// teste\nimport {fps as local} from "./api.js";'),file('game.js','import {fps} from "./api.js";const cfg={fps};')];
 const p=prepareCorrections(input,[rename]);
 assert.equal(p.ready,false);
 assert.equal(p.introduced.missing.length,3);
 assert.equal(p.introduced.missing.find(m=>m.from==='log.js').line,2);
 assert.equal(p.checks.find(c=>c.path==='ui.js').role,'dependente indireto');
 assert.throws(()=>approveCorrections(p,input,true));
 const fixed=coordinateImports(p,input);
 assert.ok(fixed.ready);
 assert.equal(fixed.after.contracts.checked,4);
 assert.equal(fixed.files.find(f=>f.path==='index.js').after,'export {frameRate as fps} from "./api.js";');
 assert.match(fixed.files.find(f=>f.path==='log.js').after,/frameRate as local/);
 assert.match(fixed.files.find(f=>f.path==='game.js').after,/frameRate as fps.*cfg=\{fps\}/);
 assert.equal(approveCorrections(fixed,input,true).files.length,4);
 assert.equal(input[0].text,'export const fps=60;');
 assert.throws(()=>coordinateImports({...p,suggestions:[]},input));
 assert.throws(()=>coordinateImports(p,[...input,file('other.js','')]));
});
test('CP22 diferencia nome padrão, aliases, desestruturação e reexportação em estrela',()=>{
 const rows=[file('api.js','export default 5; export const {a:b,c:[d]} = obj; export function run(){};export class Game{}'),
 file('lib.js','export * from "./api.js";'),file('sub/app.mjs','import main,{b,d,run,Game} from "../lib.js"; import value from "../api.js";')];
 const report=architectureMap(rows);
 assert.equal(report.contracts.checked,5);
 assert.deepEqual(report.contracts.missing.map(x=>x.symbol),['default']);
 assert.match(formatArchitecture(report),/sub\/app.mjs:1/);
});
test('CP22 não adivinha renomeações múltiplas, estrela ambígua ou contratos CommonJS',()=>{
 const rows=[api,file('app.js','import {fps} from "./api.js";')];
 const p=prepareCorrections(rows,[edit('fps=60','rate=60, cap=30')]);
 assert.ok(!p.ready);assert.deepEqual(p.suggestions,[]);
 const graph=architectureMap([api,file('b.js',api.text),file('index.js','export * from "./api.js";export * from "./b.js";'),file('c.cjs','module.exports={}'),file('app.js','import {fps} from "./index.js";import {v} from "./c.cjs";import {foo} from "api.js";')]);
 assert.equal(graph.contracts.unverified.length,2);
 assert.equal(graph.external.length,1);
 assert.equal(graph.contracts.missing.length,0);
});
test('CP22 falha anterior não vira regressão ao deslocar a linha',()=>{
 const rows=[api,file('app.js','import {nope} from "./api.js";')];
 const p=prepareCorrections(rows,[edit('import','\nimport','app.js')]);
 assert.equal(p.ready,true);assert.equal(p.after.contracts.missing.length,1);
 assert.equal(p.introduced.missing.length,0);
});
test('CP22 atravessa ciclos de reexportação sem executar os arquivos',()=>{
 const r=architectureMap([file('x.js','export * from "./y.js";'),file('y.js','throw Error("não executar");export * from "./x.js";export const y=2;'),file('main.js','import {y,z} from "./x.js";')]);
 assert.equal(r.contracts.checked,1);assert.equal(r.contracts.missing[0].symbol,'z');
});
