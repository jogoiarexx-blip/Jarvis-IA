// CP88: supervised candidate retraining; fixed regression sets and user validation stay separate.
import {validateDeep,validateDeepBundle,trainDeep,evaluateDeep,activationGate,CHALLENGE} from './intent-deep.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT,LABELS} from './intent-v2-data.js';
import {words} from './intent-v2.js';
const key=s=>words(s).join(' '),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function planAdaptive(base,corrections,validation){
 base=validateDeepBundle(base);if(!base.model.weights)throw Error('Treine primeiro a rede profunda CP56.');
 if(!Array.isArray(corrections)||!corrections.length||corrections.length>12||!Array.isArray(validation)||validation.length<4||validation.length>24)throw Error('Informe 1–12 correções e 4–24 exemplos de validação distintos.');
 const clean=a=>validateDeep({version:base.model.version,weights:null,examples:a}).examples;
 const fixes=clean(corrections),tests=clean(validation),map=new Map(base.model.examples.map(x=>[key(x.text),x]));
 for(const f of fixes)map.set(key(f.text),f);
 const examples=clean([...map.values()]),used=new Set(examples.map(x=>key(x.text)));
 if(tests.some(t=>used.has(key(t.text))))throw Error('Validação não pode repetir exemplos de treino.');
 if(new Set(tests.map(t=>t.label)).size<2||!tests.some(t=>t.label==='unknown'))throw Error('Inclua pelo menos duas intenções e um exemplo desconhecido na validação.');
 return {version:1,base,fixes,validation:tests,examples,retention:base.model.examples.filter(x=>!fixes.some(f=>key(f.text)===key(x.text))),epochs:100,seed:37,warning:'Treino do zero com corpus anterior e correções; validação declarada e conjuntos fixos de desenvolvimento, não prova de compreensão geral.'};
}
function group(before,after,rows){
 if(!rows.length)return {total:0,beforeCorrect:0,afterCorrect:0,beforeWrongAccepted:0,afterWrongAccepted:0,regressions:[],newWrongAccepted:[],improved:[]};
 const a=evaluateDeep(before,rows),b=evaluateDeep(after,rows),regressions=[],newWrongAccepted=[],improved=[];
 for(let i=0;i<rows.length;i++){const x=a.details[i],y=b.details[i];if(x.predicted===x.expected&&y.predicted!==y.expected)regressions.push(i+1);if(y.predicted!=='unknown'&&y.predicted!==y.expected&&(x.predicted==='unknown'||x.predicted===x.expected))newWrongAccepted.push(i+1);if(x.predicted!==x.expected&&y.predicted===y.expected)improved.push(i+1);}
 return {total:rows.length,beforeCorrect:a.correct,afterCorrect:b.correct,beforeWrongAccepted:a.wrongAccepted,afterWrongAccepted:b.wrongAccepted,regressions,newWrongAccepted,improved};
}
export function assessAdaptive(plan,candidate){
 const p=planAdaptive(plan.base,plan.fixes,plan.validation);if(!same(p,plan))throw Error('Plano inválido');candidate=validateDeep(candidate);
 if(candidate.version!==p.base.model.version||!candidate.weights||!same(candidate.examples,p.examples))throw Error('Candidata não corresponde ao conjunto de treino.');
 const groups=Object.fromEntries([['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE],['retention',p.retention],['validation',p.validation],['corrections',p.fixes]].map(([id,rows])=>[id,group(p.base.model,candidate,rows)]));
 const reasons=[],gate=activationGate(candidate);
 if(!gate.ok)reasons.push('Critérios mínimos CP56 não atingidos.');
 for(const id of ['technical','legacy','challenge','retention','validation']){const g=groups[id];if(g.regressions.length||g.newWrongAccepted.length||g.afterCorrect<g.beforeCorrect||g.afterWrongAccepted>g.beforeWrongAccepted)reasons.push('Regressão em '+id);}
 if(groups.corrections.afterCorrect!==groups.corrections.total)reasons.push('Nem todas as correções foram aprendidas.');
 if(!groups.validation.improved.length)reasons.push('Nenhum ganho nos exemplos separados de validação.');
 return {version:1,groups,gate,reasons,ready:!reasons.length,warning:'Correções são exemplos de treino, não teste independente. Validação pequena e declarada; nenhuma ação é autorizada pelo modelo.'};
}
export function trainAdaptive(plan,approved){
 if(approved!==true)throw Error('Aprovação necessária');const p=planAdaptive(plan.base,plan.fixes,plan.validation);if(!same(p,plan))throw Error('Plano alterado');
 const trained=trainDeep(p.examples,{epochs:p.epochs,seed:p.seed,version:p.base.model.version});return {candidate:trained.state,report:assessAdaptive(p,trained.state),loss:trained.loss};
}
export function approveAdaptive(plan,candidate,current,approved){
 if(approved!==true)throw Error('Aprovação necessária');if(!same(validateDeepBundle(current),plan.base))throw Error('Modelo base mudou; prepare novo treino.');
 const report=assessAdaptive(plan,candidate);if(!report.ready)throw Error('Candidata reprovada: '+report.reasons.join(' '));
 return validateDeepBundle({enabled:plan.base.enabled,model:candidate});
}
