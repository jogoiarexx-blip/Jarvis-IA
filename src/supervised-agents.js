// CP70: bounded, explicitly approved orchestration of existing read-only capabilities.
import {planMission,runMission} from './agents.js';
import {inspectInput} from './tool-router.js';
import {validateProjects} from './project-memory.js';
import {validateLessons,recallLessons} from './lessons.js';
import {makePlan,planStatus,recordPlanEvent} from './dynamic-plan.js';
import {investigate,SYMPTOMS} from './investigation.js';
import {compareSolutions,CRITERIA,DEFAULT_WEIGHTS} from './solution-comparison.js';
const MAX_BYTES=10*1024*1024;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const text=(s,n,empty=false)=>{if(typeof s!=='string'||s.length>n||s.includes('\0')||(!empty&&!s.trim()))throw Error('Campo inválido');return s.trim();};
export function planSupervision(state,lessons,request,info=null){
 state=validateProjects(state);lessons=validateLessons(lessons);
 if(!request||!['audit','performance','reason'].includes(request.mission)||!['',...SYMPTOMS].includes(request.symptom))throw Error('Missão ou categoria inválida');
 const q={mission:request.mission,goal:text(request.goal,100),revision:text(request.revision,100,true),budget:request.budget,symptom:request.symptom};
 const mission=planMission(state,q,info),project=mission.project.id;
 const prior=recallLessons(lessons,project,q.goal).slice(0,4);
 const tasks=[{id:'memory',title:'Consultar experiências revisadas do projeto',priority:5,deps:[]},{id:'mission',title:'Executar missão local revisada',priority:5,deps:['memory']}];
 if(q.symptom)tasks.push({id:'diagnosis',title:'Preparar hipóteses e testes controlados',priority:4,deps:['mission']});
 if(q.mission==='performance')tasks.push({id:'comparison',title:'Preparar alternativas sem notas inventadas',priority:4,deps:['mission']});
 tasks.push({id:'review',title:'Consolidar relatório e pendências',priority:5,deps:tasks.map(t=>t.id)});
 const graph=makePlan({goal:q.goal,project,revision:q.revision,tasks},true);
 return {version:1,request:q,mission,prior,graph,limits:{agentActions:q.budget,stages:tasks.length,reportBytes:MAX_BYTES,deadlineMs:120000},warning:'Somente leitura e relatórios locais. Não altera projetos, não executa código de anexos, não publica e não aprova correções. Uma etapa concluída não comprova resolução do problema.'};
}
function comparisonDraft(goal,result){
 const raw=result.results?.optimize?.items??[];
 const names=[...new Map(raw.map(x=>typeof x.proposal==='string'?x.proposal.trim().slice(0,120):'').filter(Boolean).map(n=>[n.normalize('NFC').toLocaleLowerCase('pt-BR').replace(/\s+/g,' '),n])).values()].slice(0,6);
 if(names.length<2)return {status:'alternativas insuficientes',warning:'Informe ao menos duas opções revisadas no CP68; nenhuma classificação criada.'};
 return compareSolutions({problem:goal,weights:DEFAULT_WEIGHTS,alternatives:names.map((name,i)=>({id:'a'+i,name,compatibility:'desconhecida',basis:'estimativa',evidence:'',scores:Object.fromEntries(CRITERIA.map(c=>[c.id,null]))}))});
}
export async function runSupervision(state,lessons,request,file,{expected,approved=false,signal,deadlineMs=120000,onProgress=()=>{},isCurrent=()=>true,services={}}={}){
 if(approved!==true)throw Error('Aprovação explícita necessária');
 if(!Number.isInteger(deadlineMs)||deadlineMs<1||deadlineMs>120000)throw Error('Prazo inválido');
 const inspect=services.inspect||inspectInput,execute=services.runMission||runMission;
 const started=Date.now(),info=file?await inspect(file):null,plan=planSupervision(state,lessons,request,info);
 if(!expected||!same(expected,plan))throw Error('Plano alterado; revise novamente');
 let graph=plan.graph,retained=0,attempted=0;
 const results=Object.create(null);
 const halted=()=>{if(signal?.aborted)return 'cancelado';if(Date.now()-started>=deadlineMs)return 'tempo limite';try{return isCurrent()?null:'contexto alterado';}catch{return 'contexto alterado';}};
 const finish=(status,error='')=>({ok:status==='concluído',status,error,plan,graph,progress:planStatus(graph),results,attempted,retained,elapsedMs:Date.now()-started});
 const event=(task,action,reason)=>{graph=recordPlanEvent(graph,{task,action,reason:text(reason,500),at:new Date().toISOString()},true);};
 while(true){
 const halt=halted();if(halt)return finish(halt);
 const p=planStatus(graph);if(p.done)return finish('concluído');
 const id=p.ready[0];if(!id||attempted>=plan.limits.stages)return finish('falha','Sem etapa pronta ou limite atingido');
 event(id,'iniciar','Etapa autorizada no plano revisado');attempted++;
 try{
 onProgress({stage:id,attempted,total:plan.limits.stages});
 let r;
 if(id==='memory')r={entries:plan.prior,warning:'Experiências anteriores não comprovam a situação atual.'};
 else if(id==='mission'){
 const remaining=deadlineMs-(Date.now()-started);if(remaining<1)throw Error('Tempo limite');
 r=await execute(state,plan.request,file,{expected:plan.mission,approved:true,signal,deadlineMs:remaining,onProgress:x=>onProgress({stage:id,attempted,total:plan.limits.stages,agent:x})});
 if(!r||!r.ok||r.status!=='concluído'||!same(r.plan,plan.mission)||!Array.isArray(r.rows)||r.rows.length!==plan.mission.steps.length||!r.rows.every((x,i)=>x.status==='ok'&&x.id===plan.mission.steps[i].id)||!r.results?.review)throw Error('Missão não concluída: '+String(r?.error||r?.status||'resultado inválido').slice(0,250));
 }
 else if(id==='diagnosis')r=investigate({symptom:plan.request.symptom,problem:plan.request.goal,revision:plan.request.revision});
 else if(id==='comparison')r=comparisonDraft(plan.request.goal,results.mission);
 else if(id==='review')r={mission:results.mission.status,cautions:results.mission.results.review.cautions??[],pending:['Revisar evidências e executar testes reais antes de modificar ou publicar.',...(results.diagnosis?['Hipóteses CP67 ainda não testadas.']:[]),...(results.comparison?['Comparação CP68 sem medições ou compatibilidade verificada.']:[])],warning:'Conclusão operacional, não aprovação de alteração nem prova de solução.'};
 else throw Error('Etapa fora do catálogo');
 const stop=halted();if(stop){event(id,'falhar','Etapa interrompida: '+stop);return finish(stop);}
 const serialized=JSON.stringify(r),bytes=new TextEncoder().encode(serialized).length;if(bytes>MAX_BYTES||retained+bytes>MAX_BYTES)throw Error('Limite de relatórios excedido');
 retained+=bytes;results[id]=JSON.parse(serialized);event(id,'concluir','Relatório local produzido; validade limitada ao escopo');
 }catch(e){event(id,'falhar',String(e?.message||e||'Erro').slice(0,500));return finish(halted()||'falha',String(e?.message||e).slice(0,300));}
 await new Promise(resolve=>setTimeout(resolve,0));
 }
}
export function formatSupervision(r){return 'Missão: '+r.plan.request.goal+'\nSituação: '+r.status+'\nEtapas concluídas: '+r.progress.completed+'/'+r.progress.total+'\n'+r.progress.rows.map(t=>t.title+' — '+t.status).join('\n')+(r.error?'\nErro: '+r.error:'')+'\n\n'+r.plan.warning;}
