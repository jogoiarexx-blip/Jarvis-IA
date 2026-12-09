import test from 'node:test';import assert from 'node:assert/strict';import {compileProgram,runProgram} from '../src/program.js';
test('variáveis e repetição',()=>assert.deepEqual(runProgram('let x = 0\nrepeat 5\nlet x = x + 2\nend\nprint x').output,[10]));
test('condicional',()=>assert.deepEqual(runProgram('if 2 > 1\nprint 7\nend\nif 0\nprint 9\nend').output,[7]));
test('rejeita código host',()=>{for(const s of ['fetch("x")','print window.location','let x = eval(1)'])assert.throws(()=>compileProgram(s));});
test('limites e erros',()=>{for(const s of ['repeat 1000\nrepeat 1000\nend\nend','print 1 / 0','print x','if 1'])assert.throws(()=>runProgram(s));});
