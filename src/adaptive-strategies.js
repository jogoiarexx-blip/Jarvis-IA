// Adaptive recommendations from reviewed history, not training or autonomous execution.
import {validateLessons,recallLessons} from './lessons.js';
const norm=s=>s.normalize('NFC').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');
const prefix='Patch ZIP — testes declarativos: ';
const rulePattern=/^[a-z0-9-]{1,60}$/;
function strategyKey(attempt){
 if(!attempt.startsWith(prefix))return 'manual:'+norm(attempt);
 const rules=attempt.slice(prefix.length).split(', ');
 if(!rules.length||rules.length>16||rules.some(x=>!rulePattern.test(x)))return 'manual:'+norm(attempt);
 return 'zip:'+ [...new Set(rules)].sort().join(',');
}
function contextValid(context){
 if(!context||!['geral','projeto'].includes(context.scope)||(context.scope==='geral'?context.project!==null:typeof context.project!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(context.project))||typeof context.problem!=='string'||!context.problem.trim()||context.problem.length>500||typeof context.revision!=='string'||context.revision.length>120)throw Error('Contexto inválido');
}
function evidenceKey(row){
 // Repeated observations of the same exact archive comparison do not inflate support.
 const m=row.evidence.match(/Base SHA-256: ([a-f0-9]{64}); candidata SHA-256: ([a-f0-9]{64}); testes SHA-256: ([a-f0-9]{64})\./);
 return strategyKey(row.attempt).startsWith('zip:')&&m?m.slice(1).join(':'):'manual:'+row.id;
}
export function rankStrategies(state,context){
 contextValid(context);state=validateLessons(state);
 const rows=state.entries.filter(r=>r.project===context.project&&norm(r.problem)===norm(context.problem));
 const similar=recallLessons(state,context.project,context.problem).filter(r=>norm(r.problem)!==norm(context.problem));
 const groups=new Map();
 for(const row of rows){
  const key=strategyKey(row.attempt);if(!groups.has(key))groups.set(key,{key,attempt:row.attempt,records:[]});
  groups.get(key).records.push(row);
 }
 const strategies=[...groups.values()].map(g=>{
  const units=new Map();
  for(const r of g.records){const key=evidenceKey(r);if(!units.has(key))units.set(key,[]);units.get(key).push(r);}
  const observations=[...units.values()].map(rs=>{
   const outcomes=new Set(rs.map(r=>r.outcome));return {status:outcomes.has('falhou')?'falhou':outcomes.has('inconclusivo')?'inconclusivo':'funcionou',sameRevision:!!context.revision.trim()&&rs.some(r=>r.revision===context.revision&&r.outcome==='funcionou'),conflict:outcomes.size>1};
  });
  const successes=observations.filter(x=>x.status==='funcionou').length,failures=observations.filter(x=>x.status==='falhou').length,uncertain=observations.filter(x=>x.status==='inconclusivo').length;
  const sameRevisionSuccesses=observations.filter(x=>x.status==='funcionou'&&x.sameRevision).length;
  const conflicts=observations.filter(x=>x.conflict).length;
  const status=failures||conflicts?'investigar':uncertain?'inconclusivo':sameRevisionSuccesses?'reteste mesma revisão':successes?'reteste outra revisão':'inconclusivo';
  const next=status==='investigar'?'Não repetir sem investigar as falhas e reproduzir o erro.':status==='inconclusivo'?'Definir teste que diferencie hipóteses; recolher evidências.':'Reproduzir problema e testar novamente antes de aplicar; não assumir equivalência.';
  return {key:g.key,attempt:g.attempt,status,successes,failures,uncertain,sameRevisionSuccesses,conflicts,observations:observations.length,records:g.records.length,latest:g.records.map(r=>r.at).sort().at(-1),next,evidenceScope:g.key.startsWith('zip:')?'testes declarativos restritos; não jogo real':'experiência declarada pelo usuário'};
 });
 const priority={'reteste mesma revisão':0,'reteste outra revisão':1,'inconclusivo':2,'investigar':3};
 strategies.sort((a,b)=>priority[a.status]-priority[b.status]||b.sameRevisionSuccesses-a.sameRevisionSuccesses||b.successes-a.successes||b.latest.localeCompare(a.latest)||a.key.localeCompare(b.key));
 return {project:context.project,revision:context.revision,problem:context.problem,strategies,similar:similar.map(r=>({problem:r.problem,attempt:r.attempt,outcome:r.outcome,revision:r.revision})),warning:'Ordem heurística de reteste, não probabilidade de sucesso. Casos semelhantes não contam como evidência exata. Lotes de regras não dão crédito a regras individuais. Nenhuma estratégia aplicada automaticamente.'};
}
export function assessZIPStrategy(ranking,plan){
 if(!ranking||!Array.isArray(ranking.strategies)||!Array.isArray(plan?.patches)||!plan.patches.length)throw Error('Plano inválido');
 const rules=[...new Set(plan.patches.flatMap(p=>p.bundle?.edits?.map(e=>e.rule)||[]))].sort();
 if(!rules.length||rules.some(r=>!rulePattern.test(r)))return {status:'sem candidata',rules,next:'Não há correção de catálogo para avaliar.'};
 const key='zip:'+rules.join(','),previous=ranking.strategies.find(s=>s.key===key);
 return {rules,status:previous?.status||'sem histórico exato',previous:previous||null,next:previous?.next||'Testar esta combinação como nova hipótese; não extrapolar regras de outros lotes.'};
}
export function formatStrategyRanking(r){
 const lines=['Estratégias adaptativas — '+(r.project||'memória geral'),'Revisão: '+(r.revision||'não informada'),r.warning];
 if(!r.strategies.length)lines.push('Nenhuma experiência para o problema exato neste escopo.');
 for(const s of r.strategies.slice(0,8))lines.push(s.status.toUpperCase()+' | '+s.attempt.slice(0,250)+'\n'+s.successes+' sucesso(s), '+s.failures+' falha(s), '+s.uncertain+' inconclusivo(s), '+s.conflicts+' conflito(s); '+s.observations+' observações de '+s.records+' registros. '+s.evidenceScope+'\n'+s.next);
 if(r.strategies.length>8)lines.push('Outras estratégias: '+(r.strategies.length-8));
 if(r.similar.length)lines.push('Casos semelhantes para consulta (sem pontuar): '+r.similar.map(s=>s.problem.slice(0,100)).join('; '));
 return lines.join('\n\n');
}
