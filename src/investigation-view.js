import {hypotheses,investigate,priorExperiences,formatInvestigation,patchInvestigationContext} from './investigation.js';
import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
export function mountInvestigation(){
 const $=id=>document.getElementById(id),out=$('investigate-result'),root=$('investigate-tests');let fields=new Map(),last=null,pending=null,epoch=0,busy=false,triage=null,triageEpoch=0,triageBusy=false,chosenFile=null;
 const patchFile=()=>chosenFile||$('investigate-patch-file').files[0];
 function triageButtons(){$('investigate-triage-run').disabled=triageBusy||!last||!$('investigate-triage-files').files.length;const row=triage?.files.find(f=>f.name===$('investigate-triage-choice').value);$('investigate-triage-use').disabled=busy||triageBusy||!row||!/\.(?:js|mjs|cjs|json)$/i.test(row.name);}
 function invalidateTriage(){triageEpoch++;triage=null;chosenFile=null;$('investigate-triage-result').textContent='';$('investigate-triage-choice').replaceChildren();triageButtons();invalidatePatch();}
 const scope=()=>{const s=$('investigate-scope').value;const project=s==='projeto'?validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects()))).active:null;if(s==='projeto'&&!project)throw Error('Selecione projeto ativo');return {scope:s,project};};
 function patchButtons(){$('investigate-patch-prepare').disabled=busy||!last||!patchFile();$('investigate-patch-validate').disabled=busy||!pending;triageButtons();}
 function invalidatePatch(){epoch++;pending=null;$('investigate-patch-result').textContent='';$('investigate-patch-outputs').replaceChildren();patchButtons();}
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function checkContext(context){if(!last||JSON.stringify(scope())!==JSON.stringify({scope:context.scope,project:context.project})||last.project!==context.project||last.scope!==context.scope)throw Error('Escopo ou investigação alterados; prepare novamente.');}
 function clear(){last=null;invalidateTriage();out.textContent='';$('investigate-detail').textContent='';$('investigate-export').disabled=true;}
 function refresh(){clear();fields=new Map();root.replaceChildren();for(const h of hypotheses($('investigate-category').value)){const title=document.createElement('h3');title.textContent=h.title;root.append(title);
 for(const t of h.tests){const section=document.createElement('fieldset'),legend=document.createElement('legend'),p=document.createElement('p'),label=document.createElement('label'),select=document.createElement('select'),evLabel=document.createElement('label'),ev=document.createElement('textarea');legend.textContent=t.protocol;p.textContent='Apoia: '+t.support+' | Enfraquece: '+t.against;label.textContent='Resultado observado ';for(const status of ['não testado','apoia','enfraquece','inconclusivo']){const o=document.createElement('option');o.value=status;o.textContent=status;select.append(o);}label.append(select);evLabel.textContent='Evidência / medição ';ev.maxLength=500;ev.rows=2;ev.disabled=true;evLabel.append(ev);section.append(legend,p,label,evLabel);root.append(section);fields.set(t.id,{select,ev});select.onchange=()=>{ev.disabled=select.value==='não testado';if(ev.disabled)ev.value='';clear();};ev.oninput=clear;}}
 }
 function run(){invalidateTriage();try{const observations=Object.fromEntries([...fields].map(([id,{select,ev}])=>[id,{status:select.value,evidence:ev.value}]));const r=investigate({symptom:$('investigate-category').value,problem:$('investigate-problem').value,revision:$('investigate-revision').value,observations}),prior=priorExperiences(localStorage,$('investigate-scope').value,r.problem,r.revision);last={...r,prior,...scope()};patchButtons();out.textContent=formatInvestigation(r,prior);$('investigate-detail').textContent=JSON.stringify(last,null,2);$('investigate-export').disabled=false;}catch(e){clear();out.textContent=e.message;}}
 $('investigate-category').onchange=refresh;for(const id of ['investigate-scope','investigate-problem','investigate-revision'])$(id).oninput=()=>{refresh();};$('investigate-run').onclick=run;
 $('investigate-patch-file').onchange=()=>{chosenFile=null;invalidatePatch();};
 $('investigate-triage-files').onchange=invalidateTriage;
 $('investigate-triage-choice').onchange=triageButtons;
 $('investigate-triage-run').onclick=async()=>{if(triageBusy||!last)return;invalidateTriage();const token=triageEpoch;triageBusy=true;triageButtons();try{
 const context=last,files=Array.from($('investigate-triage-files').files);checkContext(context);
 if(!files.length||files.length>16||files.some(f=>!f.size||f.size>800000||! /\.(?:js|mjs|cjs|ts|tsx|jsx|json)$/i.test(f.name))||files.reduce((n,f)=>n+f.size,0)>4000000)throw Error('Selecione até 16 arquivos suportados, 800 KB por arquivo e 4 MB no total.');
 const sources=[];for(const f of files){sources.push({path:f.name,text:new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())});if(token!==triageEpoch)return;}
 const m=await import('./code-audit.js');if(token!==triageEpoch)return;checkContext(context);const report=m.triageProject(sources,context);triage={files,context,report};$('investigate-triage-result').textContent=JSON.stringify(report,null,2);
 for(const c of report.candidates){const option=document.createElement('option');option.value=c.path;option.textContent=c.path+' — prioridade '+c.score;$('investigate-triage-choice').append(option);}
 }catch(e){if(token===triageEpoch)$('investigate-triage-result').textContent=e.message;}finally{triageBusy=false;triageButtons();}};
 $('investigate-triage-use').onclick=()=>{try{if(!triage||busy)throw Error('Analise os arquivos primeiro');checkContext(triage.context);const f=triage.files.find(f=>f.name===$('investigate-triage-choice').value);if(!f||! /\.(?:js|mjs|cjs|json)$/i.test(f.name))throw Error('Arquivo sem suporte a patches');if(!confirm('Usar '+f.name+' como arquivo suspeito? Nenhuma correção será aplicada.'))return;$('investigate-patch-file').value='';chosenFile=f;invalidatePatch();$('investigate-patch-result').textContent='Arquivo selecionado da triagem: '+f.name;}catch(e){$('investigate-triage-result').textContent=e.message;}};
 $('investigate-patch-prepare').onclick=async()=>{if(busy)return;invalidatePatch();const token=epoch;busy=true;patchButtons();try{
 const f=patchFile();if(!f||!last)throw Error('Execute a investigação e selecione um arquivo');
 const context=patchInvestigationContext(last,last.scope,last.project,f.name);checkContext(context);
 const m=await import('./chat-attachments.js'),plan=await m.prepareAttachment(f,'propor correções');
 if(token!==epoch)return;checkContext(context);pending={f,plan,context};
 $('investigate-patch-result').textContent=JSON.stringify({context,plan:plan.plan},null,2);
 }catch(e){if(token===epoch)$('investigate-patch-result').textContent=e.message;}finally{busy=false;patchButtons();}};
 $('investigate-patch-validate').onclick=async()=>{if(busy||!pending)return;const p=pending,token=epoch;if(!confirm('Validar exatamente a candidata revisada? Nenhum código será executado ou substituído.'))return;busy=true;patchButtons();try{
 checkContext(p.context);const m=await import('./chat-attachments.js'),result=await m.executeAttachment(p.f,'propor correções',p.plan,{approved:true,onProgress:s=>{if(token===epoch)$('investigate-patch-result').textContent=s;}});
 if(token!==epoch)return;checkContext(p.context);pending=null;
 $('investigate-patch-result').textContent=result.summary+' '+p.context.warning;
 const outputs=[...result.outputs,{kind:'report',name:'jarvis-contexto-correcao.json',report:{context:p.context,baseSha256:p.plan.plan.bundle.baseSha256,candidateSha256:p.plan.plan.bundle.candidateSha256,validationOk:result.outputs.some(x=>x.kind==='file'&&x.name===p.f.name),hasCandidate:result.outputs.some(x=>x.kind==='file'&&x.name===p.f.name)}}];
 for(const x of outputs){const button=document.createElement('button');button.type='button';button.textContent='Baixar '+x.name;button.onclick=()=>download(x.kind==='file'?x.blob:new Blob([JSON.stringify(x.report,null,2)],{type:'application/json'}),x.name);$('investigate-patch-outputs').append(button);}
 }catch(e){if(token===epoch){pending=null;$('investigate-patch-result').textContent=e.message;}}finally{busy=false;patchButtons();}};
 $('investigate-export').onclick=()=>{if(!last)return;const u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-investigacao.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};refresh();return {refresh};
}
