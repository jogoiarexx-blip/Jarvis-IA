import {PLAN_KEY,makePlan,readPlan,planStatus,recordPlanEvent,revisePlan,formatPlan,parseTaskDraft,formatTaskDraft,SAMPLE_TASKS,draftFailureInvestigation} from './dynamic-plan.js';
import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
export function mountDynamicPlan({onInvestigate}={}){
 const $=id=>document.getElementById(id),out=$('dynamic-result'),draft=$('dynamic-tasks');let last=null;
 const project=()=>{if($('dynamic-scope').value==='geral')return null;const s=validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));if(!s.active)throw Error('Selecione um projeto ativo');return s.active;};
 function current(){const p=readPlan(localStorage);if(p&&p.project!==project())throw Error('Plano pertence a outro escopo; selecione o escopo original');return p;}
 function run(fn){try{fn();}catch(e){out.textContent=e.message;}}
 function failureSelection(){const button=$('dynamic-failure-investigate'),context=$('dynamic-failure-context');button.disabled=true;context.textContent='';try{const p=current();if(!p)return;const d=draftFailureInvestigation(p,$('dynamic-task').value);context.textContent=d.task+' — '+d.title+'\nFalha declarada: '+d.problem+'\nRevisão: '+(d.revision||'não informada')+'\nTarefas bloqueadas: '+(d.blocked.join(', ')||'nenhuma')+'\nFalhas anteriores registradas nesta tarefa: '+(d.history.filter(e=>e.action==='falhar').length-1);button.disabled=typeof onInvestigate!=='function'||!$('dynamic-failure-category').value;}catch{}}
 function refresh(){last=null;$('dynamic-events').replaceChildren();$('dynamic-task').replaceChildren();$('dynamic-export').disabled=true;$('dynamic-event-save').disabled=true;
 run(()=>{const p=current();out.textContent=formatPlan(p);if(!p)return;const s=planStatus(p);last=p;$('dynamic-export').disabled=false;
 for(const t of s.rows){const o=document.createElement('option');o.value=t.id;o.textContent=t.id+' — '+t.status;$('dynamic-task').append(o);}
 for(const e of p.events.slice().reverse()){const el=document.createElement('p');el.textContent=e.at+' | '+e.task+' | '+e.action+' | '+e.reason;$('dynamic-events').append(el);}
 $('dynamic-event-save').disabled=false;});failureSelection();}
 function save(p){localStorage.setItem(PLAN_KEY,JSON.stringify(p));refresh();}
 $('dynamic-example').onclick=()=>{if(confirm('Preencher modelo de otimização sem aprovar o plano?'))draft.value=formatTaskDraft(SAMPLE_TASKS);};
 $('dynamic-create').onclick=()=>run(()=>{const old=readPlan(localStorage);if(old)throw Error('Já existe um plano local; exporte e arquive antes de criar outro.');const p=makePlan({goal:$('dynamic-goal').value,project:project(),revision:$('dynamic-revision').value,tasks:parseTaskDraft(draft.value)},true);if(confirm('Aprovar plano de trabalho? Nenhuma tarefa será executada.'))save(p);});
 $('dynamic-load').onclick=()=>run(()=>{const p=current();if(!p)throw Error('Nenhum plano');$('dynamic-goal').value=p.goal;$('dynamic-revision').value=p.revision;draft.value=formatTaskDraft(p.tasks);});
 $('dynamic-revise').onclick=()=>run(()=>{const p=current();if(!p)throw Error('Nenhum plano');if($('dynamic-goal').value.trim()!==p.goal||$('dynamic-revision').value.trim()!==p.revision)throw Error('Objetivo e revisão não mudam no plano aprovado');const next=revisePlan(p,parseTaskDraft(draft.value),true);if(confirm('Aprovar revisão de tarefas e prioridades?'))save(next);});
 $('dynamic-event-save').onclick=()=>run(()=>{const p=current();if(!p)throw Error('Nenhum plano');const e={task:$('dynamic-task').value,action:$('dynamic-action').value,reason:$('dynamic-reason').value,at:new Date().toISOString()},next=recordPlanEvent(p,e,true);if(confirm('Registrar resultado declarado da tarefa?')){save(next);$('dynamic-reason').value='';}});
 $('dynamic-scope').onchange=refresh;
 $('dynamic-task').onchange=failureSelection;$('dynamic-failure-category').onchange=failureSelection;
 $('dynamic-failure-investigate').onclick=async()=>{try{const p=current(),d=draftFailureInvestigation(p,$('dynamic-task').value),category=$('dynamic-failure-category').value;if(!category)throw Error('Selecione a categoria');if(!confirm('Preparar investigação desta falha? Nenhuma tarefa ou código será alterado.'))return;await onInvestigate(d,category,p);}catch(e){out.textContent=e.message;}};
 $('dynamic-export').onclick=()=>run(()=>{const p=current();if(!p)return;const u=URL.createObjectURL(new Blob([JSON.stringify({plan:p,status:planStatus(p)},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-plano.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
 $('dynamic-archive').onclick=()=>run(()=>{const p=current();if(!p)return;if(confirm('Remover plano local? Exporte antes para preservar o histórico.')){localStorage.removeItem(PLAN_KEY);refresh();}});
 refresh();return {refresh,prepare(goal){$('dynamic-goal').value=goal;}};
}
