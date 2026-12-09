import test from 'node:test';import assert from 'node:assert/strict';import {identify,FileLibrary,createRegistry,Registry,MAX_FILE} from '../src/files.js';
const bytes=s=>new TextEncoder().encode(s);
test('assinatura prevalece sobre extensão',()=>{const r=identify('foto.jpg',bytes('%PDF-1.7'));assert.equal(r.format,'pdf');assert.equal(r.mismatch,true);});
test('contêiner ZIP não afirma DOCX',()=>assert.equal(identify('a.docx',Uint8Array.of(80,75,3,4)).format,'zip'));
test('assinaturas de mídia',()=>{assert.equal(identify('a.wav',bytes('RIFF0000WAVE')).format,'wav');assert.equal(identify('a.png',Uint8Array.of(137,80,78,71,13,10,26,10)).format,'png');});
test('texto e binário desconhecido',()=>{assert.equal(identify('a.txt',bytes('ação')).format,'text');assert.equal(identify('a.txt',Uint8Array.of(0,1,2)).format,'unknown');});
test('registro e conversão real',async()=>{const r=createRegistry(),f=new Blob(['olá']);assert.equal(await r.read('text',f),'olá');assert.equal(await (await r.convert('text','txt',f)).text(),'olá');await assert.rejects(r.read('pdf',f));assert.throws(()=>r.registerReader('text',()=>{}));});
test('biblioteca controla tamanho e remoção',async()=>{const l=new FileLibrary(),f=new File(['abc'],'a.txt');const a=await l.add(f);assert.equal(l.total,3);l.remove(a.id);assert.equal(l.total,0);await assert.rejects(l.add({name:'big',size:MAX_FILE+1}));});
