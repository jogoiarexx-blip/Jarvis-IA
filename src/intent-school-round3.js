// CP4: compare the previous school against a larger supervised curriculum.
import {ROUND3_TRAIN,ROUND3_TEST} from './intent-school-round3-data.js';
import {SCHOOL_EXAMPLES} from './intent-school.js';
import {SCHOOL_TEST,SCHOOL_FINAL} from './intent-school-data.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {words} from './intent-v2.js';
import {trainDeep,evaluateDeep,activationGate,CHALLENGE,PARAMETERS} from './intent-deep.js';
const compact=({details,...r})=>r;
export function validateRound3(){
 const all=[...TRAIN,...SCHOOL_EXAMPLES,...ROUND3_TRAIN,...SCHOOL_TEST,...SCHOOL_FINAL,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE,...ROUND3_TEST];
 const keys=all.map(r=>words(r.text).join(' '));
 if(new Set(keys).size!==keys.length)throw Error('Corpus sobreposto');
 return {previous:TRAIN.length+SCHOOL_EXAMPLES.length,additional:ROUND3_TRAIN.length,total:TRAIN.length+SCHOOL_EXAMPLES.length+ROUND3_TRAIN.length,heldOut:ROUND3_TEST.length};
}
export function trainRound3(){
 const counts=validateRound3(),baseline=trainDeep(SCHOOL_EXAMPLES),candidate=trainDeep([...SCHOOL_EXAMPLES,...ROUND3_TRAIN]),sets={};
 for(const [name,rows] of [['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['previousDevelopment',SCHOOL_TEST],['previousReserved',SCHOOL_FINAL],['newReserved',ROUND3_TEST]]){
  sets[name]={baseline:compact(evaluateDeep(baseline.state,rows)),candidate:compact(evaluateDeep(candidate.state,rows))};
 }
 const gate=activationGate(candidate.state);
 const reasons=[];
 if(!gate.ok)reasons.push('Gate CP56 não aprovado');
 for(const [name,m] of Object.entries(sets))if(m.candidate.correct<m.baseline.correct||m.candidate.wrongAccepted>m.baseline.wrongAccepted)reasons.push('Regressão em '+name);
 if(sets.newReserved.candidate.correct<=sets.newReserved.baseline.correct&&sets.newReserved.candidate.wrongAccepted>=sets.newReserved.baseline.wrongAccepted)reasons.push('Sem ganho no conjunto reservado novo');
 return {model:candidate.state,report:{version:3,parameters:PARAMETERS,epochs:100,seed:37,counts,loss:{baseline:baseline.loss,candidate:candidate.loss},sets,gate,eligible:reasons.length===0,reasons,note:'Corpus autoral; não avaliação independente. Experimento não ativa nem substitui pesos.'}};
}
