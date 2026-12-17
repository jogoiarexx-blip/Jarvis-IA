import {readInterface,checkInterfaces} from './module-contracts.js';
// CP72: static architecture map of a bounded JavaScript sample. No source execution.
import {inspectSyntax} from './ast-analysis.js';
import {validPath} from './code-audit.js';
const MAX_FILES=24,MAX_TOTAL=500000;
export function architectureMap(input){
 if(!Array.isArray(input)||!input.length||input.length>MAX_FILES)throw Error('Selecione de 1 a 24 arquivos JavaScript');
 const known=new Set();let total=0;
 const files=input.map(f=>{const path=validPath(f?.path);if(!/\.(js|mjs|cjs)$/i.test(path)||known.has(path)||typeof f.text!=='string'||f.text.length>100000||(total+=f.text.length)>MAX_TOTAL)throw Error('Arquivo repetido, não suportado ou acima do limite');known.add(path);return {path,text:f.text};});
 const interfaces=new Map();
 const reports=files.map(f=>inspectSyntax(f.path,f.text,{onModule:body=>{
  interfaces.set(f.path,readInterface(f.path,body,f.text));
 }}));
 const edges=[],unresolved=[],external=[],dynamic=[],partial=[];
 const seen=new Set();
 function resolve(path,ref){
 const parts=path.split('/');parts.pop();
 for(const s of ref.split('/')){if(s==='.'||!s)continue;if(s==='..'){if(!parts.length)return {status:'fora da amostra',candidates:[]};parts.pop();}else parts.push(s);}
 const base=parts.join('/');
 if(known.has(base))return {status:'exato',candidates:[base]};
 const candidates=['.js','.mjs','.cjs','/index.js','/index.mjs','/index.cjs'].map(s=>base+s).filter(p=>known.has(p));
 return {status:candidates.length===1?'candidato por extensão':candidates.length>1?'ambíguo':'ausente na amostra',candidates};
 }
 for(const r of reports){
 if(!r.ok||r.limited||r.omitted?.imports>0||interfaces.get(r.path)?.incomplete)partial.push(r.path);
 if(!r.ok)continue;
 for(const i of r.imports){
 const row={from:r.path,specifier:i.specifier,line:i.line,type:i.type};
 if(i.specifier===null){dynamic.push(row);continue;}
 if(typeof i.specifier!=='string'||!/^\.\.?\//.test(i.specifier)){external.push(row);continue;}
 const res=resolve(r.path,i.specifier);
 if(res.status!=='exato'){unresolved.push({...row,...res});continue;}
 const to=res.candidates[0],k=JSON.stringify([r.path,to]);
 if(!seen.has(k)){seen.add(k);edges.push({from:r.path,to});}
 }
 }
 const graph=new Map(files.map(f=>[f.path,[]])),reverse=new Map(files.map(f=>[f.path,[]]));
 for(const e of edges){graph.get(e.from).push(e.to);reverse.get(e.to).push(e.from);}
 // Tarjan SCC; graph has at most 24 vertices.
 let index=0;const indices=new Map(),low=new Map(),stack=[],onStack=new Set(),cycles=[];
 function strong(v){indices.set(v,index);low.set(v,index++);stack.push(v);onStack.add(v);
 for(const w of graph.get(v)){if(!indices.has(w)){strong(w);low.set(v,Math.min(low.get(v),low.get(w)));}else if(onStack.has(w))low.set(v,Math.min(low.get(v),indices.get(w)));}
 if(low.get(v)===indices.get(v)){const component=[];let w;do{w=stack.pop();onStack.delete(w);component.push(w);}while(w!==v);if(component.length>1||graph.get(v).includes(v))cycles.push(component.sort());}}
 for(const v of graph.keys())if(!indices.has(v))strong(v);
 const modules=reports.map(r=>({path:r.path,syntax:r.ok?'válida':'não analisada',functions:r.ok?r.counts.functions:null,classes:r.ok?r.counts.classes:null,imports:r.ok?r.counts.imports:null,dependencies:graph.get(r.path).length,dependents:reverse.get(r.path).length,partial:partial.includes(r.path),errors:r.ok?[]:r.errors}));
 const contracts=checkInterfaces(interfaces,resolve,partial);
 return {files:files.length,contracts,modules,edges,cycles,unresolved,external,dynamic,partial,entryCandidates:modules.filter(m=>!m.partial&&!m.dependents).map(m=>m.path),warning:'Mapa de imports literais relativos exatos da amostra, não grafo de execução. Imports externos, dinâmicos, aliases e caminhos inferidos não são resolvidos. Ciclos não comprovam bugs; candidatos de entrada não são pontos de entrada confirmados.'};
}
export function impactMap(report,path){
 if(!report.modules.some(m=>m.path===path))throw Error('Arquivo fora do mapa');
 const visited=new Set([path]),queue=[{path,distance:0}],impacted=[];
 for(let i=0;i<queue.length;i++){const current=queue[i];for(const e of report.edges){if(e.to!==current.path||visited.has(e.from))continue;visited.add(e.from);const r={path:e.from,distance:current.distance+1};queue.push(r);impacted.push(r);}}
 return {target:path,direct:impacted.filter(x=>x.distance===1).map(x=>x.path),indirect:impacted.filter(x=>x.distance>1),review:[path,...impacted.map(x=>x.path)],warning:'Possível alcance de revisão por imports conhecidos; não prova impacto em runtime nem ausência de outros dependentes.'};
}
export function formatArchitecture(r){return ['Arquivos: '+r.files+' | Dependências exatas: '+r.edges.length+' | Grupos cíclicos: '+r.cycles.length,'Pendências: '+r.unresolved.length+' | Externas: '+r.external.length+' | Dinâmicas: '+r.dynamic.length+' | Análise parcial: '+r.partial.length,'Nomes conferidos: '+r.contracts.checked+' | Ausentes: '+r.contracts.missing.length+' | Inconclusivos: '+r.contracts.unverified.length,
 ...r.modules.filter(m=>m.errors.length).map(m=>m.path+':'+(m.errors[0].line??'?')+' — '+m.errors[0].message),
 ...r.contracts.missing.slice(0,30).map(m=>m.from+':'+m.line+' — '+m.to+' não exporta '+m.symbol),
 ...r.modules.map(m=>m.path+' — '+m.syntax+' | '+m.dependencies+' dependências / '+m.dependents+' dependentes'),...r.cycles.map(c=>'Ciclo: '+c.join(' ↔ ')),r.warning].join('\n');}
