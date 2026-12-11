import {predictDeep,trainDeep,activationGate,validateDeep,CHALLENGE} from './intent-deep.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {words} from './intent-v2.js';
import {CALIBRATION,EVALUATION} from './confidence-data.js';
const key=s=>words(s).join(' ');
const base=Object.freeze({score:.60,margin:.20,coverage:.30});
const now=()=>globalThis.performance?.now?.()??Date.now();
export function thresholdPrediction(p,t){
 if(!p.label)return 'unknown';return p.score>=t.score&&p.margin>=t.margin&&p.coverage>=t.coverage?p.label:'unknown';
}
export function measurePredictions(rows,t=base){
 const details=rows.map(({text,label,prediction},i)=>({index:i+1,text,expected:label,predicted:thresholdPrediction(prediction,t)}));
 return {total:details.length,correct:details.filter(x=>x.expected===x.predicted).length,wrongAccepted:details.filter(x=>x.predicted!=='unknown'&&x.expected!==x.predicted).length,knownCorrect:details.filter(x=>x.expected!=='unknown'&&x.expected===x.predicted).length,knownRejected:details.filter(x=>x.expected!=='unknown'&&x.predicted==='unknown').length,unknownRejected:details.filter(x=>x.expected==='unknown'&&x.predicted==='unknown').length,errors:details.filter(x=>x.predicted!==x.expected)};
}
export function chooseThresholds(rows){
 const baseline=measurePredictions(rows),choices=[];
 for(const score of [.60,.70,.80,.90,.95])for(const margin of [.20,.30,.40,.50])for(const coverage of [.30,.40,.50,.60]){
 const thresholds={score,margin,coverage},m=measurePredictions(rows,thresholds);
 if(m.knownCorrect>=baseline.knownCorrect-1&&m.correct>=baseline.correct)choices.push({thresholds,m});
 }
 choices.sort((a,b)=>a.m.wrongAccepted-b.m.wrongAccepted||b.m.correct-a.m.correct||b.m.knownCorrect-a.m.knownCorrect||a.thresholds.score-b.thresholds.score||a.thresholds.margin-b.thresholds.margin||a.thresholds.coverage-b.thresholds.coverage);
 return choices[0].thresholds;
}
export function verifySeparation(examples=[]){
 const train=new Set([...TRAIN,...examples].map(x=>key(x.text))),seen=new Set(train);
 for(const rows of [HOLDOUT,LEGACY_HOLDOUT,CHALLENGE,CALIBRATION,EVALUATION])for(const x of rows){const k=key(x.text);if(seen.has(k))throw Error('Sobreposição de corpus: '+x.text);seen.add(k);}
}
export function calibrateConfidence(model){
 model=validateDeep(model);if(!model.weights)throw Error('Modelo não treinado');verifySeparation(model.examples);
 const predict=rows=>rows.map(row=>({...row,prediction:predictDeep(model,row.text)}));
 const calibration=predict(CALIBRATION),thresholds=chooseThresholds(calibration);
 const sets={};let predictionMs=0,count=0;
 for(const [name,rows] of [['calibration',CALIBRATION],['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['authoredEvaluation',EVALUATION]]){
 const t=now(),p=name==='calibration'?calibration:predict(rows);if(name!=='calibration'){predictionMs+=now()-t;count+=rows.length;}
 const baseline=measurePredictions(p),candidate=measurePredictions(p,thresholds);sets[name]={baseline,candidate};
 }
 const a=sets.technical.candidate,b=sets.legacy.candidate,c=sets.challenge.candidate;
 // Same numerical requirements as activationGate, applied to experimental output only.
 const checks={technical:a.correct>=45,legacy:b.correct>=30,technicalErrors:a.wrongAccepted<=3,challenge:c.correct>=11,challengeErrors:c.wrongAccepted<=3};
 const gatePassed=Object.values(checks).every(Boolean),reasons=[];
 if(!gatePassed)reasons.push('Critérios CP56 não atingidos pela saída calibrada.');
 for(const id of ['technical','legacy','challenge','authoredEvaluation']){const r=sets[id];if(r.candidate.correct<r.baseline.correct||r.candidate.wrongAccepted>r.baseline.wrongAccepted)reasons.push('Regressão agregada em '+id);}
 const e=sets.authoredEvaluation;if(e.candidate.wrongAccepted>=e.baseline.wrongAccepted)reasons.push('Sem redução de aceitações incorretas no conjunto novo.');
 return {version:1,thresholds,sets,originalGate:activationGate(model),experimentalGate:{checks,ok:gatePassed},reasons,readyForExternalEvaluation:!reasons.length,predictionMeanMs:predictionMs/count,warning:'Calibração em conjunto autoral já inspecionado; avaliação nova também autoral. Latência inclui validação dos pesos. Nenhum peso ou gate de produção alterado; não autoriza ativação.'};
}
export function runConfidenceExperiment(){verifySeparation();const t=now(),model=trainDeep([],{epochs:100,seed:37}).state,trainMs=now()-t;return {...calibrateConfidence(model),trainMs,epochs:100,seed:37};}
