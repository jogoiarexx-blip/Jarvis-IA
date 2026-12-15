import {mountGameFixes} from './game-fixes-view.js';
import {mountFrameReview} from './frame-review-view.js';
import {auditGameFiles,compareGameRuns,formatGameAudit} from './game-optimization.js';
export function mountGameOptimization(){
 const $=id=>document.getElementById(id),out=$('gameopt-result');let files=[],report=null,comparison=null,controller=null;
 const frames=mountFrameReview(),fixes=mountGameFixes();
 function clear(){fixes([]);frames(null);report=null;$('gameopt-detail').textContent='';$('gameopt-export').disabled=!comparison;}
 for(const id of ['gameopt-files','gameopt-folder'])$(id).onchange=()=>{if(controller)return;files=Array.from($(id).files);$(id).value='';clear();out.textContent=files.length+' arquivos selecionados.';};
 async function run(selected){if(controller)return;if(!confirm('Analisar arquivos locais sem modificar o projeto? A revisão anterior e suas edições pendentes serão descartadas.'))return;clear();controller=new AbortController();for(const id of ['gameopt-files','gameopt-folder','gameopt-run','gameopt-snippet','gameopt-source'])$(id).disabled=true;$('gameopt-stop').disabled=false;try{let sources=[];report=await auditGameFiles(selected,{onSources:value=>sources=value,signal:controller.signal,onProgress:x=>out.textContent=x.processed+'/'+x.total+' arquivos'});frames(report.frames);fixes(sources,report.frames.findings);out.textContent=formatGameAudit(report);$('gameopt-detail').textContent=JSON.stringify(report,null,2).slice(0,180000);$('gameopt-export').disabled=false;}catch(e){out.textContent=e.message;}finally{controller=null;for(const id of ['gameopt-files','gameopt-folder','gameopt-run','gameopt-snippet','gameopt-source'])$(id).disabled=false;$('gameopt-stop').disabled=true;}};
 $('gameopt-run').onclick=()=>run(files);
 $('gameopt-source').oninput=()=>{clear();out.textContent='Trecho alterado. Analise novamente para comparar.';};
 $('gameopt-snippet').onclick=()=>{
  const text=$('gameopt-source').value;
  if(!text.trim()){out.textContent='Cole o trecho JavaScript antes de analisar.';return;}
  return run([new File([text],'trecho.js')]);
 };
 $('gameopt-stop').onclick=()=>controller?.abort();
 $('gameopt-example').onclick=()=>{$('gameopt-ab').value="{\n  \"scenario\": \"Rota de teste repetível\",\n  \"hardware\": \"GPU/CPU e RAM\",\n  \"settings\": \"Mesma resolução e qualidade\",\n  \"baselineRevision\": \"base\",\n  \"candidateRevision\": \"candidata\",\n  \"baseline\": [\n    {\n      \"fps\": null,\n      \"frameP95Ms\": null,\n      \"loadMs\": null,\n      \"memoryMiB\": null\n    },\n    {\n      \"fps\": null,\n      \"frameP95Ms\": null,\n      \"loadMs\": null,\n      \"memoryMiB\": null\n    },\n    {\n      \"fps\": null,\n      \"frameP95Ms\": null,\n      \"loadMs\": null,\n      \"memoryMiB\": null\n    }\n  ],\n  \"candidate\": [\n    {\n      \"fps\": null,\n      \"frameP95Ms\": null,\n      \"loadMs\": null,\n      \"memoryMiB\": null\n    },\n    {\n      \"fps\": null,\n      \"frameP95Ms\": null,\n      \"loadMs\": null,\n      \"memoryMiB\": null\n    },\n    {\n      \"fps\": null,\n      \"frameP95Ms\": null,\n      \"loadMs\": null,\n      \"memoryMiB\": null\n    }\n  ],\n  \"visual\": \"não avaliada\",\n  \"gameplay\": \"não avaliado\",\n  \"evidence\": \"\"\n}";$('gameopt-ab').oninput();};
 $('gameopt-ab').oninput=()=>{comparison=null;$('gameopt-ab-result').textContent='';$('gameopt-export').disabled=!report;};
 $('gameopt-compare').onclick=()=>{comparison=null;try{if($('gameopt-ab').value.length>16000)throw Error('Entrada acima do limite');comparison=compareGameRuns(JSON.parse($('gameopt-ab').value));$('gameopt-ab-result').textContent=JSON.stringify(comparison,null,2);}catch(e){$('gameopt-ab-result').textContent=e.message;}$('gameopt-export').disabled=!report&&!comparison;};
 $('gameopt-export').onclick=()=>{if(!report&&!comparison)return;const u=URL.createObjectURL(new Blob([JSON.stringify({report,comparison},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-otimizacao.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){out.textContent='Selecione a pasta, os arquivos ou cole o JavaScript. Nenhuma alteração será aplicada.';}};
}
