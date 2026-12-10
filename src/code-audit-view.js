import {language,auditProject,compactReport} from './code-audit.js';
export function mountCodeAudit(indexText,prepareProject){
 const $=id=>document.getElementById(id),out=$('code-result');let files=[],report=null,busy=false;
 function invalidate(){report=null;$('code-save').disabled=true;$('code-index').disabled=true;$('code-project-memory').disabled=true;}
 function show(r){report=r;$('code-save').disabled=false;$('code-index').disabled=false;$('code-project-memory').disabled=false;out.textContent=JSON.stringify(compactReport(r),null,2).slice(0,180000);}
 function run(fn){return async()=>{if(busy)return;busy=true;try{await fn();}catch(e){out.textContent=e.message;}finally{busy=false;}};}
 function download(t){const u=URL.createObjectURL(new Blob([t],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='jarvis-auditoria-codigo.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 async function importFiles(list){invalidate();const selected=Array.from(list),next=[],skipped=[];let total=0;files=[];$('code-count').textContent='0 arquivos';
 if(selected.length>256)throw Error('Selecione até 256 arquivos de origem, incluindo os ignorados');
 for(const f of selected){const p=f.webkitRelativePath||f.name;if(/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(p)||language(p)==='Desconhecida'||f.size>200000||next.length>=64||total+f.size>2000000){skipped.push(p);continue;}
 try{const text=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());if(text.includes('\0'))throw Error('binário');next.push({path:p,text});total+=f.size;}catch{skipped.push(p);}}
 files=next;$('code-count').textContent=files.length+' arquivos / '+total+' bytes; '+skipped.length+' ignorados';out.textContent=files.map(f=>f.path).join('\n')+(skipped.length?'\nIgnorados: '+skipped.slice(0,20).join(', '):'');}
 for(const id of ['code-input','code-folder'])$(id).onchange=run(async()=>{try{await importFiles($(id).files);}finally{$(id).value='';}});
 for(const id of ['code-path','code-source'])$(id).oninput=invalidate;
 $('code-one').onclick=run(()=>{invalidate();show(auditProject([{path:$('code-path').value.trim(),text:$('code-source').value}]));});
 $('code-project').onclick=run(()=>{invalidate();show(auditProject(files));});
 $('code-github').onclick=run(()=>{invalidate();const path=$('gh-path').value.trim(),text=$('gh-edit').value;if(!path||!text)throw Error('Leia primeiro um arquivo no painel GitHub');$('code-path').value=path;$('code-source').value=text;show(auditProject([{path,text}]));});
 $('code-clear').onclick=run(()=>{files=[];invalidate();$('code-count').textContent='0 arquivos';$('code-source').value='';out.textContent='Sessão limpa.';});
 $('code-save').onclick=run(()=>{if(report)download(JSON.stringify(report,null,2));});
 $('code-project-memory').onclick=run(async()=>{if(!report)return;const source=report.files===1?report.reports[0].path:'Auditoria de projeto local ('+report.files+' arquivos)';await prepareProject(report,source);out.textContent='Rascunho enviado à Memória de projetos; revise e confirme antes de salvar.';});
 $('code-index').onclick=run(()=>{if(!report)return;const t=JSON.stringify(compactReport(report),null,2);if(t.length>200000)throw Error('Relatório excede limite documental');if(confirm('Indexar relatório revisado? Inclui nomes de arquivos e dependências, não o código-fonte.')){indexText('jarvis-auditoria-codigo',t);out.textContent='Relatório indexado; sugestões não são fatos comprovados.';}});
}
