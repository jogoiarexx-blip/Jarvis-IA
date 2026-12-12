// Sparse softmax classifier: exact vocabulary, character fragments and word pairs.
// No hashed feature collisions; training vocabulary is learned only from training rows.
import {LABELS,TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {words,trainIntent,predictIntent,validateExamples} from './intent-v2.js';
import {CHALLENGE} from './intent-deep.js';
import {CALIBRATION,EVALUATION} from './confidence-data.js';
import {ENSEMBLE_EVALUATION} from './ensemble-data.js';
import {chooseThresholds,measurePredictions} from './confidence-calibration.js';
const stop=new Set('a o as os de do da das dos e em um uma para por com que se no na nos nas ao este esta isto me pode quero'.split(' '));
const O=LABELS.length,clock=()=>globalThis.performance?.now?.()??Date.now();
const rng=seed=>{let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
function tokens(text){if(typeof text!=='string'||text.length>500)throw Error('Comando inválido');return words(text).slice(0,80).filter(t=>!stop.has(t));}
export function featureCounts(text){
 const ts=tokens(text),counts=new Map(),put=(k,v)=>counts.set(k,(counts.get(k)||0)+v);
 for(const t of ts){put('w:'+t,2);const q='^'+t+'$';for(const n of [3,4])for(let i=0;i+n<=q.length;i++)put('g:'+q.slice(i,i+n),.25);}
 for(let i=1;i<ts.length;i++)put('b:'+ts[i-1]+' '+ts[i],.65);
 return counts;
}
export function trainSparse({epochs=100,seed=37,examples=[],unknownWeight=1}={}){
 if(!Number.isInteger(epochs)||epochs<1||epochs>120||!Number.isInteger(seed))throw Error('Treino inválido');
 if(!Number.isFinite(unknownWeight)||unknownWeight<.5||unknownWeight>2)throw Error('Peso de classe inválido');
 const corpus=[...TRAIN,...validateExamples(examples)];
 const counts=corpus.map(x=>featureCounts(x.text)),df=new Map();
 for(const row of counts)for(const k of row.keys())df.set(k,(df.get(k)||0)+1);
 const keys=[...df.keys()].sort();if(keys.length>16000)throw Error('Vocabulário acima do limite');
 const vocabulary=new Map(keys.map((k,i)=>[k,i])),idf=Float64Array.from(keys,k=>1+Math.log((1+corpus.length)/(1+df.get(k)))),known=new Set(corpus.flatMap(x=>tokens(x.text))),N=keys.length;
 function encode(counts){const pairs=[];let norm=0;for(const [k,v] of counts){const i=vocabulary.get(k);if(i===undefined)continue;const w=v*idf[i];pairs.push([i,w]);norm+=w*w;}norm=Math.sqrt(norm)||1;return pairs.map(([i,v])=>[i,v/norm]);}
 const rows=corpus.map((r,i)=>({x:encode(counts[i]),y:LABELS.indexOf(r.label)})),w=new Float64Array(N*O),bias=new Float64Array(O),p=new Float64Array(O),order=rows.map((_,i)=>i),random=rng(seed);
 function forward(x){let max=-Infinity;for(let k=0;k<O;k++){let z=bias[k];for(const [i,v] of x)z+=w[k*N+i]*v;p[k]=z;max=Math.max(max,z);}let sum=0;for(let k=0;k<O;k++){p[k]=Math.exp(p[k]-max);sum+=p[k];}for(let k=0;k<O;k++)p[k]/=sum;}
 let loss=0;
 for(let e=0;e<epochs;e++){for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}loss=0;const rate=.25*(1-.65*e/epochs);
 for(const i of order){const {x,y}=rows[i];forward(x);loss-=Math.log(Math.max(p[y],1e-12));for(let k=0;k<O;k++){const d=(p[k]-(k===y?1:0))*(y===LABELS.indexOf('unknown')?unknownWeight:1);bias[k]-=rate*d;for(const [j,v] of x)w[k*N+j]-=rate*d*v;}}}
 function predict(text){const ts=tokens(text),x=encode(featureCounts(text));forward(x);const ranked=LABELS.map((label,i)=>({label,score:p[i]})).sort((a,b)=>b.score-a.score),top=ranked[0],margin=top.score-ranked[1].score,coverage=ts.length?ts.filter(t=>known.has(t)).length/ts.length:0;
 return {label:x.length&&top.label!=='unknown'&&top.score>=.60&&margin>=.20&&coverage>=.30?top.label:null,top:top.label,score:top.score,margin,coverage};}
 return {predict,info:{features:N,parameters:w.length+bias.length,weightBytes:w.byteLength+bias.byteLength,idfBytes:idf.byteLength,epochs,seed,loss:loss/rows.length,trainingRows:rows.length}};
}
const zero={score:0,margin:0,coverage:0};
export function runSparseExperiment(){
 const t=clock(),candidate=trainSparse(),candidateTrainMs=clock()-t,u=clock(),baseline=trainIntent([],{epochs:100,seed:37}).state,baselineTrainMs=clock()-u;
 const predict=(rows,fn)=>rows.map(r=>({...r,prediction:fn(r.text)}));
 const thresholds=chooseThresholds(predict(CALIBRATION,candidate.predict)),sets={};let sparseMs=0,baselineMs=0,n=0;
 for(const [id,rows] of [['calibration',CALIBRATION],['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['previousAuthored',EVALUATION],['committeeAuthored',ENSEMBLE_EVALUATION]]){
 const a=clock(),p=predict(rows,candidate.predict);sparseMs+=clock()-a;const b=clock(),q=predict(rows,x=>predictIntent(baseline,x));baselineMs+=clock()-b;n+=rows.length;
 sets[id]={baseline:measurePredictions(q,zero),uncalibrated:measurePredictions(p,zero),candidate:measurePredictions(p,thresholds)};
 }
 const a=sets.technical.candidate,b=sets.legacy.candidate,c=sets.challenge.candidate,checks={technical:a.correct>=45,legacy:b.correct>=30,technicalErrors:a.wrongAccepted<=3,challenge:c.correct>=11,challengeErrors:c.wrongAccepted<=3};
 const gate=Object.values(checks).every(Boolean),reasons=[];
 if(!gate)reasons.push('Critérios históricos CP56 não atingidos.');
 for(const id of ['technical','legacy','challenge','previousAuthored','committeeAuthored']){const r=sets[id];if(r.candidate.correct<r.baseline.correct||r.candidate.wrongAccepted>r.baseline.wrongAccepted)reasons.push('Regressão agregada em '+id);}
 if(sets.committeeAuthored.candidate.wrongAccepted>=sets.committeeAuthored.baseline.wrongAccepted)reasons.push('Sem redução de erros aceitos no corpus do comitê.');
 return {version:1,info:candidate.info,thresholds,sets,gate:{ok:gate,checks},reasons,readyForExternalEvaluation:!reasons.length,candidateTrainMs,baselineTrainMs,sparseMeanMs:sparseMs/n,baselineMeanMs:baselineMs/n,warning:'Corpus autoral reutilizado, avaliação de desenvolvimento e não independente. Buffers não representam RAM total. Latências incluem validação CP44, mas o preditor esparso usa modelo preparado. Não ativa nem modifica pesos existentes.'};
}
