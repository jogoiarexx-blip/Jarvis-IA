import test from 'node:test';
import assert from 'node:assert/strict';
import {runs,glyph,classify,recognizeMask} from '../src/ocr.js';
const A=['01110','10001','10001','11111','10001','10001','10001'];
const L=['10000','10000','10000','10000','10000','10000','11111'];
const mask=rows=>Uint8Array.from(rows.join(''),Number);
const templates=[{...glyph(mask(A),5,0,0,5,7),label:'A'},{...glyph(mask(L),5,0,0,5,7),label:'L'}];
test('segmenta intervalos e tolera pequenas lacunas',()=>{assert.deepEqual(runs([0,1,0,1,0,0,1],1),[[1,4],[6,7]]);});
test('reconhece caracteres e separa palavras e linhas',()=>{
 const rows=A.map((r,i)=>r+'0'+L[i]+'0000'+A[i]);
 const image=mask([...rows,'0'.repeat(20),'0'.repeat(20),...rows]);
 assert.deepEqual(recognizeMask(image,20,16,templates),{text:'AL A\nAL A',characters:6,unknown:0});
});
test('recusa classificação ambígua',()=>{const g=templates[0];assert.equal(classify(g,[g,{...g,label:'B'}]).char,'?');});
test('trata página branca e limites',()=>{assert.equal(recognizeMask(new Uint8Array(25),5,5,templates).text,'');assert.throws(()=>recognizeMask(new Uint8Array(1),5,5,templates));});
test('não inventa caracteres em formas distantes',()=>{const g={shape:new Float32Array(384).fill(1),aspect:1};assert.equal(classify(g,templates,{maxDistance:.01}).char,'?');});
