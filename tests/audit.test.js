import test from 'node:test';import assert from 'node:assert/strict';import {audit,correction,critique} from '../src/audit.js';
test('ausência não é falsidade',()=>assert.equal(audit({facts:[],rules:[]},'a').status,'unknown'));
test('negação explícita',()=>assert.equal(audit({facts:['não a'],rules:[]},'a').status,'opposed'));
test('contradição inferida bloqueia conclusão dependente',()=>{const d={facts:['a','não a'],rules:[{premises:['a'],conclusion:'b'}]};assert.equal(audit(d,'b').status,'conflict');assert.match(critique(d,'b'),/suspensa/);});
test('contradição independente não bloqueia fato',()=>assert.equal(audit({facts:['a','não a','b'],rules:[]},'b').status,'supported'));
test('correção preserva original e recalcula',()=>{const d={facts:['a','não a'],rules:[]},c=correction(d,'não a','b');assert.equal(audit(c,'a').status,'supported');assert.equal(d.facts.length,2);assert.throws(()=>correction(d,'x','b'));});
