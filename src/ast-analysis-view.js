import {inspectSyntax,formatSyntax} from './ast-analysis.js';
export function mountAstAnalysis(){
 const $=id=>document.getElementById(id),out=$('ast-result');let report=null;
 function clear(){report=null;out.textContent='';$('ast-detail').textContent='';$('ast-export').disabled=true;}
 for(const id of ['ast-path','ast-source','ast-mode'])$(id).oninput=clear;
 $('ast-file').onchange=async()=>{clear();try{const f=$('ast-file').files[0];if(!f)return;if(f.size>100000)throw Error('Arquivo acima de 100 mil bytes');const src=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());$('ast-path').value=f.name;$('ast-source').value=src;}catch(e){out.textContent=e.message;}finally{$('ast-file').value='';}};
 $('ast-run').onclick=()=>{clear();try{report=inspectSyntax($('ast-path').value.trim(),$('ast-source').value,{mode:$('ast-mode').value});out.textContent=formatSyntax(report);$('ast-detail').textContent=JSON.stringify(report,null,2);$('ast-export').disabled=false;}catch(e){out.textContent=e.message;}};
 $('ast-export').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-ast.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){out.textContent='Cole código JavaScript ou selecione arquivo local. Nenhum código será executado.';}};
}
