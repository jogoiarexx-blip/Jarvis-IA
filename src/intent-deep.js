// CP56: local two-hidden-layer MLP, trained from random initialization.
import {LABELS,TRAIN,HOLDOUT,LEGACY_HOLDOUT} from './intent-v2-data.js';
import {features,words,validateExamples,trainIntent as trainBaseline,evaluateIntent as evaluateBaseline} from './intent-v2.js';
import {unsafeAction} from './portuguese.js';
import {SCHOOL_TRAIN,SCHOOL_CAUTION} from './intent-school-data.js';
import {ROUND3_TRAIN} from './intent-school-round3-data.js';
import {CONTRAST} from './intent-cp03-data.js';
export const CP03_TRAIN=Object.freeze([...SCHOOL_TRAIN,...SCHOOL_CAUTION,...ROUND3_TRAIN,...CONTRAST]);
const curriculumKeys=new Set(CP03_TRAIN.map(r=>words(r.text).join(' ')));
function trainingRows(version,examples){
 return version===2?[...TRAIN,...CP03_TRAIN,...examples]:[...TRAIN,...examples];
}
export const DEEP_KEY='jarvis-intent-deep-v1';
export const LAYERS=Object.freeze([512,48,24,8]);
const [I,A,B,O]=LAYERS,ab=I*A,bw=ab+A,bb=bw+A*B,ow=bb+B,ob=ow+B*O;
export const PARAMETERS=ob+O;
const stop=new Set('a o as os de do da das dos e em um uma para por com que se no na nos nas ao ou este esta isto me pode quero'.split(' '));
const rng=seed=>{let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};};
const clock=()=>typeof performance!=='undefined'?performance.now():Date.now();
export const CHALLENGE=Object.freeze([
 ['converta o mapa em png','convert'],['quero ler as letras da imagem do painel','text'],['audite os scripts javascript do projeto','audit'],['encontre arquivos iguais no zip','duplicates'],['liste os arquivos grandes do pacote','inventory'],['inspecione as animacoes do modelo glb','analyze'],['identifique os cortes do video','scenes'],
 ['qual o preco do arquivo pdf','unknown'],['explique como programar um shader','unknown'],['publique o arquivo na main','unknown'],['apague os arquivos repetidos','unknown'],['crie uma textura nova','unknown'],['nao converta o arquivo em png','unknown'],['qual a historia do jogo','unknown'],['execute o codigo do projeto','unknown'],['converta para png ou jpeg','unknown']
].map(([text,label])=>Object.freeze({text,label})));
const reserved=new Set(CHALLENGE.map(x=>words(x.text).join(' ')));
function examplesOf(a,version){
 if(version!==1&&version!==2)throw Error('Versão CP56 inválida');
 const e=validateExamples(a);
 if(version===2&&e.some(x=>curriculumKeys.has(words(x.text).join(' '))))throw Error('Exemplo repetido no currículo CP03. Use o treino clássico para manter esse exemplo.');
 if(e.some(x=>reserved.has(words(x.text).join(' '))))throw Error('Exemplo reservado à avaliação CP56');return e;}
