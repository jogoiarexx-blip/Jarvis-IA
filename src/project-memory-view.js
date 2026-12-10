import {PROJECT_KEY,KINDS,STATES,emptyProjects,validateProjects,addProject,selectProject,removeProject,recordProject,activeRecords,projectConflicts,retrieveProject,projectSummary,formatProjectMatches,auditDraft} from './project-memory.js';
export function mountProjectMemory(){
 const $=id=>document.getElementById(id),out=$('project-result');let state=emptyProjects(),replacement=null;
 function load(){try{return validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));}catch(e){throw Error('Memória inválida; revise o backup antes de sobrescrever.');}}
 function save(s){const clean=validateProjects(s);localStorage.setItem(PROJECT_KEY,JSON.stringify(clean));state=clean;render();}
 function current(){state=load();const p=state.projects.find(p=>p.id===state.active);if(!p)throw Error('Selecione ou crie um projeto primeiro');return p;}
 function option(root,value,label=value){const o=document.createElement('option');o.value=value;o.textContent=label;root.append(o);}
 function fill(r){$('project-kind').value=r.kind;$('project-state').value=r.state;$('project-topic').value=r.topic;$('project-claim').value=r.claim;$('project-source').value=r.source;$('project-revision').value=r.revision??'';}
 function reset(){replacement=null;$('project-kind').disabled=false;$('project-topic').disabled=false;$('project-record').textContent='Salvar registro revisado';fill({kind:KINDS[0],state:STATES[0],topic:'',claim:'',source:'',revision:''});}
 function render(){const select=$('project-select'),list=$('project-records');select.replaceChildren();option(select,'','Nenhum projeto');for(const p of state.projects)option(select,p.id,p.name);select.value=state.active??'';list.replaceChildren();const p=state.projects.find(x=>x.id===state.active);$('project-count').textContent=state.projects.length+' / 20 projetos · '+(p?p.records.length:0)+' registros neste projeto';if(!p)return;
 const active=new Set(activeRecords(p).map(r=>r.id)),conflicts=new Set(projectConflicts(p).flatMap(x=>x.ids));
 for(const r of [...p.records].reverse()){if(!$('project-history').checked&&!active.has(r.id))continue;const box=document.createElement('div'),pre=document.createElement('pre');pre.textContent=r.kind+' | '+r.topic+' | '+r.state+(active.has(r.id)?'':' | histórico')+(conflicts.has(r.id)?' | divergência':'')+'\n'+r.claim+'\nFonte: '+r.source+(r.revision?' | '+r.revision:'')+' | '+r.at.slice(0,10);box.append(pre);if(active.has(r.id)){const b=document.createElement('button');b.textContent='Revisar este registro';b.onclick=()=>{replacement=r.id;fill(r);$('project-kind').disabled=true;$('project-topic').disabled=true;$('project-record').textContent='Salvar revisão, mantendo histórico';};box.append(b);}list.append(box);}
 }
 function action(fn){return ()=>{try{fn();}catch(e){out.textContent=e.message;}};}
 for(const k of KINDS)option($('project-kind'),k);for(const s of STATES)option($('project-state'),s);
 $('project-create').onclick=action(()=>{if(!confirm('Criar memória local deste projeto?'))return;save(addProject(load(),{id:crypto.randomUUID(),name:$('project-name').value,description:$('project-description').value,repository:$('project-repository').value},true));reset();out.textContent='Projeto criado.';});
 $('project-select').onchange=action(()=>{save(selectProject(load(),$('project-select').value||null));reset();out.textContent='Contexto alterado; registros de outros projetos não são consultados.';});
 $('project-new-record').onclick=reset;
 $('project-record').onclick=action(()=>{const p=current(),r={id:crypto.randomUUID(),kind:$('project-kind').value,state:$('project-state').value,topic:$('project-topic').value,claim:$('project-claim').value,source:$('project-source').value,revision:$('project-revision').value,at:new Date().toISOString(),supersedes:replacement};if(!confirm('Salvar em '+p.name+'? Confira fonte, estado e conteúdo.'))return;save(recordProject(state,p.id,r,true));reset();out.textContent='Registro salvo; divergências: '+projectConflicts(state.projects.find(x=>x.id===p.id)).length;});
 $('project-history').onchange=action(()=>{state=load();render();});
 $('project-summary').onclick=action(()=>{const p=current();out.textContent=JSON.stringify(projectSummary(state,p.id),null,2);});
 $('project-search').onclick=action(()=>{out.textContent=query($('project-query').value,$('project-history').checked);});
 $('project-delete').onclick=action(()=>{const p=current();if(confirm('Excluir todo o projeto '+p.name+' e seus registros locais?')){save(removeProject(state,p.id,true));reset();out.textContent='Projeto excluído.';}});
 function pairs(){try{return JSON.parse(localStorage.getItem('jarvis-associations-v1')||'[]');}catch{return [];}}
 function query(q,history=false){const p=current();let rows;try{rows=retrieveProject(state,p.id,q,{pairs:pairs(),includeHistory:history});}catch{rows=retrieveProject(state,p.id,q,{includeHistory:history});}return 'Projeto: '+p.name+'\n'+(formatProjectMatches(rows)||'Nenhum registro relacionado.');}
 try{state=load();render();}catch(e){out.textContent=e.message;}reset();
 return {refresh(){state=load();render();},query,prepareAudit(report,source){const p=current(),d=auditDraft(report,source);reset();fill(d);out.textContent='Rascunho para '+p.name+'. Confirme projeto, fonte e versão antes de salvar.';},suggest(q){try{return query(q);}catch{return '';}}};
}
