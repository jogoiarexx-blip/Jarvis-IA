// Evaluation-only protocol. No personal examples or storage are accessed.
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT,LABELS} from './intent-v2-data.js';
import {words,trainIntent,predictIntent} from './intent-v2.js';
import {CHALLENGE,trainDeep,predictDeep} from './intent-deep.js';
import {CALIBRATION,EVALUATION} from './confidence-data.js';
import {ENSEMBLE_EVALUATION} from './ensemble-data.js';
import {BALANCED_TRAIN,BALANCED_EVALUATION} from './sparse-balanced-data.js';
import {calibrateConfidence,measurePredictions} from './confidence-calibration.js';
const key=s=>words(s).join(' ');
const reserved=new Set([...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE,...CALIBRATION,...EVALUATION,...ENSEMBLE_EVALUATION,...BALANCED_TRAIN,...BALANCED_EVALUATION].map(x=>key(x.text)));
export function validateExternal(raw){
 if(!raw||raw.version!==1||typeof raw.source!=='string'||!raw.source.trim()||raw.source.length>200||raw.confirmedIndependent!==true)throw Error('Declare a origem e confirme que os casos foram separados antes da avaliação.');
 if(!Array.isArray(raw.cases)||raw.cases.length<100||raw.cases.length>300)throw Error('Informe 100 a 300 comandos rotulados.');
 const seen=new Set(),counts=Object.fromEntries(LABELS.map(x=>[x,0]));
 const cases=raw.cases.map(x=>{if(typeof x?.text!=='string'||!x.text.trim()||x.text.length>180||/[\u0000-\u001f]/.test(x.text)||!LABELS.includes(x.label))throw Error('Caso inválido');
 const k=key(x.text);if(!k||seen.has(k)||reserved.has(k))throw Error('Caso repetido ou presente no corpus conhecido: '+x.text);seen.add(k);counts[x.label]++;return {text:x.text.trim(),label:x.label};});
 if(counts.unknown<20||LABELS.some(x=>x!=='unknown'&&counts[x]<5))throw Error('Inclua pelo menos 20 desconhecidos e cinco de cada intenção suportada.');
 return {version:1,source:raw.source.trim(),confirmedIndependent:true,cases,counts};
}
export function runExternalEvaluation(input){
 const d=validateExternal(input),cp44=trainIntent([],{epochs:100,seed:37}).state,cp56=trainDeep([],{epochs:100,seed:37}).state;
 const calibration=calibrateConfidence(cp56);
 const predict=(fn,state)=>d.cases.map(x=>({...x,prediction:fn(state,x.text)}));
 const a=predict(predictIntent,cp44),b=predict(predictDeep,cp56);
 // CP44/CP56 already apply their own thresholds; zero extra filtering for references.
 const reference={score:0,margin:0,coverage:0};
 const baseline=measurePredictions(a,reference),deep=measurePredictions(b,reference),candidate=measurePredictions(b,calibration.thresholds);
 const checks={historicalGate:calibration.experimentalGate.ok,internalRegressions:calibration.readyForExternalEvaluation,accuracy:candidate.correct/d.cases.length>=.85,improvement:candidate.correct>baseline.correct,wrongAccepted:candidate.wrongAccepted<=baseline.wrongAccepted&&candidate.wrongAccepted<deep.wrongAccepted};
 return {version:1,source:d.source,counts:d.counts,total:d.cases.length,seed:37,epochs:100,thresholds:calibration.thresholds,baseline,deep,candidate,checks,eligibleForReview:Object.values(checks).every(Boolean),warning:'Origem e independência declaradas pelo usuário, não verificadas. A checagem de duplicatas não detecta paráfrases. Avaliação de classificação de intenções, não de conversa livre ou autorizações. Modelos de referência sem exemplos pessoais; nenhuma ativação, gravação ou promoção de versão.'};
}
