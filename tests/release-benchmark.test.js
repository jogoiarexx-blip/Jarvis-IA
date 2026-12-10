import test from 'node:test';import assert from 'node:assert/strict';
import {releaseBenchmark} from '../src/release-benchmark.js';
test('V3: benchmark reproduzível e limites de regressão',()=>{const r=releaseBenchmark();assert.equal(r.neural.parameters,16680);assert.ok(r.neural.technical.correct>=45);assert.ok(r.neural.legacy.correct>=30);assert.equal(r.cache.identical,true);assert.equal(r.games.length,3);assert.ok(r.games.every(x=>x.steps>0&&x.maxObjects<=96));assert.ok(r.guard.every(x=>x.attachmentRejected&&!x.chatDraft));console.log('CP50 benchmark',JSON.stringify(r));});