export const emptyDeep=()=>({version:1,examples:[],weights:null});
export function validateDeep(s){if(!s)throw Error('Versão CP56 inválida');const examples=examplesOf(s.examples,s.version);let weights=null;if(s.weights!==null){if(!Array.isArray(s.weights)||s.weights.length!==PARAMETERS||s.weights.some(x=>!Number.isFinite(x)||Math.abs(x)>100))throw Error('Pesos CP56 inválidos');weights=s.weights.slice();}return {version:s.version,examples,weights};}
function init(seed){const r=rng(seed),w=new Float64Array(PARAMETERS);for(const [start,end,scale] of [[0,ab,.25],[bw,bb,Math.sqrt(6/(A+B))],[ow,ob,Math.sqrt(6/(B+O))]])for(let i=start;i<end;i++)w[i]=(2*r()-1)*scale;return w;}
function buffers(){return {a:new Float64Array(A),b:new Float64Array(B),p:new Float64Array(O)};}
function forward(w,x,z=buffers()){
 const {a,b,p}=z;
 for(let j=0;j<A;j++){let v=w[ab+j];for(let k=0;k<x.length;k++){const [i,q]=x[k];v+=w[j*I+i]*q;}a[j]=Math.tanh(v);}
 for(let j=0;j<B;j++){let v=w[bb+j];for(let k=0;k<A;k++)v+=w[bw+j*A+k]*a[k];b[j]=Math.tanh(v);}
 let max=-Infinity;for(let j=0;j<O;j++){let v=w[ob+j];for(let k=0;k<B;k++)v+=w[ow+j*B+k]*b[k];p[j]=v;max=Math.max(max,v);}
 let sum=0;for(let j=0;j<O;j++){p[j]=Math.exp(p[j]-max);sum+=p[j];}for(let j=0;j<O;j++)p[j]/=sum;return z;
}
export function trainDeep(examples=[],{epochs=100,seed=37,version=1}={}){
 examples=examplesOf(examples,version);if(!Number.isInteger(epochs)||epochs<1||epochs>120||!Number.isInteger(seed))throw Error('Treino inválido');
 const rows=trainingRows(version,examples).map(r=>({x:features(r.text),y:LABELS.indexOf(r.label)})),w=init(seed),r=rng(seed+1),order=rows.map((_,i)=>i),da=new Float64Array(A),db=new Float64Array(B),z=buffers();let loss=0;const curve=[];
 for(let e=0;e<epochs;e++){
 for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 loss=0;const rate=.10*(1-.70*e/epochs);
 for(const i of order){const {x,y}=rows[i],{a,b,p}=forward(w,x,z);loss-=Math.log(Math.max(1e-12,p[y]));p[y]-=1;
 for(let j=0;j<B;j++){let v=0;for(let k=0;k<O;k++)v+=p[k]*w[ow+k*B+j];db[j]=v*(1-b[j]*b[j]);}
 for(let j=0;j<A;j++){let v=0;for(let k=0;k<B;k++)v+=db[k]*w[bw+k*A+j];da[j]=v*(1-a[j]*a[j]);}
 // Backpropagation uses the pre-update weights.
 for(let k=0;k<O;k++){for(let j=0;j<B;j++)w[ow+k*B+j]-=rate*p[k]*b[j];w[ob+k]-=rate*p[k];}
 for(let k=0;k<B;k++){for(let j=0;j<A;j++)w[bw+k*A+j]-=rate*db[k]*a[j];w[bb+k]-=rate*db[k];}
 for(let j=0;j<A;j++){for(const [i,v] of x)w[j*I+i]-=rate*da[j]*v;w[ab+j]-=rate*da[j];}}
 if((e+1)%10===0||e===0||e===epochs-1)curve.push({epoch:e+1,loss:loss/rows.length});
 }
 return {state:validateDeep({version,examples,weights:Array.from(w)}),loss:loss/rows.length,curve,trainCount:rows.length,epochs};
}
const knownWords=s=>new Set(trainingRows(s.version,s.examples).flatMap(r=>words(r.text)).filter(t=>!stop.has(t)));
function classify(state,text,known){
 if(!state.weights)return {label:null,top:null,score:0,margin:0,coverage:0,reason:'Rede CP56 não treinada'};
 const p=forward(state.weights,features(text)).p,rank=LABELS.map((label,i)=>({label,score:p[i]})).sort((a,b)=>b.score-a.score),top=rank[0],margin=top.score-rank[1].score;
 const ts=words(text).filter(t=>!stop.has(t)),coverage=ts.length?ts.filter(t=>known.has(t)).length/ts.length:0;
 const label=top.label!=='unknown'&&top.score>=.60&&margin>=.20&&coverage>=.30?top.label:null;
 return {label,top:top.label,score:top.score,margin,coverage,reason:label?'sugestão neural':'intenção desconhecida ou incerta'};
}
export function predictDeep(s,text){s=validateDeep(s);if(typeof text!=='string'||text.length>500)throw Error('Comando inválido');return classify(s,text,knownWords(s));}
export function evaluateDeep(s,rows=HOLDOUT){s=validateDeep(s);const vocabulary=knownWords(s),details=rows.map(x=>{const p=classify(s,x.text,vocabulary);return {expected:x.label,predicted:p.label??'unknown',top:p.top};}),correct=details.filter(x=>x.expected===x.predicted).length;
 return {total:details.length,correct,accuracy:correct/details.length,wrongAccepted:details.filter(x=>x.predicted!=='unknown'&&x.predicted!==x.expected).length,knownRejected:details.filter(x=>x.expected!=='unknown'&&x.predicted==='unknown').length,unknown:details.filter(x=>x.expected==='unknown').length,unknownRejected:details.filter(x=>x.expected==='unknown'&&x.predicted==='unknown').length,details};}
const compact=({details,...r})=>r;
export function activationGate(s){
 const technical=evaluateDeep(s,HOLDOUT),legacy=evaluateDeep(s,LEGACY_HOLDOUT),challenge=evaluateDeep(s,CHALLENGE);
 const checks={technical:technical.correct>=45,legacy:legacy.correct>=30,technicalErrors:technical.wrongAccepted<=3,challenge:challenge.correct>=11,challengeErrors:challenge.wrongAccepted<=3};
 return {ok:Object.values(checks).every(Boolean),checks,technical:compact(technical),legacy:compact(legacy),challenge:compact(challenge)};
}
export function compareDeep(candidate,baseline){
 candidate=validateDeep(candidate);if(!candidate.weights)throw Error('Treine primeiro');
 const start=clock(),b=baseline||trainBaseline(candidate.examples).state,baselineTrainMs=baseline?null:clock()-start;
 if(JSON.stringify(b.examples)!==JSON.stringify(candidate.examples))throw Error('Compare com os mesmos exemplos');
 const result={baselineTrainMs,gate:activationGate(candidate),sets:{}};
 for(const [name,rows] of [['technical',HOLDOUT],['legacy',LEGACY_HOLDOUT],['challenge',CHALLENGE]])result.sets[name]={baseline:compact(evaluateBaseline(b,rows)),deep:compact(evaluateDeep(candidate,rows))};
 const vocab=knownWords(candidate),t=clock();for(let i=0;i<100;i++)classify(candidate,HOLDOUT[i%HOLDOUT.length].text,vocab);result.deepMeanMs=(clock()-t)/100;
 result.note=candidate.version===2?
 'CP56 com 392 exemplos fixos e CP44 com 192. Mesmos exemplos pessoais. A comparação inclui a diferença de treino. Avaliação autoral de intenções.':
 'Corpora autorais de desenvolvimento; mesmos exemplos e limiares. Não mede linguagem livre; tempo de inferência exclui validação e montagem do vocabulário.';return result;
}
export const emptyDeepBundle=()=>({enabled:false,model:emptyDeep()});
export function validateDeepBundle(b){if(!b||typeof b.enabled!=='boolean')throw Error('Estado CP56 inválido');const model=validateDeep(b.model);if(b.enabled&&(!model.weights||!activationGate(model).ok))throw Error('Rede não atende aos critérios CP56');return {enabled:b.enabled,model};}
export function safeDeepPrediction(s,text){if(unsafeAction(text)||/[;:\r\n?]/.test(text))return {label:null,top:null,score:0,margin:0,coverage:0,reason:'Pedido não elegível para sugestão neural'};return predictDeep(s,text);}
