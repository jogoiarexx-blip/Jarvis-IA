import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateRawSync} from 'node:zlib';
import {zipGeneratedFiles} from '../src/java-game-generator.js';
import {openGameZip,rebuildGameZip} from '../src/game-zip.js';
import {gameStructure,connections,dependencyChanges} from '../src/game-structure.js';
import {planFixes,validateFixes} from '../src/game-fixes.js';
import {auditGameFiles} from '../src/game-optimization.js';

const src={
 'Game/index.html':'<script src="./src/main.js?v=1"></script><link href="hud.css" rel="stylesheet"><img src="icone.png">',
 'Game/src/main.js':'import "./world.js"; import "three";',
 'Game/src/world.js':'import "./main.js"; export const angle=Math.pi;',
 'Game/package.json':'{"dependencies":{"three":"1"}}','Game/hud.css':'body{}','Game/arte/área.png':new Uint8Array([0,255,73,0,41]),
 'Game/build/old.txt':'preservar','Game/empty/':''
};
const sample=()=>openGameZip(zipGeneratedFiles(src));
const find=(project,path)=>project.files.find(f=>f.webkitRelativePath===path);
test('CP09 · entradas, rotas, ciclo, pacotes e impacto transitivo',async()=>{
 const project=await sample(),report=await auditGameFiles(project.files);
 const graph=await gameStructure(project.files,report.audit);
 assert.equal(graph.entries.length,7);
 assert.deepEqual(graph.external,['three']);
 assert.deepEqual(graph.declared,['three']);
 assert.equal(graph.cycles.length,1);
 assert.equal(graph.missing.length,1);
 assert.equal(graph.missing[0].ref,'icone.png');
 assert.deepEqual(connections(graph,'Game/src/world.js').affected,['Game/src/main.js','Game/index.html']);
});
test('CP09 · reabrir cópia com diretórios, binários e arquivos ignorados intactos',async()=>{
 const project=await sample();
 let sources;
 await auditGameFiles(project.files,{onSources:x=>sources=x});
 const {edits}=planFixes(sources),validated=validateFixes(sources,edits);
 await assert.rejects(()=>rebuildGameZip(project,sources,edits,validated,false),/Aprove/);
 await assert.rejects(()=>rebuildGameZip(project,sources,edits,{},true),/Valide/);
 const result=await openGameZip(await rebuildGameZip(project,sources,edits,validated,true));
 assert.deepEqual(result.dirs,['Game/empty/']);
 assert.equal(result.files.length,project.files.length);
 for(const file of project.files){
  const path=file.webkitRelativePath,copy=find(result,path);
  if(path.endsWith('world.js'))assert.match(await copy.text(),/Math.PI/);
  else assert.deepEqual(await copy.arrayBuffer(),await file.arrayBuffer());
 }
 assert.match(await find(project,'Game/src/world.js').text(),/Math.pi/);
});
test('CP09 · rejeitar caminhos ambíguos, cancelamento e CRC incorreto',async()=>{
 for(const input of [{'../dir.txt':'1'},{'a.js':'1','A.js':'2'},{'a':'1','A/teste.js':'3'},{'aux.json':'x'},{'dir/':'bad'}]){
  await assert.rejects(()=>openGameZip(zipGeneratedFiles(input)));
 }
 const controller=new AbortController();controller.abort();
 await assert.rejects(()=>openGameZip(zipGeneratedFiles(src),{signal:controller.signal}),/cancelada/);
 const data=new Uint8Array(await zipGeneratedFiles({'a.js':'123'}).arrayBuffer());
 data[34]^=2;
 await assert.rejects(()=>openGameZip(new Blob([data])),/integridade/);
});
test('CP09 · entrada Deflate real e tamanho declarado incorreto',async()=>{
 const text='cena com acentos e espaços '.repeat(50),name='src/a.js';
 const bytes=Buffer.from(await zipGeneratedFiles({[name]:text}).arrayBuffer());
 const compressed=deflateRawSync(Buffer.from(text)),at=30+name.length,central=at+compressed.length;
 const result=Buffer.concat([bytes.subarray(0,at),compressed,bytes.subarray(at+Buffer.byteLength(text))]);
 result.writeUInt16LE(8,8);result.writeUInt16LE(8,central+10);
 result.writeUInt32LE(compressed.length,18);result.writeUInt32LE(compressed.length,central+20);
 result.writeUInt32LE(central,result.length-6);
 const project=await openGameZip(new Blob([result]));
 assert.equal(await project.files[0].text(),text);
 result.writeUInt32LE(10,22);result.writeUInt32LE(10,central+24);
 await assert.rejects(()=>openGameZip(new Blob([result])));
});
test('CP09 · não entrega cópia se a revisão for revogada durante o processamento',async()=>{
 const project=await sample();let sources;
 await auditGameFiles(project.files,{onSources:x=>sources=x});
 const {edits}=planFixes(sources),review=validateFixes(sources,edits);
 let i=0;
 await assert.rejects(()=>rebuildGameZip(project,sources,edits,review,true,()=>{if(++i===4)throw Error('cancelado');}),/cancelado/);
});
test('CP09 · revisão compara referências originais e propostas sem buscar pacotes',async()=>{
 const {files}=await sample();const path='Game/src/main.js';
 const sources=[{path,text:src[path]}];
 const changes=dependencyChanges(files,sources,{[path]:'import "./world.js"; import "./cena.js"; import "engine";'});
 assert.deepEqual(changes.map(x=>x.status),['ausente na seleção','externa ou de pacote','retirada do original']);
 assert.equal(changes[0].ref,'./cena.js');
});
