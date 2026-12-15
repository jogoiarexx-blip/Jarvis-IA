import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MAX_POINTS,nextCount} from '../src/particles.js';

test('Núcleo · um milhão de pontos e ajuste gradual nos quadros lentos',()=>{
 assert.equal(MAX_POINTS,1_000_000);
 assert.equal(nextCount(MAX_POINTS,12),MAX_POINTS);
 assert.equal(nextCount(MAX_POINTS,65),500000);
 assert.equal(nextCount(MAX_POINTS,110),250000);
 assert.equal(nextCount(31250,150),31250);
 assert.equal(nextCount(250000,33),500000);
 assert.equal(nextCount(250000,42),250000);
});
test('Núcleo · módulo pequeno e independente de imagens ou áudio',()=>{
 const src=readFileSync(new URL('../src/particles.js',import.meta.url));
 assert.ok(src.length<16000);
 assert.doesNotMatch(src.toString(),/getUserMedia|AudioContext|\bfetch\(|\bimport\s|new Image\(/);
});
