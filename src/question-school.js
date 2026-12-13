// Small supervised softmax classifier of question forms, not a text generator.
import {QUESTION_TRAIN,QUESTION_TEST} from './question-school-data.js';
import {listTechnical} from './technical-library.js';
import {unsafeAction} from './portuguese.js';
const labels=['normal','practice','limits','sources','unknown'];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function terms(s){const a=norm(s).split(' ').filter(Boolean),r=new Set(a.map(x=>'w:'+x));for(let i=1;i<a.length;i++)r.add('b:'+a[i-1]+' '+a[i]);return [...r];}
function train(){
 const vocab=new Map();for(const r of QUESTION_TRAIN)for(const t of terms(r.prefix))if(!vocab.has(t))vocab.set(t,vocab.size);
 const d=vocab.size+1,w=new Float64Array(d*labels.length);
 const vector=s=>[0,...terms(s).filter(t=>vocab.has(t)).map(t=>vocab.get(t)+1)];
 function probs(x){const p=labels.map((_,k)=>x.reduce((v,i)=>v+w[k*d+i],0)),m=Math.max(...p),e=p.map(v=>Math.exp(v-m)),sum=e.reduce((a,b)=>a+b,0);return e.map(v=>v/sum);}
 const rows=QUESTION_TRAIN.map(r=>({x:vector(r.prefix),y:labels.indexOf(r.mode)}));
 for(let epoch=0;epoch<160;epoch++)for(const {x,y} of rows){const p=probs(x),rate=.08*(1-.65*epoch/160);for(let k=0;k<labels.length;k++)for(const i of x)w[k*d+i]-=rate*(p[k]-Number(k===y));}
 return {parameters:w.length,predict(prefix){const x=vector(prefix),p=probs(x),rank=labels.map((mode,i)=>({mode,score:p[i]})).sort((a,b)=>b.score-a.score),top=rank[0];return {mode:x.length>1&&top.score>=.70&&top.score-rank[1].score>=.20?top.mode:'unknown',score:top.score,margin:top.score-rank[1].score};}};
}
let model;
function get(){return model??=train();}
export function evaluateQuestionSchool(){
 const m=get(),rows=QUESTION_TEST.map(r=>({...r,predicted:m.predict(r.prefix).mode}));return {parameters:m.parameters,epochs:160,training:QUESTION_TRAIN.length,total:rows.length,correct:rows.filter(r=>r.mode===r.predicted).length,wrongAccepted:rows.filter(r=>r.predicted!=='unknown'&&r.mode!==r.predicted).length,rows,warning:'Avaliação autoral de formas de pergunta, não linguagem livre.'};
}
// Require an exact, unique concept suffix and explicit read-only question shape.
export function schoolQuestion(input){
 if(typeof input!=='string'||input.length>240||/[;:\r\n]/.test(input)||unsafeAction(input))return null;
 const raw=input.trim().replace(/^(?:jarvis|jarves)[, ]+/i,'').replace(/[.!?]+$/,'').trim();
 if(/[?!]/.test(raw))return null;
 const q=norm(raw);
 if(!/^(?:o que|oq|o q|qual|quais|me explica|me explique|me fala|me conta|me da|me de|me mostre|como|pra que|para que|onde)\b/.test(q))return null;
 const matches=[];
 for(const n of listTechnical())for(const a of new Set([n.title,...n.aliases].map(norm)))if(q.endsWith(' '+a)){const prefix=q.slice(0,-a.length).trim();matches.push({id:n.id,title:n.title,alias:a,prefix});}
 matches.sort((a,b)=>b.alias.length-a.alias.length);
 const best=matches[0];if(!best||matches.some(x=>x.alias.length===best.alias.length&&x.id!==best.id))return null;
 // Reject extra subject words/compound questions; model sees only a short form.
 if(best.prefix.split(' ').length>8||/\b(?:ou|depois|tambem|isso|aquilo)\b/.test(best.prefix))return null;
 const p=get().predict(best.prefix);
 if(p.mode==='unknown')return null;
 // Do not reinterpret a definition as an action. Mode-specific lexical cue must agree.
 const guards={
 normal:/^(?:o que e|oq e|o q e|(?:o que|oq|o q) significa|qual (?:e )?o significado de|qual (?:e )?a funcao de|me explica|me explique|me fala sobre|me conta sobre|como funciona|pra que serve|para que serve|pra que e usado)$/,
 practice:/^(?:como (?:posso )?(?:usar|aplicar|utilizar)(?: na pratica)?|como aproveito|como trabalhar com|como coloco em pratica|me (?:da|de|mostre) um exemplo(?: pratico)? de|qual (?:e )?a aplicacao de)$/,
 limits:/^(?:quais (?:sao )?(?:os limites|as limitacoes|as desvantagens|os riscos|os problemas) de|qual (?:e )?(?:o limite|a desvantagem) de|o que pode dar errado com)$/,
 sources:/^(?:onde (?:posso )?(?:estudar|aprender sobre|encontrar documentacao de|acho documentacao de|leio sobre|consultar referencias de)|quais (?:sao )?(?:as fontes (?:sobre|de)|as referencias de)|qual a documentacao de|me mostre fontes sobre)$/
 };
 if(!guards[p.mode].test(best.prefix))return null;
 return {query:best.alias,mode:p.mode,concept:best.id,prediction:p,warning:'Seleção de conteúdo local; não executa ações.'};
}
