import {plan,executePlan,actions} from './planner.js';
import {infer} from './core.js';
export function mountTasks(getData){
 const $=id=>document.getElementById(id), output=$('task-result'), download=$('task-download');
 let preview=null, url=null;
 function clear(){preview=null;$('task-execute').disabled=true;download.hidden=true;if(url){URL.revokeObjectURL(url);url=null;}download.removeAttribute('href');}
 $('task-goal').oninput=()=>{clear();output.textContent='Gere um novo plano.';};
 $('task-plan').onclick=()=>{clear();const data=getData(),goal=$('task-goal').value;preview={data:JSON.stringify(data),goal,plan:plan(data,goal)};const p=preview.plan;output.textContent=p.ok?(p.steps.map((id,i)=>(i+1)+'. '+actions.find(a=>a.id===id).label).join('\n')||'Objetivo já conhecido; nenhuma ação necessária.'):p.reason;$('task-execute').disabled=!p.ok||!p.steps.length;};
 $('task-execute').onclick=async()=>{
 if(!preview||preview.data!==JSON.stringify(getData())){clear();output.textContent='Memória alterada. Gere outro plano.';return;}
 if(!confirm('Autorizar execução do plano exibido?'))return;
 const data=JSON.parse(preview.data),goal=preview.goal;clear();$('task-plan').disabled=true;$('task-goal').disabled=true;
 let report=null;
 try{const result=await executePlan(data,goal,{
 'prepare-report':()=>{report={facts:data.facts,rules:data.rules,conclusions:[...infer(data.facts,data.rules).keys()]};return true;},
 'verify-report':()=>!!report&&Array.isArray(report.conclusions)&&report.facts.every(f=>report.conclusions.includes(f)),
 'download-report':()=>{url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));download.href=url;download.hidden=false;return true;}
 },true);output.textContent=result.log.join('\n')+(result.ok?'\nPlano concluído.':'\nExecução interrompida.');}catch(e){output.textContent=e.message;}finally{$('task-plan').disabled=false;$('task-goal').disabled=false;}
 };
}
