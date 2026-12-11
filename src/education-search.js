import {localEmbeddings,denseCosine} from './word-embeddings.js';
import {semanticEligibility,semanticThreshold} from './semantic-memory.js';
export function canonical(text){return text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\b(?:oq|o q)\b/g,'o que').replace(/\bpq\b/g,'por que').replace(/\bvc\b/g,'voce').replace(/\bpra\b/g,'para').replace(/\b(?:placa de video|placa grafica)\b/g,'gpu').replace(/\bprocessador central\b/g,'cpu').replace(/[?!.,;:]+$/g,'').replace(/\s+/g,' ').trim();}
export function createEducationSearch(rows,{modelFactory=localEmbeddings}={}){
 const aliases=new Map(),cache=new Map();let index=[],model,cursor=0;const candidates=rows.filter(r=>r.task==='question_answer'&&typeof r.answer==='string'&&!r.reasoning&&!/\d|[=<>+*/]/.test(r.text));
 function indexStep(limit=32){if(!Number.isInteger(limit)||limit<1||limit>2000)throw Error('Lote inválido');if(cursor>=candidates.length)return true;model??=modelFactory();const end=Math.min(cursor+limit,candidates.length);while(cursor<end){const row=candidates[cursor];index.push({row,v:model.vectorize(canonical(row.text))});cursor++;}return cursor===candidates.length;}

 const eligible=rows.filter(r=>r.task==='question_answer');
 for(const row of eligible){const key=canonical(row.text);const bucket=aliases.get(key)||[];bucket.push(row);aliases.set(key,bucket);}
 function search(query){if(typeof query!=='string'||!query.trim()||query.length>500||/[\r\n;]/.test(query))return {method:'none',matches:[]};
 const key=canonical(query);if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return structuredClone(value);}
 const exact=aliases.get(key)||[];let result={method:'none',matches:[]};
 if(exact.length===1)result={method:'alias',matches:exact};
 else if(exact.length>1)result={method:'related',matches:exact.slice(0,3)};
 else if(!/\d|[=<>+*/]|\b(?:nao|sem|exceto|nunca)\b/.test(key)){
 model??=modelFactory();const q=model.vectorize(key);
 if(semanticEligibility(q)){
 while(!indexStep(128)){}
 const ranked=index.filter(x=>x.v.coverage>=.30&&x.v.known.length>=2).map(x=>({row:x.row,score:denseCosine(q.vector,x.v.vector)})).filter(x=>x.score>=Math.max(.65,semanticThreshold())).sort((a,b)=>b.score-a.score||a.row.id.localeCompare(b.row.id)).slice(0,3);
 if(ranked.length)result={method:'related',matches:ranked.map(x=>({...x.row,similarity:x.score})),coverage:q.coverage};
 }}
 cache.set(key,structuredClone(result));if(cache.size>128)cache.delete(cache.keys().next().value);return structuredClone(result);
 }
 return {search,indexStep,stats:()=>({indexed:cursor,total:candidates.length,cacheEntries:cache.size}),clear:()=>{cache.clear();index=[];cursor=0;model=undefined;}};
}
