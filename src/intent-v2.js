// CP44: expanded trainable MLP, sparse hashed token/ngram input, tanh/softmax.
import {LABELS,TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {guardedIntent as legacyGuard,predictIntent as legacyPredict,trainIntent as legacyTrain,evaluateIntent as legacyEvaluate,emptyState as legacyEmpty} from './intent-neural.js';
import {parseWorkflow} from './workflow.js';
export const V2_KEY='jarvis-intent-v2';
export const INPUT=512,HIDDEN=32,OUTPUT=LABELS.length,PARAMETERS=INPUT*HIDDEN+HIDDEN+HIDDEN*OUTPUT+OUTPUT;
const VERSION=2, MAX_USER=200;
export const normalized=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const words=s=>normalized(s).match(/[a-z0-9]+/g)||[];
const key=s=>words(s).join(' ');
const stop=new Set(['a','o','as','os','de','do','da','das','dos','e','em','um','uma','para','por','com','que','se','no','na','nos','nas','ao','ou','este','esta','isto','me','pode','quero']);
const formats=['txt','pdf','docx','html','png','jpeg','webp','wav','csv','xlsx','pptx','glb','gltf'];
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0)%INPUT;}
export function features(text){const counts=new Map(),ts=words(text).slice(0,80).filter(t=>!stop.has(t));const put=(s,w)=>{const i=hash(s);counts.set(i,(counts.get(i)||0)+w);};
 for(const t of ts){put('w:'+t,2);const s='^'+t+'$';for(let i=0;i+2<s.length;i++)put('g:'+s.slice(i,i+3),.35);}
 for(let i=1;i<ts.length;i++)put('b:'+ts[i-1]+' '+ts[i],.5);
 const n=Math.sqrt([...counts.values()].reduce((s,v)=>s+v*v,0))||1;return [...counts].map(([i,v])=>[i,v/n]);}
