// CP57 — local distributional word embeddings (positive PMI over note contexts).
// Not a neural language model. No pretrained weights, network or private inputs.
import {listTechnical,searchTechnical} from './technical-library.js';
const stop=new Set('a o as os um uma uns umas de do da dos das em no na nos nas ao aos e ou com sem por para pra que qual quais como se sobre isso isto ele ela meu minha seu sua nosso nossa voce vc me te mais menos muito muita ser sao esta estao tem ter pode podem deve devem foi seja ate entre usar uso usado usa utilizados utilizar aplicação aplicacao teste testes compare medir avalie informe explique explica quero saber jogo projeto conceito'.split(' '));
export function embeddingTokens(text){
 if(typeof text!=='string'||text.length>12000)return [];
 return (text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)||[]).filter(t=>t.length>=2&&t.length<=40&&!stop.has(t)&&!/^\d+$/.test(t)).slice(0,512);
}
const normalize=v=>{let sum=0;for(const x of v)sum+=x*x;const n=Math.sqrt(sum);if(n)for(let i=0;i<v.length;i++)v[i]/=n;return v;};
export function denseCosine(a,b){if(!a||!b||a.length!==b.length)return 0;let ab=0,aa=0,bb=0;for(let i=0;i<a.length;i++){ab+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i];}return aa&&bb?Math.max(-1,Math.min(1,ab/Math.sqrt(aa*bb))):0;}
// Store only nonzero Float32 values and their dimension indices when smaller.
// Dense fallback avoids expanding vectors with many nonzero coordinates.
function packVector(v,compact){
 if(!compact)return {dense:v,bytes:v.byteLength};
 let count=0;for(const x of v)if(x!==0)count++;
 if(count*5>=v.byteLength)return {dense:v,bytes:v.byteLength};
 const indices=new Uint8Array(count),values=new Float32Array(count);let k=0;
 for(let i=0;i<v.length;i++)if(v[i]!==0){indices[k]=i;values[k++]=v[i];}
 return {indices,values,bytes:indices.byteLength+values.byteLength};
}
function unpackVector(v,dimensions){if(v.dense)return v.dense.slice();const out=new Float32Array(dimensions);for(let k=0;k<v.indices.length;k++)out[v.indices[k]]=v.values[k];return out;}
function accumulate(target,v,w){if(v.dense){for(let j=0;j<target.length;j++)target[j]+=w*v.dense[j];}else for(let k=0;k<v.indices.length;k++)target[v.indices[k]]+=w*v.values[k];}
function packedCosine(a,b){
 if(a.dense&&b.dense)return denseCosine(a.dense,b.dense);
 let aa=0,bb=0,ab=0;
 const av=a.dense||a.values,bv=b.dense||b.values;
 for(const x of av)aa+=x*x;for(const x of bv)bb+=x*x;
 if(a.dense){for(let j=0;j<b.indices.length;j++)ab+=a.dense[b.indices[j]]*b.values[j];}
 else if(b.dense){for(let i=0;i<a.indices.length;i++)ab+=a.values[i]*b.dense[a.indices[i]];}
 else{let i=0,j=0;while(i<a.indices.length&&j<b.indices.length){const x=a.indices[i],y=b.indices[j];if(x===y){ab+=a.values[i++]*b.values[j++];}else if(x<y)i++;else j++;}}
 return aa&&bb?Math.max(-1,Math.min(1,ab/Math.sqrt(aa*bb))):0;
}
export function trainEmbeddings(notes=listTechnical(),{compact=true}={}){
 if(!Array.isArray(notes)||notes.length<2||notes.length>200)throw Error('Corpus de 2 a 200 notas necessário.');
 const seen=new Set(),docs=[],freq=new Map();let total=0;
 for(const note of notes){if(!note||typeof note.id!=='string'||seen.has(note.id)||typeof note.title!=='string'||!Array.isArray(note.aliases))throw Error('Nota inválida ou repetida');seen.add(note.id);
 const ts=embeddingTokens([note.title,...note.aliases,note.definition,note.practice,note.limit].join(' ')),counts=new Map();
 for(const t of ts){counts.set(t,(counts.get(t)||0)+1);freq.set(t,(freq.get(t)||0)+1);total++;}
 docs.push({id:note.id,title:note.title,category:note.category,counts,length:ts.length});}
 if(!total||freq.size>12000)throw Error('Vocabulário inválido ou excessivo');
 // Each dimension is one corpus context; positive pointwise mutual information
 // estimates association from observed token/context counts. Float32 vectors are unit normalized.
 const dimensions=docs.length,vectors=new Map(),idf=new Map();
 for(const [t,n] of freq){const v=new Float32Array(dimensions);let df=0;for(let j=0;j<dimensions;j++){const c=docs[j].counts.get(t)||0;if(c){df++;v[j]=Math.max(0,Math.log(c*total/(n*docs[j].length)));}}vectors.set(t,packVector(normalize(v),compact));idf.set(t,1+Math.log((dimensions+1)/(df+1)));}
 function vectorize(text){const tokens=[...new Set(embeddingTokens(text))],known=tokens.filter(t=>vectors.has(t)),v=new Float32Array(dimensions);
 for(const t of known){const w=idf.get(t),x=vectors.get(t);accumulate(v,x,w);}
 return {vector:normalize(v),known,unknown:tokens.filter(t=>!vectors.has(t)),coverage:tokens.length?known.length/tokens.length:0};}
 const centroids=docs.map(d=>({id:d.id,title:d.title,category:d.category,vector:packVector(vectorize([...d.counts.keys()].join(' ')).vector,compact)}));
 const stored=[...vectors.values(),...centroids.map(d=>d.vector)],denseEquivalentBytes=(freq.size+centroids.length)*dimensions*4,weightBytes=stored.reduce((s,v)=>s+v.bytes,0);
 const info=Object.freeze({dimensions,vocabulary:freq.size,contexts:docs.length,tokens:total,weightBytes,denseEquivalentBytes,sparseVectors:stored.filter(v=>!v.dense).length,denseVectors:stored.filter(v=>v.dense).length,storage:compact?'Float32 híbrido esparso/denso':'Float32 denso'});
 return Object.freeze({info,vectorize,word(text){const t=embeddingTokens(text);return t.length===1&&vectors.has(t[0])?unpackVector(vectors.get(t[0]),dimensions):null;},
 neighbors(text,limit=6){const t=embeddingTokens(text);if(t.length!==1||!vectors.has(t[0])||!Number.isInteger(limit)||limit<1||limit>10)return [];const v=vectors.get(t[0]);return [...vectors].filter(([k])=>k!==t[0]).map(([word,w])=>({word,score:packedCosine(v,w)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.word.localeCompare(b.word)).slice(0,limit);},
 search(text,{category='',limit=3}={}){
 if(typeof text!=='string'||!text.trim()||text.length>500||!Number.isInteger(limit)||limit<1||limit>10)return {matches:[],known:[],unknown:[],coverage:0};
 const q=vectorize(text);
 // Two distinct known terms required for approximate concept retrieval.
 // A single familiar term or mostly unknown text cannot manufacture an answer.
 const eligible=q.known.length>=2&&q.coverage>=.60;
 const matches=eligible?centroids.filter(d=>!category||category===d.category).map(d=>({id:d.id,title:d.title,category:d.category,score:packedCosine({dense:q.vector},d.vector)})).filter(d=>d.score>=.35).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,limit):[];
 return {matches,known:q.known,unknown:q.unknown,coverage:q.coverage};}});
}
let cached;
export function localEmbeddings(){return cached||(cached=trainEmbeddings());}
export function embeddingCacheInfo(){return cached?{loaded:true,...cached.info}:{loaded:false,weightBytes:0};}
export function clearLocalEmbeddings(){const before=embeddingCacheInfo();cached=null;return {releasedVectorBytes:before.weightBytes,loaded:false,warning:'Referência ao índice derivado removida; coleta de lixo depende do navegador. Nenhum conhecimento ou dado salvo foi apagado.'};}
export function approximateTechnical(query,opts={}){
 // Separate read-only approximation from exact aliases and all action routers.
 if(searchTechnical(query,opts).length)return {matches:[],known:[],unknown:[],coverage:0,exact:true};
 return {...localEmbeddings().search(query,opts),exact:false};
}
export function formatRelated(result){
 if(!result?.matches?.length)return '';
 return 'Sugestões de conceitos relacionados (CP57; similaridade vetorial, não equivalência nem resposta confirmada):\n'+result.matches.map(x=>'• '+x.title+' — afinidade '+x.score.toFixed(3)).join('\n')+'\nTermos reconhecidos: '+result.known.join(', ')+'. Confirme o assunto antes de consultar a definição exata.';
}
