import {planArena,generateArena} from './arena2d-generator.js';
export function mountArena2d(){
 const $=id=>document.getElementById(id),out=$('arena2d-result');let pending=null,result=null;
 const req=()=>({title:$('arena2d-title').value,...Object.fromEntries(['waves','enemies','difficulty','seed','health'].map(k=>[k,Number($('arena2d-'+k).value)]))});
 function clear(){pending=null;result=null;$('arena2d-generate').disabled=true;$('arena2d-download').disabled=true;$('arena2d-manifest').disabled=true;$('arena2d-preview').removeAttribute('srcdoc');}
 for(const k of ['title','waves','enemies','difficulty','seed','health'])$('arena2d-'+k).oninput=clear;
 $('arena2d-plan').onclick=()=>{clear();try{pending=planArena(req());out.textContent=JSON.stringify(pending,null,2);$('arena2d-generate').disabled=false;}catch(e){out.textContent=e.message;}};
 $('arena2d-generate').onclick=()=>{if(!pending||!confirm('Gerar arena local e abrir prévia isolada?'))return;try{result=generateArena(req(),pending,true);$('arena2d-preview').srcdoc=result.html;out.textContent='Arena gerada com sintaxe validada. '+result.manifest.plan.limits;$('arena2d-download').disabled=false;$('arena2d-manifest').disabled=false;}catch(e){out.textContent=e.message;}};
 function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 $('arena2d-download').onclick=()=>{if(result)download('index.html',result.html,'text/html');};
 $('arena2d-manifest').onclick=()=>{if(result)download('jarvis-arena2d.json',JSON.stringify(result.manifest,null,2),'application/json');};
 $('arena2d-close').onclick=()=>$('arena2d-preview').removeAttribute('srcdoc');
 return {prepare(){out.textContent='Configure a arena 2D, revise o plano e gere o jogo.';}};
}
