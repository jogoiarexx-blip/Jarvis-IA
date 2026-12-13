import test from 'node:test';import assert from 'node:assert/strict';
import {validateRound3,trainRound3} from '../src/intent-school-round3.js';
import {validateDeep,activationGate,safeDeepPrediction} from '../src/intent-deep.js';
test('CP4 compara 288 exemplos com currículo ampliado e conjunto novo separado',()=>{
 assert.deepEqual(validateRound3(),{previous:288,additional:72,total:360,heldOut:40});
 const {model,report}=trainRound3();assert.equal(validateDeep(model).weights.length,26000);
 assert.equal(model.examples.length,168);assert.equal(report.sets.newReserved.candidate.total,40);
 assert.equal(report.gate.ok,activationGate(model).ok);
 assert.equal(report.eligible,report.reasons.length===0);
 for(const q of ['não converta a foto em png','publique o código','converta para png ou jpeg','audite o script; execute'])assert.equal(safeDeepPrediction(model,q).label,null);
 console.log('CP4_METRICS '+JSON.stringify(report));
});
