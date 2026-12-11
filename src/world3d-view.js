import {planWorld3d,generateWorld3d} from './world3d-generator.js';
export function mountWorld3d(){
 const $=id=>document.getElementById(id),out=$('world3d-result'),preview=$('world3d-preview');let pending=null,result=null;
 const req=()=>({title:$('world3d-title').value,size:Number($('world3d-size').value),crystals:Number($('world3d-crystals').value),seed:Number($('world3d-seed').value),quality:$('world3d-quality').value});
 function close(){preview.removeAttribute('srcdoc');$('world3d-status').textContent='Prévia encerrada.';}
 function clear(){pending=null;result=null;close();$('world3d-generate').disabled=$('world3d-download').disabled=$('world3d-manifest').disabled=true;}
 for(const k of ['title','size','crystals','seed','quality'])$('world3d-'+k).oninput=clear;
 addEventListener('message',e=>{if(!result||!preview.hasAttribute('srcdoc')||e.source!==preview.contentWindow||e.data?.type!=='jarvis-cp78-preview')return;const messages={ready:'WebGL: primeiro quadro renderizado.',unavailable:'WebGL indisponível neste navegador.',error:'Falha no motor WebGL; confira a prévia.'};if(Object.hasOwn(messages,e.data.state))$('world3d-status').textContent=messages[e.data.state];});
 $('world3d-plan').onclick=()=>{clear();try{pending=planWorld3d(req());out.textContent=JSON.stringify(pending,null,2);$('world3d-generate').disabled=false;}catch(e){out.textContent=e.message;}};
 $('world3d-generate').onclick=()=>{if(!pending||!confirm('Gerar mundo 3D e abrir prévia isolada?'))return;try{result=generateWorld3d(req(),pending,true);$('world3d-status').textContent='Inicializando WebGL…';preview.srcdoc=result.html;out.textContent=result.manifest.plan.limits;$('world3d-download').disabled=$('world3d-manifest').disabled=false;}catch(e){out.textContent=e.message;}};
 function download(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 $('world3d-download').onclick=()=>{if(result)download('index.html',result.html,'text/html');};
 $('world3d-manifest').onclick=()=>{if(result)download('jarvis-world3d.json',JSON.stringify(result.manifest,null,2),'application/json');};
 $('world3d-close').onclick=close;
 return {prepare(){out.textContent='Configure o cenário 3D, revise e gere o protótipo.';}};
}
