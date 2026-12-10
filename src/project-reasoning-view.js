import {PROJECT_KEY,emptyProjects,validateProjects,recordProject} from './project-memory.js';
import {reasonProject,DIAGNOSTICS,atom} from './project-reasoning.js';
export function mountProjectReasoning(){
 const $=id=>document.getElementById(id),out=$('reason-result');let last=null;
 function load(){return validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));}
 function current(){const s=load(),p=s.projects.find(p=>p.id===s.active);if(!p)throw Error('Selecione um projeto na Memória de projetos');$('reason-project').textContent='Projeto ativo: '+p.name;return {s,p};}
 function run(goal){const {s,p}=current();last=reasonProject(s,p.id,goal,{revision:$('reason-revision').value,customRules:$('reason-rules').value,diagnostics:$('reason-diagnostics').checked});return last;}
 function action(fn){return ()=>{try{fn();}catch(e){last=null;out.textContent=e.message;}};}
 $('reason-run').onclick=action(()=>{out.textContent=JSON.stringify(run($('reason-goal').value),null,2);});
 $('reason-evidence').onclick=action(()=>{const {s,p}=current(),topic=atom($('reason-atom').value);if(topic.startsWith('não: '))throw Error('Informe a proposição afirmativa e selecione sim/não');const source=$('reason-source').value.trim();if(!source)throw Error('Informe a fonte da medição ou teste');if(!confirm('Registrar no projeto '+p.name+' como evidência verificada por você? '+topic+' = '+$('reason-value').value))return;
 const next=recordProject(s,p.id,{id:crypto.randomUUID(),kind:'auditoria',state:'verificado pelo usuário',topic,claim:$('reason-value').value,source,revision:$('reason-revision').value,at:new Date().toISOString(),supersedes:null},true);localStorage.setItem(PROJECT_KEY,JSON.stringify(next));last=null;out.textContent='Evidência registrada. Revise divergências na Memória de projetos.';});
 $('reason-catalog').onclick=action(()=>{out.textContent=JSON.stringify(DIAGNOSTICS,null,2);});
 $('reason-export').onclick=action(()=>{if(!last)throw Error('Execute uma análise primeiro');const u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-raciocinio.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});
 for(const id of ['reason-goal','reason-rules','reason-revision','reason-diagnostics'])$(id).oninput=()=>{last=null;};
 try{current();}catch(e){$('reason-project').textContent=e.message;}
 return {query(goal){$('reason-goal').value=goal;const r=run(goal);out.textContent=JSON.stringify(r,null,2);return 'Projeto: '+r.project+'\nObjetivo: '+r.goal+'\nSituação: '+r.status+'\n'+(r.proof.length?'Evidências e regras:\n'+r.proof.map(x=>x.atom+' — '+(x.kind==='evidence'?x.sources.map(s=>s.source+(s.revision?' ('+s.revision+')':'')).join('; '):x.rule+' ← '+x.premises.join(' + '))).join('\n'):'Lacunas e alternativas:\n'+r.alternatives.map(a=>[...a.missing,...a.blocked,...a.cycles.map(c=>'ciclo: '+c),...(a.limited?['limite atingido']:[])].join(' + ')||'Sem plano').join('\nOU\n'))+'\n'+r.warning;}};
}
