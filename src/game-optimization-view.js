import {auditGameFiles,compareGameRuns,formatGameAudit} from './game-optimization.js';
export function mountGameOptimization(){
 const $=id=>document.getElementById(id),out=$('gameopt-result');let files=[],report=null,comparison=null,controller=null;
 function clear(){report=null;$('gameopt-detail').textContent='';$('gameopt-export').disabled=!comparison;}
 for(const id of ['gameopt-files','gameopt-folder'])$(id).onchange=()=>{if(controller)return;files=Array.from($(id).files);$(id).value='';clear();out.textContent=files.length+' arquivos selecionados.';};
 $('gameopt-run').onclick=async()=>{if(controller)return;clear();if(!confirm('Analisar arquivos locais sem modificar o projeto?'))return;controller=new AbortController();for(const id of ['gameopt-files','gameopt-folder','gameopt-run'])$(id).disabled=true;$('gameopt-stop').disabled=false;try{report=await auditGameFiles(files,{signal:controller.signal,onProgress:x=>out.textContent=x.processed+'/'+x.total+' arquivos'});out.textContent=formatGameAudit(report);$('gameopt-detail').textContent=JSON.stringify(report,null,2).slice(0,180000);$('gameopt-export').disabled=false;}catch(e){out.textContent=e.message;}finally{controller=null;for(const id of ['gameopt-files','gameopt-folder','gameopt-run'])$(id).disabled=false;$('gameopt-stop').disabled=true;}};
 $('gameopt-stop').onclick=()=>controller?.abort();
 $('gameopt-ab').oninput=()=>{comparison=null;$('gameopt-ab-result').textContent='';$('gameopt-export').disabled=!report;};
 $('gameopt-compare').onclick=()=>{comparison=null;try{if($('gameopt-ab').value.length>16000)throw Error('Entrada acima do limite');comparison=compareGameRuns(JSON.parse($('gameopt-ab').value));$('gameopt-ab-result').textContent=JSON.stringify(comparison,null,2);}catch(e){$('gameopt-ab-result').textContent=e.message;}$('gameopt-export').disabled=!report&&!comparison;};
 $('gameopt-export').onclick=()=>{if(!report&&!comparison)return;const u=URL.createObjectURL(new Blob([JSON.stringify({report,comparison},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-otimizacao.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){out.textContent='Selecione a pasta do jogo ou arquivos para auditar; nenhuma alteração será aplicada.';}};
}
