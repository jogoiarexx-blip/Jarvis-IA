// Experiment: independently initialized CP56 classifiers + CP44, fixed training corpus.
// No change to the active classifier, its persisted weights, or production gates.
import {trainIntent,predictIntent,words} from './intent-v2.js';
import {trainDeep,predictDeep,CHALLENGE} from './intent-deep.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT,LABELS} from './intent-v2-data.js';
import {CALIBRATION,EVALUATION} from './confidence-data.js';
import {calibrateConfidence,thresholdPrediction,measurePredictions} from './confidence-calibration.js';
import {ENSEMBLE_EVALUATION} from './ensemble-data.js';
const clock=()=>globalThis.performance?.now?.()??Date.now();
const zero={score:0,margin:0,coverage:0};
const key=s=>words(s).join(' ');
export function checkEnsembleSeparation(){
 const seen=new Set([...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE,...CALIBRATION,...EVALUATION].map(x=>key(x.text)));
 for(const x of ENSEMBLE_EVALUATION){const k=key(x.text);if(seen.has(k))throw Error('Sobreposição: '+x.text);seen.add(k);}
}
export function vote(predictions,thresholds,policy){
 if(!Array.isArray(predictions)||predictions.length!==3||!['reference','majority','unanimous'].includes(policy))throw Error('Votação inválida');
 const labels=predictions.map((p,i)=>thresholdPrediction(p,i===0?zero:thresholds));
 if(policy==='reference')return labels[1];
 const required=policy==='majority'?2:3;
 for(const label of LABELS)if(label!=='unknown'&&labels.filter(x=>x===label).length>=required)return label;
 return 'unknown';
}
function measure(rows,thresholds,policy){
 return measurePredictions(rows.map(x=>({...x,prediction:{label:vote(x.predictions,thresholds,policy)==='unknown'?null:vote(x.predictions,thresholds,policy),score:1,margin:1,coverage:1}})),zero);
}
export function selectPolicy(rows,thresholds){
 const reference=measure(rows,thresholds,'reference');
 return ['reference','majority','unanimous'].map(policy=>({policy,metrics:measure(rows,thresholds,policy)})).filter(x=>x.metrics.correct>=reference.correct&&x.metrics.knownCorrect>=reference.knownCorrect-1).sort((a,b)=>a.metrics.wrongAccepted-b.metrics.wrongAccepted||b.metrics.correct-a.metrics.correct||b.metrics.knownCorrect-a.metrics.knownCorrect)[0].policy;
}
export function runEnsemble(){
 checkEnsembleSeparation();
 const start=clock(),a=trainIntent([],{epochs:100,seed:37}).state,b=trainDeep([],{epochs:100,seed:37}).state,c=trainDeep([],{epochs:100,seed:73}).state,trainMs=clock()-start;
 const thresholds=calibrateConfidence(b).thresholds;
 const predict=rows=>rows.map(x=>({...x,predictions:[predictIntent(a,x.text),predictDeep(b,x.text),predictDeep(c,x.text)]}));
 const cal=predict(CALIBRATION),policy=selectPolicy(cal,thresholds),sets={};let count=0,ms=0;
 for(const [id,rows] of [['calibration',CALIBRATION],['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['previousAuthored',EVALUATION],['freshAuthored',ENSEMBLE_EVALUATION]]){
 const t=clock(),p=id==='calibration'?cal:predict(rows);if(id!=='calibration'){ms+=clock()-t;count+=rows.length;}
 const baseline=measurePredictions(p.map(x=>({...x,prediction:x.predictions[1]})),zero),reference=measure(p,thresholds,'reference'),candidate=measure(p,thresholds,policy);
 sets[id]={baseline,reference,candidate};
 }
 const x=sets.technical.candidate,y=sets.legacy.candidate,z=sets.challenge.candidate,checks={technical:x.correct>=45,legacy:y.correct>=30,technicalErrors:x.wrongAccepted<=3,challenge:z.correct>=11,challengeErrors:z.wrongAccepted<=3};
 const gate=Object.values(checks).every(Boolean),reasons=[];
 if(!gate)reasons.push('Gate histórico CP56 não atingido.');
 if(policy==='reference')reasons.push('Comitê não superou a referência na calibração.');
 for(const id of ['technical','legacy','challenge','previousAuthored','freshAuthored']){const {reference:r,candidate:q}=sets[id];if(q.correct<r.correct||q.wrongAccepted>r.wrongAccepted)reasons.push('Regressão agregada em '+id);}
 if(sets.freshAuthored.candidate.wrongAccepted>=sets.freshAuthored.reference.wrongAccepted)reasons.push('Sem redução de erros aceitos no corpus novo.');
 return {version:1,policy,thresholds,seeds:[37,37,73],epochs:100,trainMs,predictionMeanMs:ms/count,sets,gate:{ok:gate,checks},reasons,readyForExternalEvaluation:!reasons.length,warning:'Três redes de classificação, não modelo generativo. Seleção em corpus de desenvolvimento, novo conjunto autoral, sem avaliação independente. Custo inclui três inferências. Nenhuma ativação ou alteração de armazenamento.'};
}
