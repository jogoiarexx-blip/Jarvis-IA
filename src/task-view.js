import {choose,record,loadHistory,prepareReport} from './experience.js';
import {actions} from './planner.js';
import {prepare,execute} from './cognition.js';
import {infer,normalize} from './core.js';
export function mountTasks(getData){
 const $=id=>document.getElementById(id), output=$('task-result'), download=$('task-download');
 let preview=null, url=null;
 let history=loadHistory(localStorage);
 function showHistory(){ $('experience-summary').textContent=history.length+' experiências · '+history.filter(r=>r.ok).length+' sucessos';$('experience-log').textContent=history.slice(-10).reverse().map(r=>r.at+' | '+r.goal+' | '+r.strategy+' | '+(r.ok?'sucesso':'falha')).join('\n');}
 showHistory();
 function clear(){preview=null;$('task-execute').disabled=true;download.hidden=true;if(url){URL.revokeObjectURL(url);url=null;}download.removeAttribute('href');}
 $('task-goal').oninput=()=>{clear();output.textContent='Gere um novo plano.';};
 $('task-plan').onclick=()=>{clear();const data=getData(),goal=normalize($('task-goal').value);preview={data:JSON.stringify(data),goal,strategy:choose(history,goal),plan:prepare(data,goal,history)};const p=preview.plan;output.textContent=p.ok?(p.steps.map((id,i)=>(i+1)+'. '+actions.find(a=>a.id===id).label).join('\n')||'Objetivo já conhecido; nenhuma ação necessária.'):p.reason;if(p.ok&&p.steps.length)output.textContent+='\nEstratégia: '+preview.strategy;$('task-execute').disabled=!p.ok||!p.steps.length;};
 $('task-execute').onclick=async()=>{
 if(!preview||preview.data!==JSON.stringify(getData())){clear();output.textContent='Memória alterada. Gere outro plano.';return;}
 if(!confirm('Autorizar execução do plano exibido?'))return;
 const data=JSON.parse(preview.data),goal=preview.goal,strategy=preview.strategy;clear();$('task-plan').disabled=true;$('task-goal').disabled=true;
 let report=null;
 try{const result=await execute(data,goal,{
 'prepare-report':()=>{report=prepareReport(data,[...infer(data.facts,data.rules).keys()],strategy);return true;},
 'verify-report':()=>!!report&&Array.isArray(report.conclusions)&&report.facts.every(f=>report.conclusions.includes(f)),
 'download-report':()=>{url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));download.href=url;download.hidden=false;return true;}
 },true);history=record(history,{goal,strategy,ok:result.ok,log:result.log});let warning='';try{localStorage.setItem('jarvis-experience-v1',JSON.stringify(history));}catch{warning='\nHistórico não persistido.';}showHistory();output.textContent=result.log.join('\n')+(result.ok?'\nPlano concluído.':'\nExecução interrompida.')+warning;}catch(e){output.textContent=e.message;}finally{$('task-plan').disabled=false;$('task-goal').disabled=false;}
 };
}
