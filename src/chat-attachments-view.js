import {CHAT_FILE_LIMIT,outputHints,attachmentBlock} from './attachment-formats.js';
const loadEngine=()=>import('./chat-attachments.js?v=anexos-20261230');
import {PROJECT_KEY,emptyProjects,validateProjects,recordProject} from './project-memory.js';
import {PATCH_FEEDBACK_KEY,validateFeedback,recordFeedback,summarizeFeedback} from './patch-feedback.js';
const loadRouter=()=>import('./tool-router.js');
export function mountAttachments({isBusy,setBusy,onAnswer,onRoadmap}){
 const $=id=>document.getElementById(id),fileInput=$('chat-file'),box=$('chat-attachment-box'),details=$('chat-attachment-plan'),out=$('chat-attachment-progress'),outputs=$('chat-attachment-outputs');
 let pending=null,result=null,controller=null,selected=null;
 const projects=()=>validateProjects(JSON.parse(localStorage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));
 function history({TOOL_HISTORY,validateToolHistory}){try{return validateToolHistory(JSON.parse(localStorage.getItem(TOOL_HISTORY)||'[]'));}catch{return [];}}
 function feedbackVisibility(){ $('chat-patch-feedback').hidden=!result?.patchFeedback; }
 function reset(){pending=null;result=null;feedbackVisibility();selected=null;shortcuts.replaceChildren();fileInput.value='';box.hidden=true;details.textContent='';out.textContent='';outputs.replaceChildren();$('chat-file-run').disabled=true;$('chat-file-stop').disabled=true;$('chat-file-save').disabled=true;$('chat-file-label').textContent='Nenhum anexo';}
 const shortcuts=document.createElement('div');
 shortcuts.className='file-conversions';
 shortcuts.setAttribute('role','group');
 shortcuts.setAttribute('aria-label','Preparar conversão do anexo');
 $('chat-file-info').append(shortcuts);
 function conversionChoices(file){
  shortcuts.replaceChildren();
  if(!file)return;
  // Warm up modules while the user chooses the format. No file access here.
  loadEngine().catch(()=>{}); // prepare() surfaces a failed import on demand.
  for(const f of outputHints(file)){
   const b=document.createElement('button');
   b.type='button';b.textContent='Para '+f;
   b.onclick=()=>{
    if(isBusy()||selected!==file)return;
    const field=$('message');
    if(field.value.trim()){field.focus();return;}
    field.value='Converter para '+f;
    $('chat').requestSubmit();
   };
   shortcuts.append(b);
  }
 }
 function choose(){if(isBusy())return;resetResult();const f=fileInput.files[0];selected=f||null;if(f&&(f.size<1||f.size>CHAT_FILE_LIMIT)){selected=null;fileInput.value='';$('chat-file-label').textContent='Arquivo vazio ou maior que 32 MiB.';}else $('chat-file-label').textContent=f?f.name+' · '+(f.size/1024).toFixed(1)+' KiB':'Nenhum anexo';conversionChoices(selected);}
 function resetResult(){pending=null;result=null;feedbackVisibility();box.hidden=true;details.textContent='';out.textContent='';outputs.replaceChildren();$('chat-file-run').disabled=true;$('chat-file-stop').disabled=true;$('chat-file-save').disabled=true;}
 fileInput.onchange=choose;
 $('chat-file-remove').onclick=()=>{if(!isBusy())reset();};
 $('chat-file-sep').onchange=()=>{if(!isBusy())resetResult();};
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 function display(r,previewAttachment){outputs.replaceChildren();for(const x of r.outputs){const panel=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre'),button=document.createElement('button');panel.open=x.kind==='file'&&r.outputs.length===1;summary.textContent=x.name;pre.textContent=previewAttachment(x);button.type='button';button.textContent='Baixar '+x.name;button.onclick=()=>download(x.kind==='file'?x.blob:new Blob([JSON.stringify(x.report,null,2)],{type:'application/json'}),x.name);panel.append(summary,pre,button);outputs.append(panel);if(x.kind==='report'&&x.name==='jarvis-gdd-roadmap.json'&&typeof onRoadmap==='function'){const track=document.createElement('button');track.type='button';track.textContent='Preparar acompanhamento do roadmap';track.onclick=async()=>{if(isBusy()||result!==r)return;try{await onRoadmap(x.report);}catch(e){out.textContent=e.message;}};outputs.append(track);}}}
 async function prepare(input){const file=selected;if(!file)return null;
 resetResult();
 const hints=outputHints(file);
 const formats=hints.length?' Para '+file.name+', escolha '+hints.join(', ')+'.':'';
 const blocked=input.length<=1000&&attachmentBlock(input);
 if(blocked)return blocked+(/\bou\b/i.test(input)?' Anexo atual — '+file.name+'. Destinos sugeridos — '+(hints.join(', ')||'consulte os formatos aceitos')+'.':'');
 if(!input.trim()||/^(?:converter|converta|transformar|transforme)(?: (?:o |este |esse )?arquivo)?[.!?]*$/i.test(input.trim())){
  return shortcuts.children.length?'Escolha o formato nos botões junto ao arquivo ou escreva “para” e o formato desejado. O anexo continua selecionado.':'O anexo continua selecionado. Diga o que deseja, por exemplo “analisar arquivo”.';
 }
 box.hidden=false;
 out.textContent='Carregando ferramentas e conferindo o arquivo…';
 try{
 const [{prepareAttachment},router]=await Promise.all([loadEngine(),loadRouter()]);
 const p=await prepareAttachment(file,input,{history:history(router),projectState:projects(),delimiter:$('chat-file-sep').value});pending={file,input,p};details.textContent=JSON.stringify({file:p.meta.name,bytes:p.meta.bytes,plan:p.plan,delimiter:p.delimiter},null,2);out.textContent='Plano preparado. Nenhuma operação executada.';$('chat-file-run').disabled=false;selected=null;shortcuts.replaceChildren();fileInput.value='';$('chat-file-label').textContent='Anexo vinculado ao plano revisável';return (p.request.kind==='gdd'?'Entendi: '+(p.request.create?'analisar o GDD e preparar a criação do jogo. ':'analisar o GDD anexado. ')+(p.plan.reason?p.plan.reason+' ':''):'Preparei um plano para '+file.name+'. '+(p.request.kind==='extra'?p.plan.title+'. '+p.plan.warning+' ':''))+'Confira as etapas abaixo e pressione Executar plano aprovado. Nenhuma operação foi executada.';}catch(e){
  const target=input.match(/\b(?:pra|para|em) (mp4|mp3|avi|mov|mkv)\b/i)?.[1];
  const reason=target?'Conversão direta para '+target.toUpperCase()+' indisponível neste anexo.':e.message;
  out.textContent='Não preparei um plano. '+reason+formats+' O original continua selecionado.';
  return out.textContent;
 }}
 $('chat-file-run').onclick=async()=>{if(isBusy()||!pending||!confirm('Executar exatamente o plano exibido? O arquivo original permanece intacto.'))return;const p=pending;pending=null;setBusy(true);controller=new AbortController();$('chat-file-run').disabled=true;$('chat-file-stop').disabled=false;
 try{
 out.textContent='Executando o plano aprovado…';
 const {executeAttachment,previewAttachment}=await loadEngine();
 result=await executeAttachment(p.file,p.input,p.p,{approved:true,signal:controller.signal,projectState:projects(),onProgress:s=>out.textContent=s});display(result,previewAttachment);feedbackVisibility();
 out.textContent=result.summary+' Original preservado.';
 if(p.p.request.kind==='gdd'&&p.file.size<=240000&&/\.(?:txt|md|markdown)$/i.test(p.file.name)){
  const raw=await p.file.text();
  if(raw.length<=60000){
   const {openStudio}=await import('./studio/chat.js');
   const b=document.createElement('button');b.type='button';b.textContent='Revisar GDD no Estúdio';
   b.onclick=()=>{try{openStudio({mode:'import',idea:raw});}catch(e){out.textContent=e.message;}};
   outputs.append(b);
  }
 }
 try{const router=await loadRouter(),{TOOL_HISTORY,recordTool}=router;let h=history(router);for(const t of result.attempts||[])h=recordTool(h,t.goal,t.strategy,t.ok);if(result.attempts?.length)localStorage.setItem(TOOL_HISTORY,JSON.stringify(h));}catch{}
 $('chat-file-save').disabled=!(result.ok&&result.projectId);onAnswer('Executar plano aprovado',result.summary);
 }catch(e){out.textContent='Falha: '+e.message;onAnswer('Executar plano aprovado',out.textContent);}finally{controller=null;$('chat-file-stop').disabled=true;setBusy(false);$('chat-file-label').textContent='Nenhum anexo';}};
 $('chat-file-stop').onclick=()=>{controller?.abort();out.textContent='Cancelando quando a operação devolver o controle…';};
 $('chat-file-save').onclick=()=>{if(isBusy()||!result?.ok||!result.projectId)return;try{const s=projects(),p=s.projects.find(x=>x.id===s.active);if(p?.id!==result.projectId)throw Error('Selecione o projeto da missão.');if(!confirm('Salvar resumo como observação em '+p.name+'? Não equivale a resultado comprovado.'))return;localStorage.setItem(PROJECT_KEY,JSON.stringify(recordProject(s,p.id,{id:crypto.randomUUID(),kind:'auditoria',state:'observado',topic:'Missão pelo chat',claim:result.summary.slice(0,1800),source:'Relatório de missão local',revision:'',at:new Date().toISOString(),supersedes:null},true)));$('chat-file-save').disabled=true;out.textContent='Resumo registrado no projeto ativo.';}catch(e){out.textContent=e.message;}};
 function feedbackRows(){return validateFeedback(JSON.parse(localStorage.getItem(PATCH_FEEDBACK_KEY)||'[]'));}
 function refreshFeedback(){try{$('chat-patch-stats').textContent=JSON.stringify(summarizeFeedback(feedbackRows()),null,2);}catch(e){$('chat-patch-stats').textContent=e.message;}}
 for(const [id,outcome] of [['chat-patch-accept','aprovado pelo usuário'],['chat-patch-reject','reprovado pelo usuário']])$(id).onclick=()=>{if(isBusy()||!result?.patchFeedback)return;if(!confirm('Registrar resultado de teste real informado por você? Nenhum código será salvo ou retreinado.'))return;try{localStorage.setItem(PATCH_FEEDBACK_KEY,JSON.stringify(recordFeedback(feedbackRows(),{...result.patchFeedback,outcome,at:new Date().toISOString()},true)));refreshFeedback();out.textContent='Resultado declarado registrado: '+outcome+'.';}catch(e){out.textContent=e.message;}};
 $('chat-patch-clear').onclick=()=>{if(!isBusy()&&confirm('Limpar histórico local de avaliações de patches?')){localStorage.removeItem(PATCH_FEEDBACK_KEY);refreshFeedback();}};
 refreshFeedback();
 return {hasFile:()=>!!selected,prepare,reset,resetResult,setBusy(v){fileInput.disabled=v;$('chat-file-remove').disabled=v;$('chat-file-sep').disabled=v;}};
}
