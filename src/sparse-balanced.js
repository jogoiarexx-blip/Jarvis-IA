// Development experiment: controlled training augmentation and class weighting.
// No production routing changes, no personal history, no tuning on evaluation corpora.
import {trainSparse} from './sparse-intent.js';
import {trainIntent,predictIntent,words} from './intent-v2.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {CHALLENGE} from './intent-deep.js';
import {CALIBRATION,EVALUATION} from './confidence-data.js';
import {ENSEMBLE_EVALUATION} from './ensemble-data.js';
import {BALANCED_TRAIN,BALANCED_EVALUATION} from './sparse-balanced-data.js';
import {chooseThresholds,measurePredictions,thresholdPrediction} from './confidence-calibration.js';
const zero={score:0,margin:0,coverage:0};
const key=s=>words(s).join(' ');
const clock=()=>globalThis.performance?.now?.()??Date.now();
const sets=[['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['previousAuthored',EVALUATION],['committeeAuthored',ENSEMBLE_EVALUATION],['freshAuthored',BALANCED_EVALUATION]];
export function checkBalancedSeparation(){
 const seen=new Set([...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE,...CALIBRATION,...EVALUATION,...ENSEMBLE_EVALUATION].map(x=>key(x.text)));
 for(const row of [...BALANCED_TRAIN,...BALANCED_EVALUATION]){const k=key(row.text);if(!k||seen.has(k))throw Error('Sobreposição: '+row.text);seen.add(k);}
}
const predict=(rows,fn)=>rows.map(r=>({...r,prediction:fn(r.text)}));
function prepare(name,options){
 const start=clock(),model=trainSparse(options),trainMs=clock()-start,cal=predict(CALIBRATION,model.predict),thresholds=chooseThresholds(cal);
 return {name,options,model,trainMs,thresholds,metrics:measurePredictions(cal,thresholds)};
}
export function selectBalanced(reference,variants){
 const eligible=variants.filter(x=>x.metrics.correct>=reference.metrics.correct&&x.metrics.knownCorrect>=reference.metrics.knownCorrect-1&&x.metrics.wrongAccepted<=reference.metrics.wrongAccepted);
 return [reference,...eligible].sort((a,b)=>a.metrics.wrongAccepted-b.metrics.wrongAccepted||b.metrics.correct-a.metrics.correct||b.metrics.knownCorrect-a.metrics.knownCorrect)[0];
}
function transitions(rows,base,next,t0,t1){
 let improved=0,regressed=0,newWrongAccepted=0;const changes=[];
 for(let i=0;i<rows.length;i++){const a=thresholdPrediction(base[i].prediction,t0),b=thresholdPrediction(next[i].prediction,t1),expected=rows[i].label;
 if(a!==expected&&b===expected)improved++;
 if(a===expected&&b!==expected)regressed++;
 if(b!=='unknown'&&b!==expected&&(a==='unknown'||a===expected))newWrongAccepted++;
 if(a!==b)changes.push({text:rows[i].text,expected,before:a,after:b});}
 return {improved,regressed,newWrongAccepted,changes};
}
export function runBalancedExperiment(){
 checkBalancedSeparation();
 const reference=prepare('sparse-original',{}),variants=[.75,1,1.25,1.5].map(unknownWeight=>prepare('augmented-'+unknownWeight,{examples:BALANCED_TRAIN,unknownWeight}));
 const chosen=selectBalanced(reference,variants),baseline=trainIntent([],{epochs:100,seed:37}).state,reports={};let elapsed=0,n=0;
 for(const [id,rows] of sets){
 const p=predict(rows,reference.model.predict),start=clock(),q=predict(rows,chosen.model.predict);elapsed+=clock()-start;n+=rows.length;
 const old=measurePredictions(p,reference.thresholds),candidate=measurePredictions(q,chosen.thresholds),cp44=measurePredictions(predict(rows,x=>predictIntent(baseline,x)),zero);
 reports[id]={cp44,reference:old,candidate,transitions:transitions(rows,p,q,reference.thresholds,chosen.thresholds)};
 }
 const a=reports.technical.candidate,b=reports.legacy.candidate,c=reports.challenge.candidate,checks={technical:a.correct>=45,legacy:b.correct>=30,technicalErrors:a.wrongAccepted<=3,challenge:c.correct>=11,challengeErrors:c.wrongAccepted<=3};
 const gate=Object.values(checks).every(Boolean),reasons=[];
 if(!gate)reasons.push('Gate histórico reprovado.');
 if(chosen===reference)reasons.push('Nenhuma variante superou a referência na calibração.');
 for(const [id,r] of Object.entries(reports)){for(const k of ['cp44','reference'])if(r.candidate.correct<r[k].correct||r.candidate.wrongAccepted>r[k].wrongAccepted)reasons.push('Regressão agregada contra '+k+' em '+id);}
 const f=reports.freshAuthored;if(f.candidate.wrongAccepted>=f.reference.wrongAccepted)reasons.push('Sem redução de aceitações incorretas na avaliação nova.');
 return {version:1,selected:chosen.name,thresholds:chosen.thresholds,addedTraining:chosen===reference?0:BALANCED_TRAIN.length,info:chosen.model.info,calibration:[reference,...variants].map(x=>({name:x.name,correct:x.metrics.correct,wrongAccepted:x.metrics.wrongAccepted,knownCorrect:x.metrics.knownCorrect,thresholds:x.thresholds,trainMs:x.trainMs})),sets:reports,gate:{ok:gate,checks},reasons,readyForExternalEvaluation:!reasons.length,predictionMeanMs:elapsed/n,warning:'Seleção usa somente CALIBRATION; avaliação nova autoral e não independente. Os resultados anteriores são desenvolvimento. Nenhum peso ativo alterado. Buffers não representam RAM total.'};
}