function rng(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function init(seed){const r=rng(seed),a=Array.from({length:PARAMETERS},()=> (r()-.5)*.16);a.fill(0,INPUT*HIDDEN,INPUT*HIDDEN+HIDDEN);a.fill(0,PARAMETERS-OUTPUT);return a;}
const hb=INPUT*HIDDEN,ow=hb+HIDDEN,ob=ow+HIDDEN*OUTPUT;
function forward(w,x){const h=new Float64Array(HIDDEN),p=new Float64Array(OUTPUT);
 for(let j=0;j<HIDDEN;j++){let v=w[hb+j];for(const [i,a] of x)v+=w[j*INPUT+i]*a;h[j]=Math.tanh(v);}
 let max=-Infinity;for(let k=0;k<OUTPUT;k++){let v=w[ob+k];for(let j=0;j<HIDDEN;j++)v+=w[ow+k*HIDDEN+j]*h[j];p[k]=v;max=Math.max(max,v);}
 let sum=0;for(let k=0;k<OUTPUT;k++){p[k]=Math.exp(p[k]-max);sum+=p[k];}for(let k=0;k<OUTPUT;k++)p[k]/=sum;return {h,p};}
const reserved=new Set([...TRAIN,...HOLDOUT,...LEGACY_HOLDOUT].map(x=>key(x.text)));
export function validateExamples(a){if(!Array.isArray(a)||a.length>MAX_USER)throw Error('Até 200 exemplos adicionais');const seen=new Set();return a.map(x=>{if(!x||typeof x.text!=='string'||x.text.length>180||!key(x.text)||!LABELS.includes(x.label))throw Error('Exemplo inválido');const k=key(x.text);if(reserved.has(k)||seen.has(k))throw Error('Exemplo repetido ou reservado ao corpus fixo');seen.add(k);return {text:x.text.trim(),label:x.label};});}
export function addExample(a,text,label){return validateExamples([...validateExamples(a),{text,label}]);}
export function validateIntentState(s){if(!s||s.version!==VERSION)throw Error('Versão de rede incompatível');const examples=validateExamples(s.examples);let weights=null;if(s.weights!==null){if(!Array.isArray(s.weights)||s.weights.length!==PARAMETERS||s.weights.some(x=>!Number.isFinite(x)||Math.abs(x)>100))throw Error('Pesos inválidos');weights=s.weights.slice();}return {version:VERSION,examples,weights};}
export const emptyState=()=>({version:VERSION,examples:[],weights:null});
export function trainIntent(examples=[],{epochs=100,seed=37}={}){
 examples=validateExamples(examples);if(!Number.isInteger(epochs)||epochs<1||epochs>120||!Number.isInteger(seed))throw Error('Treinamento inválido');
 const rows=[...TRAIN,...examples].map(r=>({x:features(r.text),y:LABELS.indexOf(r.label)})),w=init(seed),r=rng(seed+1),order=rows.map((_,i)=>i),dh=new Float64Array(HIDDEN);let loss=0;
 for(let e=0;e<epochs;e++){for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]];}loss=0;const rate=.12*(1-.65*e/epochs);
 for(const i of order){const {x,y}=rows[i],{h,p}=forward(w,x);loss-=Math.log(Math.max(1e-12,p[y]));p[y]-=1;
 for(let j=0;j<HIDDEN;j++){let v=0;for(let k=0;k<OUTPUT;k++)v+=p[k]*w[ow+k*HIDDEN+j];dh[j]=v*(1-h[j]*h[j]);}
 for(let k=0;k<OUTPUT;k++){for(let j=0;j<HIDDEN;j++)w[ow+k*HIDDEN+j]-=rate*p[k]*h[j];w[ob+k]-=rate*p[k];}
 for(let j=0;j<HIDDEN;j++){for(const [i,a] of x)w[j*INPUT+i]-=rate*dh[j]*a;w[hb+j]-=rate*dh[j];}}
 }
 return {state:validateIntentState({version:VERSION,examples,weights:w}),loss:loss/rows.length,trainCount:rows.length,epochs};
}
function knownWords(state){return new Set([...TRAIN,...state.examples].flatMap(r=>words(r.text)).filter(t=>!stop.has(t)));}
function classify(state,text,known=knownWords(state)){if(!state.weights) return {label:null,top:null,score:0,margin:0,coverage:0,reason:'rede não treinada'};
 const x=features(text),p=forward(state.weights,x).p,rank=LABELS.map((label,i)=>({label,score:p[i]})).sort((a,b)=>b.score-a.score),top=rank[0],margin=top.score-rank[1].score;
 const ts=words(text).filter(t=>!stop.has(t)),coverage=ts.length?ts.filter(t=>known.has(t)).length/ts.length:0;
 const label=top.label!=='unknown'&&top.score>=.60&&margin>=.20&&coverage>=.30?top.label:null;
 return {label,top:top.label,score:top.score,margin,coverage,reason:label?'sugestão neural':'intenção desconhecida ou incerta'};}
export function predictIntent(state,text){state=validateIntentState(state);if(typeof text!=='string'||text.length>500)throw Error('Comando inválido');return classify(state,text);}
export function evaluateIntent(state,rows=HOLDOUT){state=validateIntentState(state);const knownVocabulary=knownWords(state);const details=rows.map(r=>{const p=classify(state,r.text,knownVocabulary);return {expected:r.label,top:p.top,predicted:p.label??'unknown',score:p.score};});
 const known=details.filter(r=>r.expected!=='unknown'),unknown=details.filter(r=>r.expected==='unknown'),accepted=known.filter(r=>r.predicted!=='unknown'),correct=details.filter(r=>r.predicted===r.expected).length;
 return {total:details.length,correct,accuracy:correct/details.length,topCorrect:details.filter(r=>r.top===r.expected).length,known:known.length,knownCorrect:known.filter(r=>r.predicted===r.expected).length,knownRejected:known.length-accepted.length,wrongAccepted:details.filter(r=>r.predicted!=='unknown'&&r.predicted!==r.expected).length,unknown:unknown.length,unknownRejected:unknown.filter(r=>r.predicted==='unknown').length,details};}

