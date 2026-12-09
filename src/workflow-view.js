import {parseWorkflow,compileWorkflow,runWorkflow} from './workflow.js';
import {evaluateWorkflows} from './workflow-evaluation.js';
import {inspectInput,TOOL_HISTORY,validateToolHistory,recordTool} from './tool-router.js';
export function mountWorkflow(){
 const $=id=>document.getElementById(id),out=$('flow-result'),root=$('flow-outputs');let pending=null,busy=false,controller=null;
 function history(){try{return validateToolHistory(JSON.parse(localStorage.getItem(TOOL_HISTORY)||'[]'));}catch{return [];}}
 function invalidate(){pending=null;$('flow-run').disabled=true;root.replaceChildren();}
 function lock(v){busy=v;for(const id of ['flow-command','flow-file','flow-plan','flow-sep','flow-evaluate'])$(id).disabled=v;$('flow-run').disabled=v||!pending;$('flow-stop').disabled=!v;}
 for(const id of ['flow-command','flow-file','flow-sep'])$(id).oninput=()=>{if(!busy)invalidate();};
 $('flow-plan').onclick=async()=>{if(busy)return;invalidate();lock(true);try{const command=$('flow-command').value,parsed=parseWorkflow(command);if(!parsed.ok){out.textContent=parsed.reason;return;}const file=$('flow-file').files[0],h=history(),plan=compileWorkflow(parsed,await inspectInput(file),h);out.textContent=JSON.stringify(plan,null,2);if(plan.ok)pending={command,file,h,plan,delimiter:$('flow-sep').value};}catch(e){out.textContent=e.message;}finally{lock(false);}};
 $('flow-run').onclick=async()=>{if(busy||!pending||!confirm('Executar exatamente as etapas revisadas, em ordem? O original permanece intacto. O plano para ao falhar.'))return;const p=pending;lock(true);controller=new AbortController();try{const r=await runWorkflow(p.file,p.command,{approved:true,expected:p.plan,history:p.h,delimiter:p.delimiter,signal:controller.signal,onProgress:(i,n)=>{out.textContent='Etapa '+i+' / '+n;}});
 out.textContent=JSON.stringify({...r,rows:r.rows.map(x=>({...x,result:x.result?.kind==='file'?{kind:'file',name:x.result.name,bytes:x.result.blob.size,integrity:x.result.integrity}:x.result?.kind==='report'?{kind:'report',summary:'Relatório disponível para download'}:undefined}))},null,2);
 for(const row of r.rows){if(row.status!=='ok')continue;const x=row.result,b=document.createElement('button');b.textContent='Etapa '+row.number+' — baixar '+(x.name||'relatório JSON');b.onclick=()=>{const blob=x.kind==='file'?x.blob:new Blob([JSON.stringify(x.report,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=x.name||'jarvis-etapa-'+row.number+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};root.append(b);}
 try{let h=history();for(const row of r.rows)if(row.goal)for(const a of row.attempts||[])h=recordTool(h,row.goal,a.strategy,a.ok);localStorage.setItem(TOOL_HISTORY,JSON.stringify(h));}catch{out.textContent+='\nHistórico indisponível.';}
 }catch(e){out.textContent=e.message;}finally{controller=null;pending=null;lock(false);}};
 $('flow-stop').onclick=()=>controller?.abort();
 $('flow-evaluate').onclick=()=>{if(!busy)out.textContent=JSON.stringify(evaluateWorkflows(),null,2);};
 return {prepareFromChat(command){if(busy)return 'Plano em execução.';invalidate();$('flow-command').value=command;return 'Comando preparado em Planos de múltiplas etapas. Escolha um arquivo e revise o plano antes de executar.';}};
}
