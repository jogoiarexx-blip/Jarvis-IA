import test from 'node:test';import assert from 'node:assert/strict';
import {frameSize,sampleTimes,frameSignature,compareFrames} from '../src/video-processing.js';
const solid=(r,g,b)=>frameSignature(Uint8Array.from({length:4*4*4},(_,i)=>[r,g,b,255][i%4]),4,4);
test('amostragem limitada e sem alcançar o final do vídeo',()=>{assert.deepEqual(sampleTimes(12,3),[2,6,10]);assert.throws(()=>sampleTimes(601));assert.throws(()=>sampleTimes(10,25));});
test('redimensiona mantendo proporção',()=>{assert.deepEqual(frameSize(1920,1080,256),[256,144]);assert.throws(()=>frameSize(99999,99999));});
test('quadros iguais não sinalizam alteração',()=>{const a=solid(0,0,0),r=compareFrames(a,a);assert.equal(r.change,0);assert.equal(r.scene,false);assert.equal(r.motion,false);});
test('mudança de cena por contraste total',()=>{const r=compareFrames(solid(0,0,0),solid(255,255,255));assert.equal(r.scene,true);assert.equal(r.sceneScore,1);assert.equal(r.motion,false);});
test('mudança espacial sem mudança de histograma',()=>{const a=Uint8Array.from({length:64},(_,i)=>i%4===3?255:i<32?255:0),b=Uint8Array.from(a,(v,i)=>i%4===3?255:255-v);const r=compareFrames(frameSignature(a,4,4),frameSignature(b,4,4),{sceneThreshold:.8});assert.equal(r.distribution,0);assert.equal(r.motion,true);});
test('valida dimensões e limiares',()=>{assert.throws(()=>frameSignature(new Uint8Array(3),1,1));assert.throws(()=>compareFrames(solid(0,0,0),solid(0,0,0),{sceneThreshold:NaN}));});
