import {tokens,vector,cosine} from './semantic.js';
import {interpret} from './language.js';
import {validate} from './memory.js';
export function parseDocument(name,text){
 if(typeof name!=='string'||name.length>250||typeof text!=='string'||text.length>200000)throw Error('Documento excede limites.');
 if(!/\.(txt|md|json)$/i.test(name))throw Error('Formato não suportado. Use TXT, Markdown ou JSON.');
 if(/\.json$/i.test(name))text=JSON.stringify(JSON.parse(text),null,2);
 const chunks=[];for(const paragraph of text.split(/\n\s*\n/u)){const p=paragraph.trim();for(let i=0;i<p.length;i+=800)chunks.push(p.slice(i,i+800));}
 if(!chunks.length)throw Error('Documento vazio.');
 return {name,chunks};
}
export function extract(doc){
 const facts=[],rules=[];
 for(const chunk of doc.chunks)for(const line of chunk.split('\n')){
 const i=interpret(line.trim().replace(/^[-*]\s+/,''));
 if(i.kind==='fact')facts.push(i.fact);
 if(i.kind==='rule')rules.push({premises:i.premises,conclusion:i.conclusion});
 }
 return validate({facts,rules});
}
const documentCache=new WeakMap();
export function indexDocuments(docs){return docs.flatMap(d=>{const signature=JSON.stringify([d.name,d.chunks]);let entry=documentCache.get(d);if(!entry||entry.signature!==signature){entry={signature,rows:d.chunks.map((text,i)=>({name:d.name,part:i+1,text,v:vector(text)}))};documentCache.set(d,entry);}return entry.rows.map(r=>({...r,v:new Map(r.v)}));});}
export function retrieve(index,query,limit=5){
 const q=vector(query);return index.map(({v,...r})=>({...r,score:cosine(q,v)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
}
export function validateLibrary(docs){
 if(!Array.isArray(docs)||docs.length>20)throw Error('Limite de 20 documentos.');
 let total=0;
 for(const d of docs){if(!d||typeof d.name!=='string'||d.name.length>250||!Array.isArray(d.chunks)||!d.chunks.length||d.chunks.some(c=>typeof c!=='string'||c.length>800))throw Error('Biblioteca inválida.');total+=d.chunks.reduce((s,c)=>s+c.length,0);}
 if(total>500000)throw Error('Limite total de 500 mil caracteres.');
 return docs;
}
