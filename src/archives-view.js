import {inventoryZIP,extractZIP,auditZIP,findDuplicates,createZIP} from './archives.js';
export function mountArchives(indexText){
 const $=id=>document.getElementById(id),out=$('zip-result');let file=null,inventory=null,report=null,busy=false;
 function lock(v){busy=v;for(const id of ['zip-input','zip-inventory','zip-extract','zip-audit','zip-duplicates','zip-save','zip-index','zip-create','zip-create-files','zip-create-folder','zip-entry'])$(id).disabled=v;}
 function run(fn){return async()=>{if(busy)return;lock(true);try{await fn();}catch(e){out.textContent=e.message;}finally{lock(false);}};}
 function requireFile(){if(!file)throw Error('Selecione um ZIP primeiro');return file;}
 function show(r){report=r;out.textContent=JSON.stringify(r,null,2).slice(0,180000);}
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 $('zip-input').onchange=run(()=>{file=$('zip-input').files[0]||null;inventory=null;report=null;$('zip-entry').replaceChildren();out.textContent=file?file.name+' · '+file.size+' bytes':'Nenhum ZIP';});
 $('zip-inventory').onclick=run(async()=>{inventory=await inventoryZIP(requireFile());const sel=$('zip-entry');sel.replaceChildren();for(const f of inventory.files){if(f.blocked)continue;const opt=document.createElement('option');opt.value=f.path;opt.textContent=f.path+' ('+f.bytes+' bytes)';sel.append(opt);}show(inventory.summary);});
 $('zip-extract').onclick=run(async()=>{if(!inventory||!$('zip-entry').value)throw Error('Inventarie o ZIP e selecione uma entrada');const {path,blob}=await extractZIP(requireFile(),$('zip-entry').value);download(blob,path.split('/').pop());out.textContent='Arquivo extraído para download; não executado.';});
 $('zip-audit').onclick=run(async()=>{report=null;show(await auditZIP(requireFile(),{onProgress:n=>{out.textContent='Fontes lidas: '+n;}}));});
 $('zip-duplicates').onclick=run(async()=>{report=null;show(await findDuplicates(requireFile(),{onProgress:(n,total)=>{out.textContent='Hashes confirmados: '+n+' / '+total;}}));});
 $('zip-save').onclick=run(()=>{if(!report)throw Error('Gere um relatório primeiro');download(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),'jarvis-zip-relatorio.json');});
 $('zip-index').onclick=run(()=>{if(!report)throw Error('Gere um relatório primeiro');const t=JSON.stringify(report,null,2);if(t.length>200000)throw Error('Relatório acima do limite documental; exporte JSON');if(confirm('Indexar relatório revisado na biblioteca?')){indexText('jarvis-zip-relatorio',t);out.textContent='Relatório indexado.';}});
 $('zip-create').onclick=run(async()=>{const folder=$('zip-create-folder').files,plain=$('zip-create-files').files;if(folder.length&&plain.length)throw Error('Escolha arquivos ou pasta, não ambos');const a=Array.from(folder.length?folder:plain,f=>({path:f.webkitRelativePath||f.name,blob:f}));download(await createZIP(a),'jarvis-arquivos.zip');out.textContent='ZIP criado localmente.';});
}
