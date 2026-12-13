// School checkpoint: deterministic training, separate validation and explicit gate.
import {SCHOOL_TRAIN,SCHOOL_CAUTION,SCHOOL_TEST,SCHOOL_FINAL} from './intent-school-data.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {words} from './intent-v2.js';
import {trainDeep,evaluateDeep,activationGate,CHALLENGE,PARAMETERS} from './intent-deep.js';
export const SCHOOL_EXAMPLES=Object.freeze([...SCHOOL_TRAIN,...SCHOOL_CAUTION]);
export function validateSchool(){
 const rows=[...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE,...SCHOOL_EXAMPLES,...SCHOOL_TEST,...SCHOOL_FINAL],keys=rows.map(x=>words(x.text).join(' '));
 if(new Set(keys).size!==keys.length)throw Error('Sobreposição entre corpora');
 return {base:TRAIN.length,additional:SCHOOL_EXAMPLES.length,development:SCHOOL_TEST.length,fresh:SCHOOL_FINAL.length};
}
const compact=({details,...m})=>m;
export function trainSchool(){
 validateSchool();
 const baseline=trainDeep(),candidate=trainDeep(SCHOOL_EXAMPLES),sets={};
 for(const [name,rows] of [['schoolDevelopment',SCHOOL_TEST],['fresh',SCHOOL_FINAL],['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE]])sets[name]={baseline:compact(evaluateDeep(baseline.state,rows)),candidate:compact(evaluateDeep(candidate.state,rows))};
 const gate=activationGate(candidate.state);
 const eligible=gate.ok&&sets.fresh.candidate.correct>sets.fresh.baseline.correct&&Object.values(sets).every(s=>s.candidate.correct>=s.baseline.correct&&s.candidate.wrongAccepted<=s.baseline.wrongAccepted);
 return {model:candidate.state,report:{parameters:PARAMETERS,epochs:100,seed:37,training:{baseline:baseline.trainCount,candidate:candidate.trainCount,additional:SCHOOL_EXAMPLES.length,lossBaseline:baseline.loss,lossCandidate:candidate.loss},sets,gate,eligible,note:'Corpus autoral, não avaliação externa. Modelo de classificação de intenções, não gerador de linguagem. Não altera modelo ativo.'}};
}
