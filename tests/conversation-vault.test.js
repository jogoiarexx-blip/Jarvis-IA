import test from 'node:test';import assert from 'node:assert/strict';
import {mergeSnapshots,validateVault,searchVault,exportVault,importVault,archiveSnapshots,clearVault} from '../src/conversation-vault.js';
const c=(id,topic='LOD')=>({id,title:topic,topic,at:'2026-12-13T00:00:00Z',turns:[{input:'O que é '+topic+'?',answer:'Resposta histórica',topic}]});
test('migração preserva originais, não sobrescreve e aceita mais de 12 conversas',()=>{
 const old=[c('a')],incoming=[c('a','GPU'),...Array.from({length:15},(_,i)=>c('b'+i))];
 const next=mergeSnapshots(old,incoming);assert.equal(next.length,16);assert.equal(next.find(x=>x.id==='a').topic,'LOD');assert.equal(old.length,1);
 assert.equal(mergeSnapshots(old,[c('a','GPU')],{replace:true})[0].topic,'GPU');
 assert.throws(()=>mergeSnapshots(Array.from({length:100},(_,i)=>c('c'+i)),[c('overflow')]));
 assert.throws(()=>validateVault([c('a'),c('a')]));
});
test('busca por alias preserva origem e não inventa resultado',()=>{
 const rows=[c('a'),c('b','GPU')];const hit=searchVault(rows,'nível de detalhe');
 assert.equal(hit[0].id,'a');assert.equal(hit[0].method,'alias');assert.equal(searchVault(rows,'inexistente').length,0);
 assert.equal(searchVault(rows,'LOD')[0].method,'literal');
});
test('exportação e importação validadas; autorização obrigatória',async()=>{
 const rows=[c('a')];assert.deepEqual(importVault(exportVault(rows)),rows);
 assert.throws(()=>importVault('{"version":1}'));
 await assert.rejects(archiveSnapshots(undefined,rows),/Autorização/);await assert.rejects(clearVault(undefined),/Autorização/);
});
