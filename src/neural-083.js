// 0.8.3: controlled candidate training, no persistence, no changes to CP56 gate.
import {trainDeep,evaluateDeep,activationGate,validateDeep,CHALLENGE} from './intent-deep.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {words} from './intent-v2.js';
import {HARD_NEGATIVES,NEW_EVALUATION} from './neural-083-data.js';
const key=t=>words(t).join(' ');
const clock=()=>globalThis.performance?.now?.()??Date.now();
export function experimentExamples(examples=[]){
 const base=validateDeep({version:1,examples,weights:null}).examples;
 const testKeys=new Set(NEW_EVALUATION.map(x=>key(x.text)));
 const reserved=new Set([...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE,...base].map(x=>key(x.text)));
 if(testKeys.size!==NEW_EVALUATION.length||[...testKeys].some(k=>reserved.has(k)))throw Error('Exemplo sobreposto à avaliação 0.8.3.');
 const extra=HARD_NEGATIVES.filter(x=>!reserved.has(key(x.text)));
 if(extra.some(x=>testKeys.has(key(x.text))))throw Error('Treino e avaliação sobrepostos');
 return {base,expanded:validateDeep({version:1,weights:null,examples:[...base,...extra]}).examples,added:extra.length};
}
function summary(r){const {details,...stats}=r;return stats;}
export function compareNeural083(baseline,candidate){
 baseline=validateDeep(baseline);candidate=validateDeep(candidate);
 if(!baseline.weights||!candidate.weights)throw Error('Treine os dois modelos');
 const plan=experimentExamples(baseline.examples);
 if(JSON.stringify(plan.expanded)!==JSON.stringify(candidate.examples))throw Error('Candidata fora do protocolo');
 const sets={};for(const [id,rows] of [['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['authoredNew',NEW_EVALUATION]]){
 const a=evaluateDeep(baseline,rows),b=evaluateDeep(candidate,rows);
 const regressions=[],improvements=[];for(let i=0;i<rows.length;i++){if(a.details[i].predicted===a.details[i].expected&&b.details[i].predicted!==b.details[i].expected)regressions.push(i+1);if(a.details[i].predicted!==a.details[i].expected&&b.details[i].predicted===b.details[i].expected)improvements.push(i+1);}
 sets[id]={baseline:summary(a),candidate:summary(b),regressions,improvements,errors:b.details.flatMap((r,i)=>r.predicted!==r.expected?[{line:i+1,text:rows[i].text,expected:r.expected,predicted:r.predicted}]:[])};
 }
 const gate=activationGate(candidate),reasons=[];
 if(!gate.ok)reasons.push('Gate CP56 original reprovado.');
 for(const [id,r] of Object.entries(sets)){if(r.candidate.correct<r.baseline.correct||r.candidate.wrongAccepted>r.baseline.wrongAccepted)reasons.push('Regressão agregada em '+id);}
 const n=sets.authoredNew;if(n.candidate.wrongAccepted>=n.baseline.wrongAccepted)reasons.push('Não reduziu aceitações incorretas no conjunto novo.');
 return {version:1,added:plan.added,sets,gate,reasons,readyForExternalEvaluation:!reasons.length,warning:'Conjuntos autorais de desenvolvimento, não teste independente. Não ativa, salva ou altera modelos; aprovação externa permanece necessária.'};
}
export function runNeural083(examples=[]){
 const p=experimentExamples(examples),t=clock(),a=trainDeep(p.base,{epochs:100,seed:37}),baselineTrainMs=clock()-t,u=clock(),b=trainDeep(p.expanded,{epochs:100,seed:37}),candidateTrainMs=clock()-u;
 return {...compareNeural083(a.state,b.state),baselineTrainMs,candidateTrainMs,baselineLoss:a.loss,candidateLoss:b.loss,seed:37,epochs:100};
}
