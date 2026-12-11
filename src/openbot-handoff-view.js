import {BOT_ROLES,planBotJob,approveBotJob,botPrompt,resultTemplate,reviewBotResult,validateBotJob} from './openbot-handoff.js';
export function mountOpenBot(){
 const $=id=>document.getElementById(id),out=$('openbot-status');let pending=null,job=null,review=null,busy=false;
 for(const [id,label] of Object.entries(BOT_ROLES)){const o=document.createElement('option');o.value=id;o.textContent=label;$('openbot-role').append(o);}
 const lines=id=>$(id).value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const req=()=>({repository:$('openbot-repository').value,revision:$('openbot-revision').value,role:$('openbot-role').value,goal:$('openbot-goal').value,targets:lines('openbot-targets'),acceptance:lines('openbot-acceptance')});
 function reset(){pending=job=review=null;$('openbot-prompt').value='';$('openbot-result').value='';for(const id of ['openbot-approve','openbot-download','openbot-copy','openbot-review','openbot-report'])$(id).disabled=true;}
 function show(j){job=j;review=null;$('openbot-prompt').value=botPrompt(j);$('openbot-result').value=JSON.stringify(resultTemplate(j),null,2);for(const id of ['openbot-download','openbot-copy','openbot-review'])$(id).disabled=false;$('openbot-report').disabled=true;}
 for(const id of ['openbot-repository','openbot-revision','openbot-role','openbot-goal','openbot-targets','openbot-acceptance'])$(id).oninput=()=>{reset();out.textContent='Tarefa editada; prepare novamente.';};
 $('openbot-plan').onclick=()=>{if(busy)return;reset();try{pending=planBotJob(req());out.textContent=JSON.stringify(pending,null,2);$('openbot-approve').disabled=false;}catch(e){out.textContent=e.message;}};
 $('openbot-approve').onclick=async()=>{if(busy||!pending||!confirm('Autorizar somente a exportação da tarefa para revisão externa?'))return;busy=true;const before=pending;try{const j=await approveBotJob(req(),before,true);if(pending!==before)throw Error('Tarefa editada durante aprovação');show(j);out.textContent='Tarefa pronta. Copie o prompt para o agente externo ou baixe o JSON. Nenhuma tarefa foi enviada automaticamente.';}catch(e){out.textContent=e.message;}finally{busy=false;}};
 $('openbot-import').onchange=async()=>{if(busy)return;busy=true;reset();try{const f=$('openbot-import').files[0];if(!f||f.size>50000)throw Error('Selecione tarefa JSON de até 50 KB');const j=await validateBotJob(JSON.parse(await f.text()));show(j);out.textContent='Tarefa importada para revisão. SHA-256 confere, mas não autentica o autor.';}catch(e){out.textContent=e.message;}finally{busy=false;$('openbot-import').value='';}};
 $('openbot-copy').onclick=async()=>{if(!job)return;try{await navigator.clipboard.writeText(botPrompt(job));out.textContent='Prompt copiado.';}catch{out.textContent='Copie manualmente o texto do campo de prompt.';}};
 function download(name,data){const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 $('openbot-download').onclick=()=>{if(job)download('jarvis-agent-job.json',job);};
 $('openbot-result').oninput=()=>{review=null;$('openbot-report').disabled=true;};
 $('openbot-review').onclick=async()=>{if(!job||busy)return;busy=true;const current=job,raw=$('openbot-result').value;review=null;$('openbot-report').disabled=true;try{const r=await reviewBotResult(raw,current);if(job!==current||$('openbot-result').value!==raw)throw Error('Entrada alterada durante revisão');review=r;out.textContent=JSON.stringify(r,null,2);$('openbot-report').disabled=false;}catch(e){out.textContent=e.message;}finally{busy=false;}};
 $('openbot-report').onclick=()=>{if(review)download('jarvis-agent-review.json',review);};
 return {prepare(){out.textContent='Prepare uma tarefa para o Open Bot ou outro agente; exporte, execute externamente e revise o retorno.';}};
}
