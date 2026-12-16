import test from 'node:test';
import assert from 'node:assert/strict';
import {validateMusicFiles,compressMusicBatch,musicName} from '../src/music-compressor.js';
const file=(name,size=100)=>({name,size});
test('valida formato, tamanho e qualidade',()=>{assert.doesNotThrow(()=>validateMusicFiles([file('rock.mp3')],96));assert.throws(()=>validateMusicFiles([file('rock.exe')],96));assert.throws(()=>validateMusicFiles([file('rock.mp3',33*1024*1024)],96));assert.throws(()=>validateMusicFiles([file('rock.mp3')],42));assert.throws(()=>validateMusicFiles(Array(17).fill(file('x.mp3')),96));});
test('processa em sequência, preserva falhas e encerra o motor',async()=>{let closed=false,calls=[];const makeEncoder=async()=>({async convert(f,b){calls.push([f.name,b]);if(f.name==='erro.mp3')throw Error('inválido');return new Blob(['abc']);},close(){closed=true;}});const r=await compressMusicBatch([file('rock.mp3'),file('erro.mp3'),file('rock.mp3')],96,{makeEncoder});assert.equal(r.rows.length,3);assert.equal(r.rows[1].error,'inválido');assert.notEqual(r.rows[0].outputName,r.rows[2].outputName);assert.deepEqual(calls.map(x=>x[1]),[96,96,96]);assert.ok(closed);});
test('cancelamento para entre músicas',async()=>{const c=new AbortController();const makeEncoder=async()=>({async convert(){c.abort();return new Blob(['abc']);},close(){}});const r=await compressMusicBatch([file('a.mp3'),file('b.mp3')],64,{makeEncoder,signal:c.signal});assert.equal(r.rows.length,1);assert.ok(r.cancelled);});
test('nome seguro',()=>assert.equal(musicName('../a.mp3',1),'.._a-radio-hits-1.m4a'));
