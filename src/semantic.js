import {buildGraph} from './graph.js';
export function tokens(s){return String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];}
export function associations(rows){
 if(!Array.isArray(rows)||rows.length>500)throw Error('Limite de associações inválido.');
 const map=new Map();
 for(const pair of rows){if(!Array.isArray(pair)||pair.length!==2||pair.some(s=>typeof s!=='string'||s.length>100||tokens(s).length!==1))throw Error('Informe duas palavras por associação.');
 const [a,b]=pair.map(s=>tokens(s)[0]);if(a===b)continue;
 for(const [x,y] of [[a,b],[b,a]]){if(!map.has(x))map.set(x,new Set());map.get(x).add(y);}}
 return map;
}
export function vector(text,map=new Map()){
 const v=new Map();for(const t of tokens(text)){v.set(t,(v.get(t)||0)+1);for(const a of map.get(t)||[])v.set(a,(v.get(a)||0)+.7);}return v;
}
export function cosine(a,b){let dot=0,aa=0,bb=0;for(const [k,v] of a){aa+=v*v;dot+=v*(b.get(k)||0);}for(const v of b.values())bb+=v*v;return aa&&bb?dot/Math.sqrt(aa*bb):0;}
export function search(data,query,pairs=[],limit=10){
 const map=associations(pairs),q=vector(query,map),g=buildGraph(data);
 if(!q.size)return [];
 const concepts=g.nodes.filter(n=>n.kind!=='rule'),byId=new Map(concepts.map(n=>[n.id,n])),scores=new Map(concepts.map(n=>[n.id,cosine(q,vector(n.label,map))])),related=new Map();
 const inputs=new Map(),outputs=new Map();
 for(const e of g.edges){if(e.to.startsWith('rule:')){if(!inputs.has(e.to))inputs.set(e.to,[]);inputs.get(e.to).push(e.from);}else outputs.set(e.from,e.to);}
 for(const [r,ids] of inputs){const out=outputs.get(r);if(!byId.has(out))continue;for(const id of ids){related.set(out,Math.max(related.get(out)||0,.35*(scores.get(id)||0)));related.set(id,Math.max(related.get(id)||0,.35*(scores.get(out)||0)));}}
 return concepts.map(n=>({...n,score:Math.max(scores.get(n.id),related.get(n.id)||0),source:scores.get(n.id)>=(related.get(n.id)||0)?'similaridade':'grafo'})).filter(n=>n.score>0).sort((a,b)=>b.score-a.score||a.label.localeCompare(b.label,'pt-BR')).slice(0,Math.max(0,Math.min(50,limit)));
}
