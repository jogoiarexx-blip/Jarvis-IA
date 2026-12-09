import test from 'node:test';import assert from 'node:assert/strict';import {validateSkills,compile,executeSkill} from '../src/skills.js';
const a={name:'base',requires:[],steps:['prepare-report','verify-report']},b={name:'final',requires:['chave'],steps:['skill:base','download-report']},rows=[a,b];
test('combina habilidades',()=>assert.deepEqual(compile(validateSkills(rows),'final').steps,['prepare-report','verify-report','download-report']));
test('rejeita ciclo e ação arbitrária',()=>{assert.throws(()=>validateSkills([{...a,steps:['skill:base']}]));assert.throws(()=>validateSkills([{...a,steps:['eval']}]));});
test('rejeita pré-requisito operacional ausente',()=>assert.throws(()=>validateSkills([{...a,steps:['download-report']}])));
test('exige autorização e conhecimento',async()=>{await assert.rejects(executeSkill(rows,'final',{facts:[],rules:[]},{},false));assert.equal((await executeSkill(rows,'final',{facts:[],rules:[]},{},true)).ok,false);});
test('executa sequência autorizada',async()=>{const calls=[],handlers=Object.fromEntries(compile(rows,'final').steps.map(id=>[id,()=>{calls.push(id);return true;}]));assert.equal((await executeSkill(rows,'final',{facts:['chave'],rules:[]},handlers,true)).ok,true);assert.equal(calls.length,3);});
test('interrompe falha',async()=>{let called=false;const r=await executeSkill(rows,'final',{facts:['chave'],rules:[]},{'prepare-report':()=>false,'verify-report':()=>{called=true;return true;}},true);assert.equal(r.ok,false);assert.equal(called,false);});
