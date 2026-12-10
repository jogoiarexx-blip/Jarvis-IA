// CP59: single-head scaled dot-product cross-attention, locally trained Q/K/V.
import {localEmbeddings,denseCosine,embeddingTokens} from './word-embeddings.js';
import {attentionCorpus} from './attention-data.js';
export const INPUT=66,KEY=12,VALUE=66,MAX_WORDS=24;
const Q=0,K=INPUT*KEY,V=K+INPUT*KEY;
export const PARAMETERS=V+INPUT*VALUE;
const SCALE=1/Math.sqrt(KEY),AUX=.2;
const clock=()=>typeof performance!=='undefined'?performance.now():Date.now();
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
export function initialWeights(seed=59){if(!Number.isInteger(seed))throw Error('Semente inválida');const r=rng(seed),w=new Float64Array(PARAMETERS);for(let i=0;i<V;i++)w[i]=.35*(2*r()-1);for(let i=V;i<w.length;i++)w[i]=.02*(2*r()-1);for(let i=0;i<INPUT;i++)w[V+i*INPUT+i]+=.8;return w;}
function project(w,off,n,x){const out=new Float64Array(n);for(let j=0;j<n;j++)for(let i=0;i<INPUT;i++)out[j]+=w[off+j*INPUT+i]*x[i];return out;}
function prepare(query,words){
 if(typeof query!=='string'||!query.trim()||query.length>500||!Array.isArray(words)||words.length<2||words.length>MAX_WORDS||words.some(x=>typeof x!=='string'||!x.trim()||x.length>80))throw Error('Informe consulta e 2 a 24 palavras candidatas.');
 const m=localEmbeddings();if(m.info.dimensions!==INPUT)throw Error('Dimensão de embeddings incompatível');
 const q=m.vectorize(query),x=words.map(t=>m.word(t));
 return {q:q.vector,known:q.known,coverage:q.coverage,x,words:words.slice()};
}
function forward(w,row){
 const q=project(w,Q,KEY,row.q),keys=row.x.map(x=>x?project(w,K,KEY,x):null),values=row.x.map(x=>x?project(w,V,VALUE,x):null);
 const logits=keys.map(k=>k?k.reduce((s,v,i)=>s+v*q[i],0)*SCALE:-Infinity);
 const max=Math.max(...logits);if(!Number.isFinite(max))throw Error('Nenhuma palavra conhecida.');
 const p=logits.map(x=>Math.exp(x-max)),sum=p.reduce((a,b)=>a+b,0);for(let j=0;j<p.length;j++)p[j]/=sum;
 const output=new Float64Array(VALUE);for(let j=0;j<p.length;j++)if(values[j])for(let i=0;i<VALUE;i++)output[i]+=p[j]*values[j][i];
 return {q,keys,values,p,output};
}
// Cross-entropy of target attention + auxiliary reconstruction of target embedding.
// Gradients for Q, K and V computed before any weight update.
function objective(w,row,target,grad){
 const f=forward(w,row),goal=row.x[target];if(!goal)throw Error('Alvo desconhecido');
 let loss=-Math.log(Math.max(1e-15,f.p[target])),dy=new Float64Array(VALUE);
 for(let i=0;i<VALUE;i++){const d=f.output[i]-goal[i];loss+=AUX*.5*d*d;dy[i]=AUX*d;}
 if(!grad)return loss;
 const da=f.values.map(v=>v?v.reduce((s,x,i)=>s+x*dy[i],0):0),mean=da.reduce((s,x,j)=>s+x*f.p[j],0);
 const dq=new Float64Array(KEY);
 for(let j=0;j<row.x.length;j++){const x=row.x[j];if(!x)continue;
 const ds=(f.p[j]-(j===target?1:0)+f.p[j]*(da[j]-mean))*SCALE;
 for(let k=0;k<KEY;k++){dq[k]+=ds*f.keys[j][k];const dk=ds*f.q[k];for(let i=0;i<INPUT;i++)grad[K+k*INPUT+i]+=dk*x[i];}
 for(let k=0;k<VALUE;k++){const dv=f.p[j]*dy[k];for(let i=0;i<INPUT;i++)grad[V+k*INPUT+i]+=dv*x[i];}
 }
 for(let k=0;k<KEY;k++)for(let i=0;i<INPUT;i++)grad[Q+k*INPUT+i]+=dq[k]*row.q[i];
 return loss;
}
function valid(model){if(!model||model.version!==1||!Array.isArray(model.weights)||model.weights.length!==PARAMETERS||model.weights.some(x=>!Number.isFinite(x)||Math.abs(x)>100))throw Error('Pesos CP59 inválidos');}
export function trainAttention({epochs=65,seed=59}={}){
 if(!Number.isInteger(epochs)||epochs<1||epochs>100||!Number.isInteger(seed))throw Error('Treino inválido');
 const {train}=attentionCorpus(),rows=train.map(r=>({row:prepare(r.query,r.words),target:r.target})),w=initialWeights(seed),grad=new Float64Array(PARAMETERS),r=rng(seed+1),order=rows.map((_,i)=>i),curve=[];
 for(let e=0;e<epochs;e++){for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]];}let loss=0;const lr=.12*(1-.7*e/epochs);
 for(const i of order){grad.fill(0);loss+=objective(w,rows[i].row,rows[i].target,grad);let norm=0;for(const g of grad)norm+=g*g;const step=lr/Math.max(1,Math.sqrt(norm)/5);for(let k=0;k<w.length;k++)w[k]-=step*grad[k];}
 if(e===0||e===epochs-1||(e+1)%10===0)curve.push({epoch:e+1,loss:loss/rows.length});}
 const model={version:1,weights:Array.from(w),curve,examples:rows.length};valid(model);return model;
}
export function inspectAttention(model,query,words){
 valid(model);const row=prepare(query,words);
 if(!row.known.length||row.x.filter(Boolean).length<2)return {status:'insuficiente',known:row.known,coverage:row.coverage,weights:[],output:[],reason:'Consulta sem termos conhecidos ou menos de duas candidatas conhecidas.'};
 const f=forward(model.weights,row),weights=words.map((word,i)=>({word,index:i,masked:!row.x[i],weight:f.p[i],cosine:row.x[i]?denseCosine(row.q,row.x[i]):null})),rank=weights.filter(x=>!x.masked).sort((a,b)=>b.weight-a.weight||a.index-b.index);
 return {status:'experimental',known:row.known,coverage:row.coverage,weights,top:rank[0].index,output:Array.from(f.output),note:'Peso de atenção não é probabilidade de verdade nem justificativa de ação.'};
}
export function evaluateAttention(model){
 valid(model);const {holdout}=attentionCorpus(),details=holdout.map(r=>{const row=prepare(r.query,r.words),f=forward(model.weights,row),scores=row.x.map(x=>x?denseCosine(row.q,x):-Infinity),best=scores.indexOf(Math.max(...scores)),top=f.p.indexOf(Math.max(...f.p));return {id:r.id,query:r.query,words:r.words,target:r.target,attention:top,cosine:best,targetWeight:f.p[r.target]};});
 return {total:details.length,attention:details.filter(x=>x.attention===x.target).length,cosine:details.filter(x=>x.cosine===x.target).length,uniformExpected:details.length/4,meanTargetWeight:details.reduce((s,x)=>s+x.targetWeight,0)/details.length,details};
}
export function gradientCheck(){
 const {train}=attentionCorpus(),r=train[0],row=prepare(r.query,r.words),w=initialWeights(),g=new Float64Array(PARAMETERS);objective(w,row,r.target,g);
 // Check the largest nonzero gradient within each matrix, avoiding trivial all-zero coordinates.
 const groups=[[Q,K],[K,V],[V,PARAMETERS]],checks=[];
 for(const [a,b] of groups){let i=a;for(let j=a+1;j<b;j++)if(Math.abs(g[j])>Math.abs(g[i]))i=j;const old=w[i],eps=1e-5;w[i]=old+eps;const plus=objective(w,row,r.target);w[i]=old-eps;const minus=objective(w,row,r.target);w[i]=old;const numeric=(plus-minus)/(2*eps);checks.push({matrix:a===Q?'Q':a===K?'K':'V',analytic:g[i],numeric,error:Math.abs(g[i]-numeric)});}
 return checks;
}
export function benchmarkAttention(){const start=clock(),model=trainAttention(),ms=clock()-start;return {model,trainingMs:ms,evaluation:evaluateAttention(model),gradient:gradientCheck()};}
