import test from 'node:test';import assert from 'node:assert/strict';
import {safePath,category,inspectEntries,summarize,duplicateGroups,readBounded,validateCreate,triageZIP,prepareZIPPatch,rebuildZIPPatch,prepareZIPBatch,rebuildZIPBatch,compareZIPSmoke} from '../src/archives.js';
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

const archiveBlob=rows=>new Blob([JSON.stringify(rows)],{type:'application/zip'});
const simulatedZIP=({corrupt=false}={})=>async()=>({
 BlobReader:class{constructor(blob){this.blob=blob;}},
 BlobWriter:class{},
 ZipReader:class{constructor(reader){this.blob=reader.blob;}async getEntries(){return JSON.parse(await this.blob.text()).map(row=>{if(row.directory)return entry(row.path,0,0,{directory:true});const bytes=Uint8Array.from(row.bytes);return entry(row.path,bytes.length,bytes.length,{encrypted:row.encrypted,async getData(w){const writer=w.writable.getWriter();await writer.write(bytes);await writer.close();}});});}async close(){}},
 ZipWriter:class{constructor(){this.rows=[];}async add(path,reader,options){if(options.directory){this.rows.push({path,directory:true});return;}const bytes=[...new Uint8Array(await reader.blob.arrayBuffer())];if(corrupt&&path==='assets/a.bin')bytes[0]^=1;this.rows.push({path,bytes});}async close(){return archiveBlob(this.rows);}}
});
const bytesOf=s=>[...new TextEncoder().encode(s)];
const patchRows=()=>[{path:'src/data.json',bytes:bytesOf('{"speed":4,}')},{path:'assets/a.bin',bytes:[0,255,17]},{path:'empty/',directory:true},{path:'other/data.json',bytes:bytesOf('{"other":true}')}];
test('patch ZIP preserva subpastas, diretório vazio e bytes não modificados',async()=>{
 const file=archiveBlob(patchRows()),load=simulatedZIP(),original=await file.text(),plan=await prepareZIPPatch(file,'src/data.json',{load});
 assert.equal(plan.path,'src/data.json');assert.equal(plan.bundle.edits.length,1);assert.equal(plan.archiveSha256.length,64);
 const result=await rebuildZIPPatch(file,plan,{approved:true,load});
 assert.equal(result.ok,true);assert.equal(result.report.filesVerified,3);assert.equal(result.report.dirsVerified,1);
 const rows=JSON.parse(await result.blob.text()),byPath=new Map(rows.map(x=>[x.path,x]));
 assert.deepEqual(byPath.get('assets/a.bin').bytes,[0,255,17]);assert.deepEqual(byPath.get('other/data.json').bytes,patchRows()[3].bytes);assert.equal(byPath.get('empty/').directory,true);assert.equal(new TextDecoder().decode(Uint8Array.from(byPath.get('src/data.json').bytes)),'{"speed":4}');assert.equal(await file.text(),original);
});
test('patch ZIP recusa ausência de aprovação, plano alterado, outra base e corrupção',async()=>{
 const file=archiveBlob(patchRows()),load=simulatedZIP(),plan=await prepareZIPPatch(file,'src/data.json',{load});
 await assert.rejects(()=>rebuildZIPPatch(file,plan,{load}),/Aprovação/);
 await assert.rejects(()=>rebuildZIPPatch(file,{...plan,diff:'outro'},{approved:true,load}),/alterado/);
 const rows=patchRows();rows[1].bytes[0]=1;
 await assert.rejects(()=>rebuildZIPPatch(archiveBlob(rows),plan,{approved:true,load}),/alterado/);
 await assert.rejects(()=>rebuildZIPPatch(file,plan,{approved:true,load:simulatedZIP({corrupt:true})}),/Integridade divergente/);
 await assert.rejects(()=>rebuildZIPPatch(file,plan,{approved:true,load,cancelled:()=>true}),/cancelada/);
});
test('patch ZIP recusa pacote bloqueado e arquivo sem correção candidata',async()=>{
 const rows=patchRows();rows[1].encrypted=true;const load=simulatedZIP();
 await assert.rejects(()=>prepareZIPPatch(archiveBlob(rows),'src/data.json',{load}),/entrada bloqueada/);
 const file=archiveBlob(patchRows()),plan=await prepareZIPPatch(file,'other/data.json',{load});
 await assert.rejects(()=>rebuildZIPPatch(file,plan,{approved:true,load}),/Nenhuma correção/);
});

test('lote ZIP valida duas correções e preserva dependências e dados',async()=>{
 const rows=patchRows();rows[3].bytes=bytesOf('{"other":true,}');rows.push({path:'src/main.js',bytes:bytesOf("import './data.json';")});
 const file=archiveBlob(rows),load=simulatedZIP(),plan=await prepareZIPBatch(file,['other/data.json','src/data.json'],{load});
 assert.equal(plan.patches.length,2);assert.deepEqual(plan.dependencySample.affectedEdges,[{from:'src/main.js',to:'src/data.json',line:1}]);
 const r=await rebuildZIPBatch(file,plan,{approved:true,load});assert.equal(r.ok,true);assert.equal(r.report.dependenciesPreserved,true);assert.equal(r.report.filesVerified,4);
 const output=JSON.parse(await r.blob.text());assert.deepEqual(output.find(x=>x.path==='assets/a.bin').bytes,[0,255,17]);assert.deepEqual(output.find(x=>x.path==='other/data.json').bytes,bytesOf('{"other":true}'));assert.deepEqual(output.find(x=>x.path==='src/data.json').bytes,bytesOf('{"speed":4}'));
 assert.deepEqual(JSON.parse(await file.text()),rows);
});
test('lote ZIP rejeita tudo se uma fonte não possui candidata',async()=>{
 const file=archiveBlob(patchRows()),load=simulatedZIP(),plan=await prepareZIPBatch(file,['src/data.json','other/data.json'],{load});
 const r=await rebuildZIPBatch(file,plan,{approved:true,load});assert.equal(r.ok,false);assert.equal(r.blob,undefined);
 await assert.rejects(()=>prepareZIPBatch(file,['src/data.json','src/data.json'],{load}),/duplicada/);
 await assert.rejects(()=>rebuildZIPBatch(file,plan,{load}),/Aprovação/);
 await assert.rejects(()=>rebuildZIPBatch(file,{...plan,archiveSha256:'x'},{approved:true,load}),/alterado/);
});

test('testes comparativos ZIP vinculados aos hashes exatos',async()=>{
 const file=archiveBlob(patchRows()),load=simulatedZIP(),plan=await prepareZIPBatch(file,['src/data.json'],{load}),built=await rebuildZIPBatch(file,plan,{approved:true,load});
 const {compareSmokeCases}=await import('../src/zip-smoke.js');
 const cases=[{kind:'json',path:'src/data.json',key:['speed'],expected:4}];
 const r=await compareZIPSmoke(file,built.blob,built.report,cases,{load,runner:compareSmokeCases});assert.equal(r.ok,true);assert.equal(r.rows[0].before.status,'erro');assert.equal(r.rows[0].after.status,'passou');
 await assert.rejects(()=>compareZIPSmoke(file,built.blob,{...built.report,candidateArchiveSha256:'wrong'},cases,{load,runner:compareSmokeCases}),/Hash/);
});
