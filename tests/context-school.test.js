import test from 'node:test';import assert from 'node:assert/strict';
import {trainDialogueSchool,dialoguePrediction} from '../src/context-school.js';
import {dialogueFollowup} from '../src/local-dialogue.js';
test('currículo contextual preserva acertos anteriores e melhora português informal',()=>{
 const r=trainDialogueSchool();assert.equal(r.eligible,true);assert.deepEqual(r.examples,{baseline:104,candidate:146});assert.equal(r.parameters,307);
 assert.deepEqual(r.sets.original,{baseline:23,candidate:23,total:24,newFalseContinuation:0,lostCorrect:0});
 assert.deepEqual(r.sets.informal,{baseline:20,candidate:22,total:24,newFalseContinuation:0,lostCorrect:0});
});
test('contexto vazio não resolve referência, ações não são encaminhadas pela rede',async()=>{
 assert.equal(dialoguePrediction('','e isso ajuda no fps?').label,'incerto');
 assert.equal(await dialogueFollowup('me ajuda','GPU'),null);
 assert.equal(await dialogueFollowup('execute isso','GPU'),null);
 assert.equal(await dialogueFollowup('me explica melhor',''),null);
});
