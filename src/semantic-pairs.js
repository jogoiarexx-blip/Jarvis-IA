// Supervised small MLP for read-only suggestions of related reviewed questions.
import {PAIR_TRAIN,PAIR_TEST,PAIR_CONTRAST,PAIR_FRESH} from './semantic-pair-data.js';
import {localEmbeddings,denseCosine} from './word-embeddings.js';
import {listTechnical} from './technical-library.js';
import {unsafeAction} from './portuguese.js';
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[.!?]+$/,'').trim();
const tok=s=>new Set(fold(s).match(/[a-z0-9]+/g)||[]);
const overlap=(a,b)=>[...a].filter(x=>b.has(x)).length/Math.max(1,new Set([...a,...b]).size);
function frame(s){
 if(typeof s!=='string'||!s.trim()||s.length>500||/[;:\r\n]/.test(s)||unsafeAction(s))return null;
 const q=fold(s);if(/[?!]/.test(q))return null;
 const patterns=[['definition',/^(?:o que|oq|o q) (?:e|significa) (.+)$|^qual (?:e )?o significado de (.+)$/],['practice',/^como (?:posso )?(?:usar|aplicar|utilizar) (.+)$/],['purpose',/^(?:pra|para) que serve (.+)$/],['limits',/^quais (?:sao )?(?:os limites|as limitacoes) de (.+)$/],['risks',/^quais (?:sao )?os riscos de (.+)$/]];
 for(const [mode,re] of patterns){const m=q.match(re);if(m){const subject=m[1]||m[2];if(!/^[a-z0-9][a-z0-9 -]*$/.test(subject)||/\b(?:e|ou|meu|minha|nosso|nossa|isso|aquilo|agora|depois|como)\b/.test(subject))return null;return {mode,subject};}}
 return null;
}
let aliasIndex;
function alias(s){if(!aliasIndex){aliasIndex=new Map();for(const n of listTechnical())for(const a of [n.title,...n.aliases]){const k=fold(a);if(!aliasIndex.has(k))aliasIndex.set(k,n.id);else if(aliasIndex.get(k)!==n.id)aliasIndex.set(k,null);}}return aliasIndex.get(s)||null;}
// Qualifiers change meaning even when the local library groups them under one topic.
function specificity(s){
 const types=[['shader-vertex',/\b(?:vertex shader|shader de vertice)\b/],['shader-fragment',/\b(?:fragment shader|shader de fragmento)\b/],['culling-frustum',/\bfrustum culling\b/],['culling-occlusion',/\bocclusion culling\b/],['dedicated',/\b(?:dedicad[oa]s?)\b/],['integrated',/\b(?:integrad[oa]s?)\b/],['shared',/\b(?:compartilhad[oa]s?)\b/],['compressed',/\b(?:comprimid[oa]s?)\b/],['compiled',/\b(?:compilad[oa]s?)\b/],['glb',/\bglb\b/],['gltf',/\bgltf\b/]];
 return types.filter(([,re])=>re.test(s)).map(([id])=>id).join('|');
}
function features(a,b){
 const x=frame(a),y=frame(b),same=!!x&&!!y&&x.mode===y.mode;
 const sa=x?.subject||fold(a),sb=y?.subject||fold(b),ia=alias(sa),ib=alias(sb);
 const v=localEmbeddings(),va=v.vectorize(sa),vb=v.vectorize(sb);
 const digits=s=>(s.match(/\d+/g)||[]).join('|');
 const ta=tok(sa),tb=tok(sb),specificMismatch=specificity(sa)!==specificity(sb),containment=ta.size!==tb.size&&([...ta].every(t=>tb.has(t))||[...tb].every(t=>ta.has(t)));
 return {eligible:same&&digits(sa)===digits(sb),specificMismatch,x:[Number(same),overlap(tok(sa),tok(sb)),denseCosine(va.vector,vb.vector),Math.min(va.coverage,vb.coverage),Number(!!ia&&ia===ib),Number(!!ia&&!!ib&&ia!==ib),Number(digits(sa)===digits(sb)),Number(sa===sb),Number(specificMismatch),Number(containment)]};
}
const D=10,H=8,PARAMETERS=D*H+H+H+1;
const rng=seed=>{let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};};
function forward(w,x){const h=Array.from({length:H},(_,j)=>Math.tanh(w[D*H+j]+x.reduce((v,a,i)=>v+w[j*D+i]*a,0)));const p=1/(1+Math.exp(-(w.at(-1)+h.reduce((v,a,i)=>v+w[D*H+H+i]*a,0))));return {h,p};}
export function trainSemanticPairs({contrast=true}={}){
 semanticPairCurriculum();
 const r=rng(64),w=Array.from({length:PARAMETERS},()=>.3*(2*r()-1)),rows=(contrast?[...PAIR_TRAIN,...PAIR_CONTRAST]:PAIR_TRAIN).map(a=>({...features(a.a,a.b),y:Number(a.equivalent)}));
 for(let e=0;e<180;e++)for(const {x,y} of rows){const {h,p}=forward(w,x),err=p-y,rate=.08*(1-.6*e/180),dh=h.map((a,i)=>err*w[D*H+H+i]*(1-a*a));for(let j=0;j<H;j++){w[D*H+H+j]-=rate*err*h[j];w[D*H+j]-=rate*dh[j];for(let i=0;i<D;i++)w[j*D+i]-=rate*dh[j]*x[i];}w[w.length-1]-=rate*err;}
 return {weights:w,parameters:PARAMETERS,epochs:180,training:rows.length};
}
export function compareSemanticPair(model,a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length>500||b.length>500||!a.trim()||!b.trim()||!model||!Array.isArray(model.weights)||model.weights.length!==PARAMETERS||model.weights.some(x=>!Number.isFinite(x)))throw Error('Entrada ou modelo inválido');
 const f=features(a,b),score=forward(model.weights,f.x).p;
 return {score,suggested:f.eligible&&!f.specificMismatch&&score>=.8,neuralSuggested:f.eligible&&score>=.8,specificMismatch:f.specificMismatch,baseline:f.eligible&&f.x[1]>=.8,warning:'Sugestão de equivalência experimental; não substitui respostas nem autoriza ações.'};
}
export function evaluateSemanticPairs(model=trainSemanticPairs(),cases=PAIR_FRESH){
 const rows=cases.map(r=>({...r,...compareSemanticPair(model,r.a,r.b)}));
 const metrics=k=>({correct:rows.filter(r=>r[k]===r.equivalent).length,falsePositive:rows.filter(r=>r[k]&&!r.equivalent).length,missed:rows.filter(r=>!r[k]&&r.equivalent).length});
 return {parameters:model.parameters,epochs:model.epochs,training:model.training,total:rows.length,baseline:metrics('baseline'),candidate:metrics('suggested'),neuralOnly:metrics('neuralSuggested'),rows,note:'Avaliação autoral de pares, não independente; nenhuma recuperação automática.'};
}

export function semanticPairCurriculum(){
 const key=r=>[r.a,r.b].map(s=>fold(s).replace(/\s+/g,' ')).sort().join('|');
 const train=[...PAIR_TRAIN,...PAIR_CONTRAST],development=PAIR_TEST,fresh=PAIR_FRESH,seen=new Set();
 for(const r of [...train,...development,...fresh]){const k=key(r);if(seen.has(k))throw Error('Par repetido entre conjuntos: '+k);seen.add(k);}
 return {train:train.length,development:development.length,fresh:fresh.length};
}
