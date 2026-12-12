import test from 'node:test';import assert from 'node:assert/strict';
import {safePath,category,inspectEntries,summarize,duplicateGroups,readBounded,validateCreate,triageZIP} from '../src/archives.js';
const entry=(filename,u=10,c=5,extra={})=>({filename,uncompressedSize:u,compressedSize:c,...extra});
test('recusa caminhos inseguros e duplicados',()=>{for(const p of ['../a','/a','a/../../b','a\\b','C:x','a//b'])assert.throws(()=>safePath(p));assert.throws(()=>inspectEntries([entry('a'),entry('a')]));assert.throws(()=>inspectEntries([entry('a'),entry('a/b')]));});
test('inventário e categorias de assets',()=>{const i=inspectEntries([entry('assets/a.png',100,60),entry('assets/b.glb',200,120),entry('src/main.js',20,10),entry('assets/c.png',100,50)]);assert.equal(i.total,420);assert.equal(i.categories['texturas/imagens'].bytes,200);assert.equal(i.largest[0].path,'assets/b.glb');assert.equal(i.candidates.length,1);assert.ok(summarize(i).suggestions.length);});
test('bloqueia entradas grandes, criptografadas e compressão extrema',()=>{const i=inspectEntries([entry('a',20*1024*1024,1000),entry('b',10,5,{encrypted:true}),entry('c',2*1024*1024,1)]);assert.equal(i.blocked,3);assert.throws(()=>inspectEntries([entry('link',1,1,{externalFileAttributes:0xa0000000})]));});
test('duplicatas só por hash e tamanho',()=>{const a=duplicateGroups([{path:'a',bytes:20,hash:'x'},{path:'b',bytes:20,hash:'x'},{path:'c',bytes:20,hash:'y'}]);assert.equal(a.length,1);assert.equal(a[0].redundantBytes,20);assert.deepEqual(a[0].paths,['a','b']);});
test('extração limitada por tamanho real',async()=>{const e=(size,bytes)=>({...entry('a',size,1),async getData(w){const writer=w.writable.getWriter();await writer.write(Uint8Array.from(bytes));await writer.close();}});assert.deepEqual([...await readBounded(e(3,[1,2,3]),3)],[1,2,3]);await assert.rejects(()=>readBounded(e(2,[1,2,3]),2));await assert.rejects(()=>readBounded(e(3,[1,2]),3));});
test('criação valida limites e caminhos',()=>{assert.equal(validateCreate([{path:'src/a.js',blob:{size:2}}]).length,1);assert.throws(()=>validateCreate([{path:'../a',blob:{size:2}}]));assert.throws(()=>validateCreate([{path:'a',blob:{size:20000000}}]));});

const sourceEntry=(name,text,extra={})=>{const bytes=new TextEncoder().encode(text);return entry(name,bytes.length,bytes.length,{async getData(w){const writer=w.writable.getWriter();await writer.write(bytes);await writer.close();},...extra});};
const zipFixture=entries=>async()=>({BlobReader:class{},ZipReader:class{async getEntries(){return entries;}async close(){}}});
test('triagem ZIP preserva diretórios, resolve imports e separa fontes omitidas',async()=>{
 const entries=[sourceEntry('game/src/main.js',"import './render.js';"),sourceEntry('game/src/render.js','function animate(){\n textureLoader.load(url);\n}'),sourceEntry('game/node_modules/dep.js','const a=1;'),entry('game/assets/a.png',100,80),entry('game/large.js',200001,100000)];
 const r=await triageZIP({size:100},{symptom:'desempenho',problem:'Erro em game/src/main.js:1'},{load:zipFixture(entries)});
 assert.equal(r.inventory.files,5);assert.equal(r.eligible,4);assert.equal(r.analyzed,2);assert.equal(r.triage.candidates[0].path,'game/src/main.js');assert.deepEqual(r.triage.edges,[{from:'game/src/main.js',to:'game/src/render.js',line:1}]);assert.ok(r.architecture.some(d=>d.directory==='game/assets'));assert.equal(r.skipped.length,2);
});
test('triagem ZIP limita tentativas, prioriza caminho citado e permite cancelamento',async()=>{
 const entries=Array.from({length:70},(_,i)=>sourceEntry('src/a'+i+'.js','const x=1;'));
 const r=await triageZIP({size:100},{symptom:'rede',problem:'Erro src/a69.js'},{load:zipFixture(entries)});
 assert.equal(r.attempted,64);assert.equal(r.analyzed,64);assert.equal(r.skipped.length,6);assert.equal(r.triage.candidates[0].path,'src/a69.js');
 await assert.rejects(()=>triageZIP({size:100},{symptom:'rede',problem:'erro'},{load:zipFixture(entries),cancelled:()=>true}),/cancelada/);
});
