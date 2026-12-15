import {mountFeature} from './game-feature-view.js';
import {openGameZip} from './game-zip.js';
import {gameStructure} from './game-structure.js';
import {mountStructure} from './game-structure-view.js';
import {mountGameFixes} from './game-fixes-view.js';
import {mountFrameReview} from './frame-review-view.js';
import {auditGameFiles,compareGameRuns,formatGameAudit} from './game-optimization.js';
export function mountGameOptimization(){
 const $=id=>document.getElementById(id),out=$('gameopt-result');let files=[],report=null,comparison=null,controller=null;
 const frames=mountFrameReview(),fixes=mountGameFixes(),features=mountFeature();
 const structure=mountStructure(path=>fixes.open(path));
 const inputs=['gameopt-files','gameopt-folder','gameopt-archive'];
 let archive=null;
 function clear(){features(null);fixes([]);frames(null);structure(null);report=null;$('gameopt-detail').textContent='';$('gameopt-export').disabled=!comparison;}
 for(const id of inputs)$(id).onchange=()=>{
  if(controller)return;
  const selected=Array.from($(id).files);
  $(id).value='';
  if(!selected.length)return;
  archive=id==='gameopt-archive'||(id==='gameopt-files'&&selected.length===1&&/\.zip$/i.test(selected[0].name))?selected[0]:null;
  files=archive?[]:selected;clear();
  out.textContent=archive?'Projeto selecionado · '+archive.name+' · clique em Auditar jogo.':files.length+' arquivos selecionados.';
 };
 async function run(selected,zip=null){
  if(controller||!confirm('Analisar arquivos locais sem modificar o projeto? A revisão anterior e suas edições pendentes serão descartadas.'))return;
  clear();controller=new AbortController();
  const ids=[...inputs,'gameopt-run','gameopt-snippet','gameopt-source'];
  const {signal}=controller;
  for(const id of ids)$(id).disabled=true;
  $('gameopt-stop').disabled=false;
  try{
   let sources=[];
   const project=zip?await openGameZip(zip,{signal,onProgress:(i,n)=>out.textContent='Conferindo ZIP · '+i+'/'+n}):null;
   const data=project?.files||selected;
   const result=await auditGameFiles(data,{onSources:value=>sources=value,signal,onProgress:x=>out.textContent=x.processed+'/'+x.total+' arquivos'});
   if(project){
    result.structure=await gameStructure(data,result.audit,signal);
    if(signal.aborted)throw Error('Importação cancelada.');
    structure(result.structure,sources,project.files);features(project);
   }
   frames(result.frames);fixes(sources,result.frames.findings,project);
   out.textContent=(project?'ZIP · '+project.files.length+' arquivos preservados. Fora da auditoria · '+result.inventory.ignored+'\n':'')+formatGameAudit(result);
   $('gameopt-detail').textContent=JSON.stringify(result,null,2).slice(0,180000);
   report=result;$('gameopt-export').disabled=false;
  }catch(e){clear();out.textContent=e.message;}
  finally{
   controller=null;
   for(const id of ids)$(id).disabled=false;
   $('gameopt-stop').disabled=true;
  }
 }
 $('gameopt-run').onclick=()=>run(files,archive);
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
