// CP63: provenance-preserving association graph; paths are not logical proofs.
import {listTechnical,searchTechnical} from './technical-library.js';
import {technicalRelations} from './complex-question.js';
import {validateLongMemory,recallLong,readLongMemory} from './long-memory.js';
import {validateProjects,activeRecords,projectConflicts,retrieveProject,PROJECT_KEY,emptyProjects} from './project-memory.js';
import {semanticLong,semanticProject} from './semantic-memory.js';
export const LINKS_KEY='jarvis-knowledge-links-v1',MAX_LINKS=150;
const types=['relacionado','possível solução','depende de','contrasta com'];
const idPattern=/^(?:t:[a-z0-9-]+|n:[A-Za-z0-9_-]{1,80}|p:[A-Za-z0-9_-]{1,80}:[A-Za-z0-9_-]{1,80})$/;
const clip=(s,n)=>{if(typeof s!=='string'||!s.trim()||s.length>n||s.includes('\0'))throw Error('Campo inválido');return s.trim();};
const signature=n=>JSON.stringify([n.label,n.text,n.source,n.state||'',n.revision||'',n.at||'']);
const stamp=n=>{let h=2166136261;for(const c of signature(n))h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,'0');};
// Fingerprint is a stale-reference check, not a security signature.
const pair=(a,b)=>[a,b].sort().join('|');
export const emptyLinks=()=>({version:1,links:[]});
export function validateLinks(s){
 if(!s||s.version!==1||!Array.isArray(s.links)||s.links.length>MAX_LINKS)throw Error('Estado de associações inválido');
 const ids=new Set(),pairs=new Set();return {version:1,links:s.links.map(l=>{
 if(!l||typeof l.id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(l.id)||ids.has(l.id)||typeof l.from!=='string'||typeof l.to!=='string'||!idPattern.test(l.from)||!idPattern.test(l.to)||l.from===l.to||!types.includes(l.type)||!Number.isInteger(l.strength)||l.strength<1||l.strength>3||typeof l.at!=='string'||l.at.length>32||!Number.isFinite(Date.parse(l.at)))throw Error('Relação inválida');
 const pids=[l.from,l.to].filter(x=>x.startsWith('p:')).map(x=>x.split(':')[1]);if(new Set(pids).size>1||pids.length&&[l.from,l.to].some(x=>x.startsWith('n:')))throw Error('Escopos incompatíveis');
 if(!/^[0-9a-f]{8}$/.test(l.fromStamp)||! /^[0-9a-f]{8}$/.test(l.toStamp))throw Error('Revisão da relação inválida');
 const k=pair(l.from,l.to);if(pairs.has(k))throw Error('Relação duplicada');ids.add(l.id);pairs.add(k);
 return {id:l.id,from:l.from,to:l.to,type:l.type,source:clip(l.source,240),strength:l.strength,fromStamp:l.fromStamp,toStamp:l.toStamp,at:l.at};
 })};
}
export function readLinks(storage){const raw=storage.getItem(LINKS_KEY);return raw===null?emptyLinks():validateLinks(JSON.parse(raw));}
export function readAssociationContext(storage,scope='global'){
 return {scope,notes:readLongMemory(storage),projects:validateProjects(JSON.parse(storage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects()))),links:readLinks(storage)};
}
export function buildAssociations({scope='global',notes,projects,links=emptyLinks()}){
 if(!['global','project'].includes(scope))throw Error('Escopo inválido');
 notes=validateLongMemory(notes);projects=validateProjects(projects);links=validateLinks(links);
 const p=scope==='project'?projects.projects.find(x=>x.id===projects.active):null;
 const nodes=listTechnical().map(n=>({id:'t:'+n.id,label:n.title,text:n.definition,source:n.reference||'Nota autoral CP52',kind:'técnico',indexText:n.title}));
 if(scope==='global')for(const n of notes.notes)nodes.push({id:'n:'+n.id,label:n.topic,text:n.text,source:n.source,at:n.at,kind:'anotação',indexText:n.topic+' '+n.text});
 if(p){const conflicts=new Set(projectConflicts(p).flatMap(c=>c.ids));for(const n of activeRecords(p))nodes.push({id:'p:'+p.id+':'+n.id,label:n.topic,text:n.claim,source:n.source,revision:n.revision,at:n.at,state:n.state,kind:n.kind,conflict:conflicts.has(n.id),indexText:n.topic+' '+n.claim});}
 const byId=new Map(nodes.map(n=>[n.id,n])),edges=[],seen=new Set();const add=e=>{const k=pair(e.from,e.to);if(!seen.has(k)&&byId.has(e.from)&&byId.has(e.to)){seen.add(k);edges.push(e);}};
 let stale=0;
 for(const l of links.links){const a=byId.get(l.from),b=byId.get(l.to);if(!a||!b){ // Other scopes are not exposed, counted or traversed.
 if((scope==='global'&&l.from.startsWith('n:')||scope==='global'&&l.to.startsWith('n:'))||(p&&[l.from,l.to].some(x=>x.startsWith('p:'+p.id+':'))))stale++;continue;}
 if(stamp(a)!==l.fromStamp||stamp(b)!==l.toStamp){stale++;continue;}
 add({...l,status:'revisada pelo usuário',weight:1+.1*l.strength});}
 for(const [a,b,description,check] of technicalRelations())add({from:'t:'+a,to:'t:'+b,type:'relacionado',source:'Relação autoral CP53',description,check,status:'biblioteca técnica',weight:1});
 // Direct mentions are suggestions only. Never infer cause from proximity or mix project scopes.
 for(const n of nodes.filter(x=>x.kind!=='técnico')){
 for(const hit of searchTechnical(n.indexText.slice(0,500),{limit:3}))add({from:n.id,to:'t:'+hit.note.id,type:'menção técnica',source:'Correspondência lexical no registro',status:'sugerida',weight:.5});
 }
 // Problem/solution pairing is bounded and explicitly unverified.
 if(p){const problems=nodes.filter(n=>n.kind==='bug'),solutions=nodes.filter(n=>n.kind==='solução');for(const a of problems)for(const z of solutions.filter(x=>x.label.normalize('NFC').toLowerCase()===a.label.normalize('NFC').toLowerCase()).slice(0,3))add({from:a.id,to:z.id,type:'possível solução',source:'Mesmo assunto no projeto ativo; compare evidências',status:'sugerida',weight:.5});}
 return {scope,project:p?.name||null,nodes:nodes.map(({indexText,...n})=>({...n,stamp:stamp(n)})),edges,stale};
}
export function reviewLink(state,graph,{id,from,to,type,source,at},approved=false){
 if(approved!==true)throw Error('Revisão explícita necessária');state=validateLinks(state);
 const a=graph.nodes.find(n=>n.id===from),b=graph.nodes.find(n=>n.id===to);
 if(!a||!b||from===to)throw Error('Escolha dois registros atuais do mesmo escopo');
 const old=state.links.find(x=>pair(x.from,x.to)===pair(from,to));
 if(old&&(old.from!==from||old.to!==to||old.type!==type))throw Error('Exclua a relação anterior antes de mudar direção ou tipo');
 const same=old&&old.fromStamp===a.stamp&&old.toStamp===b.stamp;
 const l={id:old?.id||id,from,to,type,source,at,fromStamp:a.stamp,toStamp:b.stamp,strength:same?Math.min(3,old.strength+1):1};
 return validateLinks({version:1,links:[...state.links.filter(x=>x.id!==l.id),l]});
}
export function deleteLink(state,id,approved=false){if(approved!==true)throw Error('Autorização necessária');state=validateLinks(state);return validateLinks({version:1,links:state.links.filter(x=>x.id!==id)});}
export function associationRequest(input){
 if(typeof input!=='string'||input.length>600||/[\r\n;]/.test(input))return null;
 const m=input.trim().match(/^(?:jarvis[, ]+)?associa[cç][oõ]es(?:\s+(do projeto))?\s*:\s*(.{1,500})$/i);
 return m&&m[2].trim()?{scope:m[1]?'project':'global',query:m[2].trim()}:null;
}
export function exploreAssociations(context,query,{limit=8,depth=2}={}){
 if(typeof query!=='string'||!query.trim()||query.length>500||!Number.isInteger(limit)||limit<1||limit>12||![1,2].includes(depth))throw Error('Consulta inválida');
 const g=buildAssociations(context),nodes=new Map(g.nodes.map(n=>[n.id,n])),seed=new Map();
 for(const x of searchTechnical(query,{limit:3}))seed.set('t:'+x.note.id,'busca técnica lexical');
 if(g.scope==='global')for(const x of semanticLong(context.notes,query,{limit:3}).rows)seed.set('n:'+x.note.id,x.method);
 if(g.scope==='project'&&g.project){for(const x of semanticProject(context.projects,query,{limit:3}).rows)seed.set('p:'+context.projects.active+':'+x.record.id,x.method);}
 const adj=new Map();for(const e of g.edges){for(const [from,to] of [[e.from,e.to],[e.to,e.from]]){if(!adj.has(from))adj.set(from,[]);adj.get(from).push({to,edge:e,reversed:from!==e.from});}}
 const queue=[...seed].filter(([id])=>nodes.has(id)).map(([id,method])=>({ids:[id],steps:[],method,score:1})),found=new Map();
 for(let i=0;i<queue.length&&i<500;i++){const row=queue[i],end=row.ids.at(-1);if(row.steps.length>=depth)continue;
 for(const x of adj.get(end)||[]){if(row.ids.includes(x.to)||seed.has(x.to))continue;
 // Suggested edges can be shown directly, but never chained into a second-hop inference.
 if(row.steps.length&&(x.edge.status==='sugerida'||row.steps.some(s=>s.edge.status==='sugerida')))continue;
 const next={ids:[...row.ids,x.to],steps:[...row.steps,x],method:row.method,score:row.score*x.edge.weight*.75};
 const old=found.get(x.to);if(!old||old.score<next.score){found.set(x.to,next);if(queue.length<500)queue.push(next);}
 }}
 const paths=[...found.values()].sort((a,b)=>b.score-a.score||a.ids.length-b.ids.length||a.ids.join('|').localeCompare(b.ids.join('|'))).slice(0,limit).map(p=>({...p,nodes:p.ids.map(id=>nodes.get(id))}));
 return {scope:g.scope,project:g.project,seeds:[...seed].filter(([id])=>nodes.has(id)).map(([id,method])=>({node:nodes.get(id),method})),paths,stats:{nodes:g.nodes.length,edges:g.edges.length,stale:g.stale}};
}
export function formatAssociations(r){
 let text='Associações de conhecimento CP63 — '+(r.scope==='project'?'projeto ativo: '+(r.project||'nenhum selecionado'):'biblioteca e anotações gerais')+'\nCaminhos de exploração, não prova de causalidade ou autorização.\n';
 if(r.scope==='project'&&!r.project)return text+'\nSelecione um projeto antes de consultar.';
 if(!r.seeds.length)return text+'\nNenhum conhecimento inicial correspondente.';
 text+='\nPontos de partida: '+r.seeds.map(x=>x.node.label+' ('+x.method+')').join('; ')+'\n';
 for(const p of r.paths){const last=p.nodes.at(-1);const block='\n'+p.nodes[0].label+p.steps.map((s,i)=>' '+(s.reversed?'←':'→')+' ['+s.edge.type+'; '+s.edge.status+'] '+p.nodes[i+1].label).join('')+'\n'+last.text.slice(0,340)+'\nFonte do registro: '+last.source+(last.state?' | '+last.state:'')+(last.conflict?' | divergência a revisar':'')+'\nFontes das relações: '+p.steps.map(s=>s.edge.source+(s.edge.description?' — '+s.edge.description:'')).join(' | ')+'\n';if(text.length+block.length>3550){text+='\nOutras conexões omitidas pelo limite.';break;}text+=block;}
 if(!r.paths.length)text+='\nNenhuma conexão adicional cadastrada ou sugerida.';
 if(r.stats.stale)text+='\nRelações antigas excluídas da busca: '+r.stats.stale+'. Revise no painel.';
 return text;
}
