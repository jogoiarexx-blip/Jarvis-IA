import test from 'node:test';import assert from 'node:assert/strict';import {dimensions,pixels,registerImageConverters} from '../src/image-processing.js';import {createRegistry} from '../src/files.js';
test('redimensionamento proporcional',()=>assert.deepEqual(dimensions(800,400,200),[200,100]));
test('limites de pixels',()=>assert.throws(()=>dimensions(10000,10000)));
test('cinza e histograma',()=>{const r=pixels([255,0,0,255],1,1,'gray');assert.deepEqual([...r.data],[76,76,76,255]);assert.equal(r.histogram[76],1);});
test('OCR binariza sem modificar original',()=>{const a=new Uint8ClampedArray([0,0,0,255,255,255,255,255]);const r=pixels(a,2,1,'ocr');assert.deepEqual(r.data,a);assert.notEqual(r.data,a);});
test('Sobel detecta borda',()=>{const a=new Uint8ClampedArray(36);for(let i=0;i<9;i++){a.fill(i%3===2?255:0,i*4,i*4+3);a[i*4+3]=255;}assert.equal(pixels(a,3,3,'edges').data[16],255);});
test('registro de imagens',()=>{const r=createRegistry();registerImageConverters(r);assert.deepEqual(r.capabilities('png').convert,['png','jpeg','webp']);});
