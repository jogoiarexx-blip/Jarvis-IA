// CP58 — small supervised MLP for contextual relationship, not an action classifier.
import {CONTEXT_LABELS,CONTEXT_TRAIN,CONTEXT_HOLDOUT} from './context-training.js';
import {localEmbeddings,denseCosine,embeddingTokens} from './word-embeddings.js';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[.!?]+$/,'').trim();
const D=15,H=16,O=3;
export const CONTEXT_PARAMETERS=D*H+H+H*O+O;
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
export function contextFeatures(topic,message,{history=true}={}){
 if(typeof topic!=='string'||typeof message!=='string'||topic.length>500||message.length>2000||!message.trim())throw Error('Contexto ou mensagem inválidos');
 const m=norm(message),t=history?norm(topic):'',v=localEmbeddings(),a=v.vectorize(t),b=v.vectorize(message);
 const words=new Set(embeddingTokens(message)),prev=new Set(embeddingTokens(t)),overlap=[...words].filter(x=>prev.has(x)).length;
 const follow=/^(?:explique melhor|me explique melhor|mais detalhes|pode detalhar|resuma|resumo|e isso|como aplicar isso|quais (?:sao )?(?:os limites|as fontes)|mostre as fontes|como isso funciona)$/.test(m);
 const vague=/\b(?:isso|aquilo|aquele|negocio|talvez|hmm)\b/.test(m);
 const reference=/^(?:e |mas )?(?:isso|ele|ela|eles|elas|aquilo|essa tecnica|esse recurso)\b/.test(m)||/^(?:pra que serve|como funciona|por que usar|onde se usa) (?:isso|aquilo)$/.test(m);
 const purpose=/^(?:e |mas )?(?:isso|ele|ela|eles|elas|essa tecnica|esse recurso) (?:ajuda|melhora|muda|faz diferenca|reduz|aumenta|roda)\b/.test(m);
 const followStyle=purpose||/^(?:me explica melhor|explica melhor|fala mais|me conta mais|explica de novo|detalha mais|pode simplificar|explica de um jeito|traduz isso|pode dar um exemplo|me da um exemplo|na pratica)\b/.test(m);
 const uncertain=/\b(?:talvez|hmm|nao sei|sei la|qualquer coisa|nao lembro)\b/.test(m);
 const shift=/^(?:mudando de assunto|outro assunto|agora outro assunto)\b/.test(m);
 const explicit=/^(?:o que (?:e|sao)|como (?:funciona|configurar|medir|comprimir|traduzir)|qual|quais)\b/.test(m);
 const compound=(message.match(/\?/g)||[]).length>1||/[;\r\n]/.test(message);
 return [Number(!!t),overlap/Math.max(1,Math.min(words.size,prev.size)),denseCosine(a.vector,b.vector),b.coverage,Number(follow),Number(vague),Number(shift),Number(explicit),Number(compound),Math.min(1,words.size/8),Number(words.size===0),a.coverage,Number(reference),Number(followStyle),Number(uncertain)];
}
function forward(w,x){const a=new Float64Array(H),p=new Float64Array(O);for(let j=0;j<H;j++){let z=w[D*H+j];for(let i=0;i<D;i++)z+=w[j*D+i]*x[i];a[j]=Math.tanh(z);}const off=D*H+H,bo=off+H*O;for(let k=0;k<O;k++){let z=w[bo+k];for(let j=0;j<H;j++)z+=w[off+k*H+j]*a[j];p[k]=z;}const max=Math.max(...p);let sum=0;for(let k=0;k<O;k++){p[k]=Math.exp(p[k]-max);sum+=p[k];}for(let k=0;k<O;k++)p[k]/=sum;return {a,p};}
export function trainContext({history=true,epochs=150,seed=58,additional=[]}={}){
 if(typeof history!=='boolean'||!Number.isInteger(epochs)||epochs<1||epochs>200||!Number.isInteger(seed))throw Error('Treino inválido');
 if(!Array.isArray(additional)||additional.length>120||additional.some(x=>!x||!CONTEXT_LABELS.includes(x.label)||typeof x.topic!=='string'||typeof x.message!=='string'))throw Error('Currículo inválido');
 const r=rng(seed),w=Float64Array.from({length:CONTEXT_PARAMETERS},()=>.25*(2*r()-1)),rows=[...CONTEXT_TRAIN,...additional].map(x=>({x:contextFeatures(x.topic,x.message,{history}),y:CONTEXT_LABELS.indexOf(x.label)})),order=rows.map((_,i)=>i),dh=new Float64Array(H),curve=[],off=D*H+H,bo=off+H*O;
 for(let e=0;e<epochs;e++){for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]];}let loss=0;const lr=.08*(1-.6*e/epochs);
 for(const i of order){const {x,y}=rows[i],{a,p}=forward(w,x);loss-=Math.log(Math.max(1e-12,p[y]));p[y]-=1;
 for(let j=0;j<H;j++){let z=0;for(let k=0;k<O;k++)z+=p[k]*w[off+k*H+j];dh[j]=z*(1-a[j]*a[j]);}
 for(let k=0;k<O;k++){for(let j=0;j<H;j++)w[off+k*H+j]-=lr*p[k]*a[j];w[bo+k]-=lr*p[k];}
 for(let j=0;j<H;j++){for(let q=0;q<D;q++)w[j*D+q]-=lr*dh[j]*x[q];w[D*H+j]-=lr*dh[j];}}
 if(e===0||e===epochs-1||(e+1)%25===0)curve.push({epoch:e+1,loss:loss/rows.length});}
 return {version:1,history,weights:Array.from(w),curve,examples:rows.length};
}
function valid(model){if(!model||model.version!==1||typeof model.history!=='boolean'||!Array.isArray(model.weights)||model.weights.length!==CONTEXT_PARAMETERS||model.weights.some(x=>!Number.isFinite(x)||Math.abs(x)>100))throw Error('Modelo de contexto inválido');}
export function predictContext(model,topic,message){
 valid(model);const features=contextFeatures(topic,message,{history:model.history}),p=forward(model.weights,features).p,rank=CONTEXT_LABELS.map((label,i)=>({label,score:p[i]})).sort((a,b)=>b.score-a.score);
 const margin=rank[0].score-rank[1].score;
 // Abstention is distinct from the trained "incerto" class; never resolves references or authorizes.
 const abstained=rank[0].score<.60||margin<.15;
 return {label:abstained?'incerto':rank[0].label,top:rank[0].label,score:rank[0].score,margin,abstained,scores:rank};
}
export function evaluateContext(model,rows=CONTEXT_HOLDOUT){const details=rows.map(x=>({...x,...predictContext(model,x.topic,x.message),expected:x.label}));const correct=details.filter(x=>x.label===x.expected).length;return {total:details.length,correct,accuracy:correct/details.length,abstained:details.filter(x=>x.abstained).length,confusion:CONTEXT_LABELS.map(a=>CONTEXT_LABELS.map(b=>details.filter(x=>x.expected===a&&x.label===b).length)),details};}
export function compareContext(){const full=trainContext(),baseline=trainContext({history:false});return {full,baseline,withHistory:evaluateContext(full),withoutHistory:evaluateContext(baseline)};}
