// CP69: supervised adaptive task graph. Scheduling suggestions, not action execution.
export const PLAN_KEY='jarvis-dynamic-plan-v1';
const MAX_TASKS=30,MAX_EVENTS=150;
const field=(s,max,empty=false)=>{if(typeof s!=='string'||s.length>max||s.includes('\0')||(!empty&&!s.trim()))throw Error('Campo inválido');return s.trim();};
const id=s=>{if(typeof s!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(s))throw Error('Identificador inválido');return s;};
const states=['pendente','em andamento','concluída','falhou'];
const actions=['iniciar','concluir','falhar','tentar novamente'];
export function validatePlan(s){
 if(!s||s.version!==1||!Array.isArray(s.tasks)||!s.tasks.length||s.tasks.length>MAX_TASKS||!Array.isArray(s.events)||s.events.length>MAX_EVENTS)throw Error('Plano inválido ou limite atingido');
 const goal=field(s.goal,500),project=s.project===null?null:id(s.project),revision=field(s.revision,120,true),ids=new Set();
 const tasks=s.tasks.map(t=>{
 if(!t||ids.has(id(t.id))||!Number.isInteger(t.priority)||t.priority<1||t.priority>5||!Array.isArray(t.deps)||t.deps.length>MAX_TASKS)throw Error('Tarefa inválida');ids.add(t.id);
 const deps=t.deps.map(id);if(new Set(deps).size!==deps.length||deps.includes(t.id))throw Error('Dependências inválidas');
 return {id:t.id,title:field(t.title,240),priority:t.priority,deps};
 });
 const byId=new Map(tasks.map(t=>[t.id,t]));const visiting=new Set(),done=new Set();
 function visit(k){if(visiting.has(k))throw Error('Ciclo de dependências');if(done.has(k))return;const t=byId.get(k);if(!t)throw Error('Dependência inexistente: '+k);visiting.add(k);for(const d of t.deps)visit(d);visiting.delete(k);done.add(k);}
 for(const t of tasks)visit(t.id);
 const state=new Map(tasks.map(t=>[t.id,'pendente']));let chars=0;
 const events=s.events.map(e=>{
 if(!e||!byId.has(e.task)||!actions.includes(e.action)||typeof e.at!=='string'||e.at.length>32||!Number.isFinite(Date.parse(e.at)))throw Error('Evento inválido');
 const reason=field(e.reason,500);chars+=reason.length;if(chars>60000)throw Error('Histórico excede limite');
 const old=state.get(e.task),task=byId.get(e.task);
 if(e.action==='iniciar'){if(old!=='pendente'||!task.deps.every(d=>state.get(d)==='concluída'))throw Error('Tarefa não está pronta');state.set(e.task,'em andamento');}
 else if(e.action==='tentar novamente'){if(old!=='falhou')throw Error('Somente tarefa com falha pode ser reaberta');state.set(e.task,'pendente');}
 else {if(old!=='em andamento')throw Error('Tarefa precisa estar em andamento');state.set(e.task,e.action==='concluir'?'concluída':'falhou');}
 return {task:e.task,action:e.action,reason,at:e.at};
 });
 return {version:1,goal,project,revision,tasks,events};
}
export function makePlan({goal,project=null,revision='',tasks},approved){if(approved!==true)throw Error('Revisão necessária');return validatePlan({version:1,goal,project,revision,tasks,events:[]});}
export function planStatus(s){
 s=validatePlan(s);const map=new Map(s.tasks.map(t=>[t.id,'pendente']));
 for(const e of s.events)map.set(e.task,{'iniciar':'em andamento','concluir':'concluída','falhar':'falhou','tentar novamente':'pendente'}[e.action]);
 const byId=new Map(s.tasks.map(t=>[t.id,t]));
 function failedDeps(t){const failed=new Set(),seen=new Set();function walk(k){if(seen.has(k))return;seen.add(k);if(map.get(k)==='falhou')failed.add(k);for(const d of byId.get(k).deps)walk(d);}for(const d of t.deps)walk(d);return [...failed];}
 const rows=s.tasks.map(t=>{const state=map.get(t.id),waiting=t.deps.filter(d=>map.get(d)!=='concluída'),failed=failedDeps(t);return {...t,state,waiting,failed,status:state==='pendente'?(failed.length?'bloqueada por falha':waiting.length?'aguardando dependências':'pronta'):state};});
 const ready=rows.filter(t=>t.status==='pronta').sort((a,b)=>b.priority-a.priority||s.tasks.indexOf(byId.get(a.id))-s.tasks.indexOf(byId.get(b.id)));
 return {rows,ready:ready.map(t=>t.id),completed:rows.filter(t=>t.state==='concluída').length,total:rows.length,failed:rows.filter(t=>t.state==='falhou').length,done:rows.every(t=>t.state==='concluída')};
}
export function recordPlanEvent(s,event,approved){if(approved!==true)throw Error('Autorização necessária');s=validatePlan(s);return validatePlan({...s,events:[...s.events,event]});}
export function revisePlan(s,tasks,approved){
 if(approved!==true)throw Error('Revisão necessária');s=validatePlan(s);
 if(!Array.isArray(tasks))throw Error('Tarefas inválidas');
 const old=new Map(s.tasks.map(t=>[t.id,t])),next=new Map(tasks.map(t=>[t.id,t]));
 // Once attempted, a task's identity, dependencies and title remain auditable.
 for(const e of s.events){const a=old.get(e.task),b=next.get(e.task);if(!b||a.title!==b.title||JSON.stringify(a.deps)!==JSON.stringify(b.deps))throw Error('Não altere ou remova tarefas já iniciadas');}
 return validatePlan({...s,tasks});
}
export function readPlan(storage){const raw=storage.getItem(PLAN_KEY);return raw===null?null:validatePlan(JSON.parse(raw));}
export function formatPlan(s){if(!s)return 'Nenhum plano aprovado. Abra Planejamento dinâmico para preparar um.';s=validatePlan(s);const p=planStatus(s);return ('Objetivo: '+s.goal+'\nProgresso: '+p.completed+'/'+p.total+' | Falhas: '+p.failed+'\nPróximas tarefas prontas (prioridade): '+(p.ready.join(', ')||'nenhuma')+'\n\n'+p.rows.map(t=>t.id+' — '+t.title+' | '+t.status+(t.failed.length?' | falhas: '+t.failed.join(', '):t.waiting.length?' | aguarda: '+t.waiting.join(', '):'')).join('\n')).slice(0,3600)+'\nResultados declarados; nenhuma tarefa é executada automaticamente.';}
export function parseTaskDraft(text){
 if(typeof text!=='string'||text.length>15000)throw Error('Rascunho inválido');
 return text.split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{const a=line.split('|').map(x=>x.trim());if(a.length!==4)throw Error('Linha '+(i+1)+': use id | prioridade | dependências | título');return {id:a[0],priority:a[1]?Number(a[1]):NaN,deps:a[2]?a[2].split(',').map(x=>x.trim()):[],title:a[3]};});
}
export const formatTaskDraft=tasks=>tasks.map(t=>[t.id,t.priority,t.deps.join(','),t.title].join(' | ')).join('\n');
export const SAMPLE_TASKS=Object.freeze([
 {id:'baseline',priority:5,deps:[],title:'Registrar baseline e cenário reproduzível'},
 {id:'auditoria',priority:4,deps:['baseline'],title:'Investigar gargalos e revisar evidências'},
 {id:'comparar',priority:4,deps:['auditoria'],title:'Comparar alternativas e selecionar candidata'},
 {id:'implementar',priority:3,deps:['comparar'],title:'Implementar alteração isolada na build de teste'},
 {id:'testar',priority:5,deps:['implementar'],title:'Executar testes A/B e revisar regressões'},
 {id:'revisar',priority:5,deps:['testar'],title:'Revisar evidências e decidir sobre publicação'}
].map(t=>Object.freeze({...t,deps:Object.freeze(t.deps)})));

// Only currently failed tasks can seed an investigation. Evidence remains user-declared.
export function draftFailureInvestigation(plan,taskId){
 const p=validatePlan(plan),status=planStatus(p),task=status.rows.find(t=>t.id===taskId);
 if(!task||task.state!=='falhou')throw Error('Selecione uma tarefa atualmente com falha');
 const history=p.events.filter(e=>e.task===taskId),failure=history.at(-1);
 if(failure?.action!=='falhar')throw Error('Falha atual não localizada');
 return {task:taskId,title:task.title,goal:p.goal,project:p.project,scope:p.project===null?'geral':'projeto',revision:p.revision,problem:failure.reason,at:failure.at,history,blocked:status.rows.filter(t=>t.failed.includes(taskId)).map(t=>t.id),warning:'Falha declarada, não causa comprovada. Reproduza na revisão indicada, compare experiências no mesmo escopo, teste uma candidata isolada e registre o resultado. Nenhum código será alterado.'};
}
