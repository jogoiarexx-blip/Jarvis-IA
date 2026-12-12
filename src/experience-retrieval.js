// Case-based retrieval. Related experiences are hypotheses, not diagnoses.
import {exploreAssociations,readAssociationContext} from './knowledge-links.js';
import {validateLessons,recallLessons,readLessons} from './lessons.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const tokens=s=>fold(s).match(/[\p{L}\p{N}]+/gu)||[];
function hasPhrase(text,phrase){
 const t=tokens(text),p=tokens(phrase);
 return p.length>0&&t.some((_,i)=>p.every((x,j)=>t[i+j]===x));
}
export function experienceRequest(input){
 if(typeof input!=='string'||input.length>600||/[\r\n;:]/.test(input))return null;
 const s=input.trim().replace(/[?!]+$/,'').trim();
 const m=s.match(/^(?:jarvis[, ]+)?(?:o que (?:j[aá] )?tentamos|quais (?:foram as )?tentativas|o que aprendemos com os testes)(?:\s+(no projeto))?\s+sobre\s+(.{1,500})$/i);
 if(!m||!m[2].trim()||/\b(?:e\s+(?:publique|execute|apague|envie|corrija|altere|crie|remova)|depois|automaticamente)\b/i.test(m[2]))return null;
 return {scope:m[1]?'project':'global',query:m[2].trim()};
}
export function retrieveExperience(context,lessons,query){
 lessons=validateLessons(lessons);
 const scope=context.scope??'global';
 if(!['global','project'].includes(scope))throw Error('Escopo inválido');
 const project=scope==='project'?context.projects.projects.find(p=>p.id===context.projects.active):null;
 if(scope==='project'&&!project)return {scope,project:null,direct:[],related:[],stale:0};
 const id=project?.id??null,graph=exploreAssociations(context,query,{limit:12,depth:2});
 const direct=recallLessons(lessons,id,query),seen=new Set(direct.map(r=>r.id)),related=[];
 for(const path of graph.paths){
 if(path.nodes.some(n=>n.conflict)||path.steps.some(s=>!['revisada pelo usuário','biblioteca técnica'].includes(s.edge.status)||s.edge.type==='contrasta com'||s.reversed&&s.edge.type==='depende de'))continue;
 const endpoint=path.nodes.at(-1),topic=endpoint.label;
 for(const r of recallLessons(lessons,id,topic)){
 if(seen.has(r.id)||!hasPhrase(r.problem,topic))continue;
 seen.add(r.id);related.push({record:r,topic,path:path.nodes.map(n=>n.label),sources:path.steps.map(s=>s.edge.source)});
 if(related.length===5)break;
 }
 if(related.length===5)break;
 }
 return {scope,project:project?.name??null,direct,related,stale:graph.stats.stale};
}
export function formatExperience(r){
 const lines=['Experiências anteriores — '+(r.scope==='project'?'projeto ativo: '+(r.project||'nenhum selecionado'):'memória geral'),'Resultados declarados, não garantias. Casos associados são hipóteses; confira a revisão, o ambiente e repita testes. Nenhuma ação executada.'];
 if(r.scope==='project'&&!r.project)return lines.join('\n')+'\nSelecione um projeto ativo.';
 const rows=[...r.direct.map(record=>({record})),...r.related],limit=3750;
 for(const x of rows){
 const a=x.record,kind=a.outcome==='falhou'?'FALHOU — não repetir sem investigar':a.outcome==='funcionou'?'FUNCIONOU no teste declarado':'INCONCLUSIVO';
 const block=(x.path?'Caso associado: '+x.path.join(' → ')+'\nFonte da associação: '+x.sources.join(' | '):'Correspondência direta')+'\n'+kind+'\nProblema: '+a.problem.slice(0,250)+'\nTentativa: '+a.attempt.slice(0,400)+'\nEvidência: '+a.evidence.slice(0,400)+'\nRevisão: '+a.revision+' | '+a.at.slice(0,10);
 if(lines.join('\n\n').length+block.length>limit){lines.push('Outros casos omitidos pelo limite da resposta.');break;}lines.push(block);
 }
 if(!rows.length)lines.push('Nenhuma experiência revisada encontrada neste escopo.');
 if(r.stale)lines.push('Relações antigas/inativas foram excluídas da busca: '+r.stale+'.');
 return lines.join('\n\n');
}
export function queryExperience(storage,scope,query){return formatExperience(retrieveExperience(readAssociationContext(storage,scope),readLessons(storage),query));}
