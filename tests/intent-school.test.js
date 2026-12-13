import test from 'node:test';import assert from 'node:assert/strict';
import {validateSchool,trainSchool} from '../src/intent-school.js';
import {validateDeep,activationGate} from '../src/intent-deep.js';
test('currículo separa treinamento e avaliação',()=>assert.deepEqual(validateSchool(),{base:192,additional:96,development:54,fresh:30}));
test('treinamento escolar reproduz ganhos e preserva gate',()=>{
 const {model,report}=trainSchool();assert.equal(validateDeep(model).weights.length,26000);
 assert.equal(report.training.candidate,288);assert.equal(report.sets.fresh.baseline.correct,22);assert.equal(report.sets.fresh.candidate.correct,26);
 assert.equal(report.sets.fresh.candidate.wrongAccepted,1);assert.equal(report.sets.technical.candidate.correct,46);assert.equal(report.sets.legacy.candidate.correct,32);
 assert.equal(report.gate.ok,activationGate(model).ok);assert.equal(report.eligible,false);
});
