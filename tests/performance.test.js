import test from 'node:test';import assert from 'node:assert/strict';import {infer,explain,clearCache,cacheStats} from '../src/core.js';import {benchmark} from '../src/performance.js';
test('cache isolado e invalidação por conteúdo',()=>{clearCache();const f=['a'],r=[{premises:['a'],conclusion:'b'}];infer(f,r).get('b').push('x');assert.deepEqual(infer(f,r).get('b'),['a']);assert.equal(cacheStats().hits,1);f.pop();assert.equal(infer(f,r).has('b'),false);});
test('cache limitado',()=>{clearCache();for(let i=0;i<10;i++)infer([String(i)],[]);assert.equal(cacheStats().entries,4);});
test('cadeia longa e benchmark',()=>{const b=benchmark();assert.equal(b.conclusions,1001);assert.equal(b.hits,20);assert.ok(b.coldMs>=0);});
test('conjunções duplicadas e ciclos',()=>{const k=infer(['a'],[{premises:['a','a'],conclusion:'b'},{premises:['b'],conclusion:'a'}]);assert.equal(k.size,2);assert.match(explain(k,'b'),/b ← a/);});
