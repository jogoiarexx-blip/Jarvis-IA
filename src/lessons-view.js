import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
import {LESSON_KEY,readLessons,saveLesson,deleteLesson,recallLessons,formatLessons} from './lessons.js';
export function lessonProject(storage,project){
 if(!project)return null;
 const p=validateProjects(JSON.parse(storage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));
 if(!p.active)throw Error('Selecione um projeto ativo primeiro');return p.active;
}
export function mountLessons(){
 const $=id=>document.getElementById(id),out=$('lesson-result');
 const scope=()=>lessonProject(localStorage,$('lesson-scope').value==='project');
 function run(fn){try{fn();}catch(e){out.textContent=e.message;}}
 function refresh(){run(()=>{const project=scope(),list=$('lesson-list');list.replaceChildren();const rows=readLessons(localStorage).entries.filter(x=>x.project===project);$('lesson-stats').textContent=rows.length+' experiências neste escopo';
 for(const r of rows){const p=document.createElement('p'),b=document.createElement('button');p.textContent=r.problem+' — '+r.outcome+' | '+r.revision+' ';b.type='button';b.textContent='Excluir';b.onclick=()=>run(()=>{if(scope()!==project)throw Error('Escopo alterado; reabra o painel');if(confirm('Excluir experiência revisada?')){localStorage.setItem(LESSON_KEY,JSON.stringify(deleteLesson(readLessons(localStorage),r.id,project,true)));refresh();out.textContent='Experiência excluída.';}});p.append(b);list.append(p);}
 });}
 $('lesson-scope').onchange=()=>{out.textContent='';$('lesson-list').replaceChildren();$('lesson-stats').textContent='';refresh();};
 $('lesson-save').onclick=()=>run(()=>{const project=scope(),r={id:crypto.randomUUID(),project,problem:$('lesson-problem').value,attempt:$('lesson-attempt').value,evidence:$('lesson-evidence').value,revision:$('lesson-revision').value,outcome:$('lesson-outcome').value,at:new Date().toISOString()};
 const next=saveLesson(readLessons(localStorage),r,true);if(!confirm('Registrar esta experiência como resultado declarado? Não executa nenhuma ação.'))return;
 localStorage.setItem(LESSON_KEY,JSON.stringify(next));refresh();out.textContent='Experiência registrada.';});
 $('lesson-search').onclick=()=>run(()=>{out.textContent=formatLessons(recallLessons(readLessons(localStorage),scope(),$('lesson-query').value));});
 refresh();return {refresh};
}
