import {trainContext,evaluateContext,predictContext,CONTEXT_PARAMETERS} from './context-neural.js';
import {CONTEXT_TRAIN,CONTEXT_HOLDOUT} from './context-training.js';
import {DIALOGUE_TRAIN,DIALOGUE_TEST} from './context-school-data.js';
const key=x=>JSON.stringify([x.topic,x.message].map(s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim()));
export function trainDialogueSchool(){
 const train=[...CONTEXT_TRAIN,...DIALOGUE_TRAIN],test=[...CONTEXT_HOLDOUT,...DIALOGUE_TEST],keys=new Set(train.map(key));
 if(test.some(x=>keys.has(key(x))))throw Error('Treino e avaliação sobrepostos');
 const baseline=trainContext(),candidate=trainContext({additional:DIALOGUE_TRAIN}),sets={};
 for(const [name,rows] of [['original',CONTEXT_HOLDOUT],['informal',DIALOGUE_TEST]]){
  const a=evaluateContext(baseline,rows),b=evaluateContext(candidate,rows);
  sets[name]={baseline:a.correct,candidate:b.correct,total:rows.length,newFalseContinuation:b.details.filter((x,i)=>x.expected!=='continuação'&&x.label==='continuação'&&a.details[i].label!=='continuação').length,lostCorrect:a.details.filter((x,i)=>x.label===x.expected&&b.details[i].label!==x.expected).length};
 }
 const eligible=Object.values(sets).every(s=>s.newFalseContinuation===0&&s.lostCorrect===0)&&sets.informal.candidate>sets.informal.baseline;
 return {model:eligible?candidate:baseline,eligible,sets,parameters:CONTEXT_PARAMETERS,examples:{baseline:baseline.examples,candidate:candidate.examples},warning:'Corpus autoral. Classificação contextual não resolve referências por si só nem autoriza ações.'};
}
let cached;
export function dialoguePrediction(topic,message){cached??=trainDialogueSchool();return predictContext(cached.model,topic,message);}
