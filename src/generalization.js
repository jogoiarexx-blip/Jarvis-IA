// CP60: matched training budget, calibration-only threshold choice, held-out evaluation.
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT,LABELS} from './intent-v2-data.js';
import {trainIntent,predictIntent,words} from './intent-v2.js';
import {trainDeep,predictDeep,CHALLENGE} from './intent-deep.js';
import {unsafeAction} from './portuguese.js';
import {AUGMENT,CALIBRATION,FINAL} from './generalization-data.js';
const clock=()=>typeof performance!=='undefined'?performance.now():Date.now();
export const DEFAULT_POLICY=Object.freeze({score:.60,margin:.20,coverage:.30});
export const POLICIES=Object.freeze([DEFAULT_POLICY,{score:.70,margin:.25,coverage:.30},{score:.80,margin:.30,coverage:.40},{score:.90,margin:.40,coverage:.50}].map(Object.freeze));
export function verifySplits(){
 const seen=new Set([...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT,...CHALLENGE].map(r=>words(r.text).join(' ')));
 for(const set of [AUGMENT,CALIBRATION,FINAL])for(const r of set){const k=words(r.text).join(' ');if(!k||seen.has(k)||!LABELS.includes(r.label))throw Error('Exemplo repetido/inválido: '+r.text);seen.add(k);}
 return {base:TRAIN.length,augmentation:AUGMENT.length,calibration:CALIBRATION.length,final:FINAL.length};
}
export function policyLabel(p,policy=DEFAULT_POLICY){return LABELS.includes(p.top)&&p.top!=='unknown'&&p.score>=policy.score&&p.margin>=policy.margin&&p.coverage>=policy.coverage?p.top:'unknown';}
export function measure(rows,predict,policy=DEFAULT_POLICY){
 const details=rows.map(r=>({text:r.text,expected:r.label,predicted:policyLabel(predict(r.text),policy)}));
 const known=details.filter(x=>x.expected!=='unknown'),unknown=details.filter(x=>x.expected==='unknown'),correct=details.filter(x=>x.predicted===x.expected).length;
 return {total:details.length,correct,accuracy:correct/details.length,known:known.length,knownCorrect:known.filter(x=>x.expected===x.predicted).length,knownRejected:known.filter(x=>x.predicted==='unknown').length,unknown:unknown.length,unknownRejected:unknown.filter(x=>x.predicted==='unknown').length,wrongAccepted:details.filter(x=>x.predicted!=='unknown'&&x.predicted!==x.expected).length,details};
}
export function choosePolicy(predict){
 // Select only on calibration. Prioritize correct classifications, then fewer wrong acceptances.
 const candidates=POLICIES.map(policy=>({policy,metrics:measure(CALIBRATION,predict,policy)}));
 return candidates.sort((a,b)=>b.metrics.correct-a.metrics.correct||a.metrics.wrongAccepted-b.metrics.wrongAccepted||a.policy.score-b.policy.score)[0];
}
const compact=({details,...metrics})=>metrics;
export function runGeneralization({epochs=60,seed=37}={}){
 if(!Number.isInteger(epochs)||epochs<1||epochs>100||!Number.isInteger(seed))throw Error('Configuração inválida');
 const sizes=verifySplits(),models=[];
 for(const [name,train,predict] of [['CP44',trainIntent,predictIntent],['CP56',trainDeep,predictDeep]]){
 for(const expanded of [false,true]){
 const start=clock(),r=train(expanded?AUGMENT:[],{epochs,seed}),trainingMs=clock()-start;
 const fn=t=>predict(r.state,t),chosen=choosePolicy(fn);
 const guarded=t=>unsafeAction(t)||/[;:\r\n]/.test(t)?{top:'unknown',score:1,margin:1,coverage:1}:fn(t);
 const sets={};for(const [key,rows] of [['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['final',FINAL]]){
 sets[key]={raw:compact(measure(rows,fn)),calibrated:compact(measure(rows,fn,chosen.policy)),guarded:compact(measure(rows,guarded,chosen.policy))};}
 models.push({name,expanded,parameters:r.state.weights.length,trainingMs,loss:r.loss,policy:chosen.policy,calibration:compact(chosen.metrics),sets,errors:measure(FINAL,fn,chosen.policy).details.filter(x=>x.expected!==x.predicted)});
 }}
 return {version:1,epochs,seed,sizes,models,note:'Corpus autoral, não avaliação independente. Quatro treinos do zero com orçamento igual de épocas, não de passos. Limiar selecionado somente na calibração. Guardado é filtro adicional experimental de negativas/ações externas, não roteador completo. Nenhuma rede ativada ou pesos persistidos. CP57 cosseno permanece referência; CP59 atenção experimental.'};
}
