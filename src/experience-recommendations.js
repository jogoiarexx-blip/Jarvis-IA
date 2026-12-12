// Reviewed experience recommendations: deterministic triage, not causal inference.
import {retrieveExperience} from './experience-retrieval.js';
import {readAssociationContext} from './knowledge-links.js';
import {readLessons,validateLessons} from './lessons.js';
import {unsafeAction} from './portuguese.js';
const norm=s=>s.normalize('NFC').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');
export function recommendationRequest(input){
 if(typeof input!=='string'||input.length>600||/[\r\n;:]/.test(input)||unsafeAction(input))return null;
 const m=input.trim().replace(/[?!]+$/,'').match(/^(?:jarvis[, ]+)?(?:o que (?:podemos|dever[ií]amos) tentar|qual tentativa voc[eê] recomenda|o que recomenda testar)(?:\s+(no projeto))?\s+sobre\s+(.{1,500})$/i);
 if(!m||/\b(?:depois|tamb[eé]m|e\s+(?:converta|analise|teste|mande|salve|fa[çc]a|rode))\b/i.test(m[2]))return null;
 return {scope:m[1]?'project':'global',query:m[2].trim()};
}
export function recommendExperiences(context,lessons,query){
 const state=validateLessons(lessons),r=retrieveExperience(context,state,query);
 if(r.scope==='project'&&!r.project)return {scope:r.scope,project:null,groups:[],stale:r.stale};
 const id=r.scope==='project'?context.projects.active:null;
 const scoped=state.entries.filter(x=>x.project===id);
 const seeds=[...r.direct.map(record=>({record,direct:true})),...r.related.map(x=>({...x,direct:false}))];
 const groups=new Map();
 for(const x of seeds){
 const k=norm(x.record.attempt);
 if(!groups.has(k))groups.set(k,{attempt:x.record.attempt,matches:[]});
 groups.get(k).matches.push(x);
 }
 const rows=[...groups.entries()].map(([key,g])=>{
 // Inspect every same-attempt record in scope, not only the truncated retrieval.
 const records=scoped.filter(x=>norm(x.attempt)===key);
 const successes=records.filter(x=>x.outcome==='funcionou'),failures=records.filter(x=>x.outcome==='falhou'),uncertain=records.filter(x=>x.outcome==='inconclusivo');
 const exactSuccess=g.matches.some(x=>x.direct&&x.record.outcome==='funcionou'&&norm(x.record.problem)===norm(query));
 const status=failures.length?'investigar':uncertain.length?'inconclusivo':exactSuccess?'candidata':'hipotese';
 return {...g,status,successes:successes.length,failures:failures.length,uncertain:uncertain.length,records:records.slice().sort((a,b)=>Number(b.outcome==='falhou')-Number(a.outcome==='falhou')||b.at.localeCompare(a.at))};
 });
 const priority={candidata:0,investigar:1,inconclusivo:2,hipotese:3};
 rows.sort((a,b)=>priority[a.status]-priority[b.status]||a.attempt.localeCompare(b.attempt));
 return {scope:r.scope,project:r.project,groups:rows,stale:r.stale};
}
export function formatRecommendations(r){
 const lines=['Recomendações baseadas em experiências — '+(r.scope==='project'?'projeto ativo: '+(r.project||'nenhum selecionado'):'memória geral'),'Resultados declarados pelo usuário; não são probabilidades nem garantias. Nenhum código alterado ou tarefa executada.'];
 if(r.scope==='project'&&!r.project)return lines.join('\n')+'\nSelecione um projeto ativo.';
 const labels={candidata:'CANDIDATA PARA RETESTE',investigar:'NÃO REPETIR SEM INVESTIGAR — há falha registrada',inconclusivo:'INCONCLUSIVO — recolher evidências',hipotese:'HIPÓTESE — confirmar se o problema é equivalente'};
 for(const g of r.groups){
 const evidence=g.records.slice(0,3).map(x=>x.outcome+' | problema: '+x.problem.slice(0,180)+' | revisão: '+x.revision+' | evidência: '+x.evidence.slice(0,220)).join('\n');
 const related=g.matches.find(x=>!x.direct);
 const next=g.status==='candidata'?'Reproduzir o problema atual, testar isoladamente e comparar com a referência antes de aplicar.':g.status==='investigar'?'Comparar condições e revisões dos testes; investigar a falha antes de repetir.':g.status==='inconclusivo'?'Definir critério de sucesso e repetir a medição controlada.':'Confirmar que o caso anterior é comparável; não assumir que a solução se aplica.';
 const block=labels[g.status]+'\nTentativa registrada: '+g.attempt.slice(0,350)+'\nRegistros com a mesma descrição neste escopo: '+g.successes+' sucesso(s), '+g.failures+' falha(s), '+g.uncertain+' inconclusivo(s).'+(related?'\nAssociação: '+related.path.join(' → ')+' | '+related.sources.join(' | '):'')+'\n'+evidence+(g.records.length>3?'\nOutros registros não exibidos: '+(g.records.length-3):'')+'\nPróximo teste sugerido: '+next;
 if(lines.join('\n\n').length+block.length>3600){lines.push('Outras tentativas omitidas pelo limite; refine a consulta.');break;}lines.push(block);
 }
 if(!r.groups.length)lines.push('Não encontrei experiências revisadas suficientes. Registre o problema, a tentativa, a revisão e a evidência; não vou inventar uma solução.');
 if(r.stale)lines.push('Relações antigas/inativas excluídas: '+r.stale+'.');
 return lines.join('\n\n');
}
export function queryRecommendations(storage,scope,query){return formatRecommendations(recommendExperiences(readAssociationContext(storage,scope),readLessons(storage),query));}