export const emptyBundle=()=>({enabled:false,model:emptyState()});
export function validateBundle(b){if(!b||typeof b.enabled!=='boolean')throw Error('Estado CP44 inválido');const model=validateIntentState(b.model);if(b.enabled&&!model.weights)throw Error('Rede ampliada sem pesos');return {enabled:b.enabled,model};}
export function compareModels(candidate,baseline=legacyTrain().state){
 const a=legacyEvaluate(baseline,HOLDOUT),b=evaluateIntent(candidate,HOLDOUT),oldA=legacyEvaluate(baseline,LEGACY_HOLDOUT),oldB=evaluateIntent(candidate,LEGACY_HOLDOUT);
 const compact=x=>({total:x.total,correct:x.correct,accuracy:x.accuracy,topCorrect:x.topCorrect,wrongAccepted:x.wrongAccepted,knownRejected:x.knownRejected,unknownRejected:x.unknownRejected,unknown:x.unknown});
 return {technical:{original:compact(a),expanded:compact(b)},legacy:{original:compact(oldA),expanded:compact(oldB)},note:'Corpus técnico autoral e separado do treino; baseline treinada somente no corpus original. Não é avaliação externa.'};
}
export function routeIntent(text,legacy,bundle,{experimentalPredict=null}={}){
 if(typeof text!=='string'||!text.trim()||text.length>500)return {intent:{kind:'clarify',reason:'Comando inválido'},method:'blocked'};
 const s=normalized(text),blocked=reason=>({intent:{kind:'clarify',reason},method:'blocked'});
 if(/\b(?:nao|sem|nunca|exceto|depois|tambem|nem|antes|caso|se|mas|ou|entao|enquanto|automaticamente|apagar|apague|excluir|exclua|deletar|delete|remover|remova|publicar|publique|enviar|envie|executar|execute|instalar|instale|corrigir|corrija|alterar|altere|criar|crie|gerar|gere|desenvolver|desenvolva|otimizar|otimize)\b/.test(s)||/[;\r\n]/.test(s)||/\be\s+(?:converter|converta|analise|analisar|audite|auditar|extraia|extrair|liste|listar|encontre|encontrar)\b/.test(s))return blocked('Ação fora do catálogo ou comando composto/condicional: revise uma tarefa local ou use plano:.');
 const strict=parseWorkflow(text);
 if(strict.ok&&strict.steps.length===1)return {intent:strict.steps[0].intent,method:'symbolic',subject:strict.steps[0].subject};
 bundle=validateBundle(bundle);
 if(!experimentalPredict&&!bundle.enabled)return legacyGuard(text,legacy);
 const model=experimentalPredict?'CP56':'CP44',p=experimentalPredict?experimentalPredict(text):predictIntent(bundle.model,text);if(!p.label)return {intent:{kind:'clarify',reason:'Intenção não reconhecida com segurança.'},method:'unknown',prediction:p,model};
 const m=s.replace(/[.!?]+$/,'').match(/\b(?:para|em|formato)\s+([a-z0-9]+)$/),to=m?.[1]==='jpg'?'jpeg':m?.[1];
 if(p.label==='convert'){if(!formats.includes(to))return blocked('Informe um destino explícito suportado.');return {intent:{kind:'convert',to},method:'neural',prediction:p,model};}
 if(/\b(?:converter|converta|transformar|transforme|exportar|exporte|reempacotar|reempacote|trocar|troque)\b/.test(s))return blocked('A intenção de conversão precisa de um destino explícito e reconhecido.');
 return {intent:{kind:p.label},method:'neural',prediction:p,model};
}
