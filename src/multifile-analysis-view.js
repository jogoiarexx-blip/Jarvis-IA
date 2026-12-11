import {planMultifile,analyzeMultifile,formatMultifile} from './multifile-analysis.js';
export function mountMultifile(){
 const $=id=>document.getElementById(id),out=$('multifile-status');let pending=null,selected=[],result=null,busy=false,controller=null;
 const context=()=>({project:$('multifile-project').value,revision:$('multifile-revision').value,question:$('multifile-question').value});
 function clear(){pending=result=null;$('multifile-run').disabled=$('multifile-export').disabled=true;$('multifile-detail').textContent='';}
 function controls(v){busy=v;for(const id of ['multifile-files','multifile-project','multifile-revision','multifile-question','multifile-plan'])$(id).disabled=v;}
 $('multifile-files').onchange=()=>{if(busy)return;selected=Array.from($('multifile-files').files);clear();out.textContent=selected.length+' arquivos selecionados.';};
 for(const id of ['multifile-project','multifile-revision','multifile-question'])$(id).oninput=()=>{clear();out.textContent='Contexto alterado; prepare novo plano.';};
 $('multifile-plan').onclick=async()=>{if(busy)return;clear();controls(true);try{pending=await planMultifile(selected,context());out.textContent=JSON.stringify(pending,null,2);$('multifile-run').disabled=false;}catch(e){out.textContent=e.message;}finally{controls(false);}};
 $('multifile-run').onclick=async()=>{if(busy||!pending||!confirm('Analisar os arquivos selecionados sem modificar ou salvar na memória? Algumas ferramentas podem carregar bibliotecas externas.'))return;controls(true);$('multifile-run').disabled=true;$('multifile-stop').disabled=false;controller=new AbortController();try{result=await analyzeMultifile(selected,context(),{expected:pending,approved:true,signal:controller.signal,onProgress:p=>out.textContent=(p.done+1)+'/'+p.total+' — '+p.name});out.textContent=formatMultifile(result);const s=JSON.stringify(result,null,2);$('multifile-detail').textContent=s.slice(0,180000)+(s.length>180000?'\nPrévia truncada; exporte o relatório completo.':'');$('multifile-export').disabled=false;}catch(e){out.textContent=e.message;}finally{controller=null;controls(false);$('multifile-stop').disabled=true;$('multifile-run').disabled=!pending;}};
 $('multifile-stop').onclick=()=>{controller?.abort();out.textContent='Cancelamento solicitado; aguardando ferramenta devolver controle.';};
 $('multifile-export').onclick=()=>{if(!result)return;const u=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-analise-multimodal.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){out.textContent='Selecione arquivos relacionados, informe a revisão e a pergunta. Revise o plano antes da análise.';}};
}
