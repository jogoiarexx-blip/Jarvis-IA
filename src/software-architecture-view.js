import {architectureMap,impactMap,formatArchitecture} from './software-architecture.js';
export function mountSoftwareArchitecture(){
 const $=id=>document.getElementById(id),out=$('architecture-result');let files=[],report=null,busy=false;
 function clear(){report=null;$('architecture-target').replaceChildren();$('architecture-impact').textContent='';$('architecture-detail').textContent='';$('architecture-export').disabled=true;}
 async function load(list){if(busy)return;busy=true;clear();files=[];try{const selected=Array.from(list);if(selected.length>256)throw Error('Selecione até 256 entradas antes da filtragem');let total=0;const next=[],ignored=[];
 for(const f of selected){const path=f.webkitRelativePath||f.name;if(/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(path)||!/\.(js|mjs|cjs)$/i.test(path)||f.size>100000||next.length>=24||total+f.size>500000){ignored.push(path);continue;}next.push({path,text:new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())});total+=f.size;}
 files=next;out.textContent=files.length+' arquivos selecionados; '+ignored.length+' ignorados.\n'+files.map(f=>f.path).join('\n')+(ignored.length?'\nIgnorados: '+ignored.slice(0,20).join(', '):'');}catch(e){out.textContent=e.message;}finally{busy=false;}}
 for(const id of ['architecture-files','architecture-folder'])$(id).onchange=async()=>{try{await load($(id).files);}finally{$(id).value='';}};
 $('architecture-run').onclick=()=>{if(busy)return;clear();try{report=architectureMap(files);out.textContent=formatArchitecture(report);$('architecture-detail').textContent=JSON.stringify(report,null,2);for(const m of report.modules){const o=document.createElement('option');o.value=m.path;o.textContent=m.path;$('architecture-target').append(o);}$('architecture-export').disabled=false;}catch(e){out.textContent=e.message;}};
 $('architecture-impact-run').onclick=()=>{if(!report)return;try{const r=impactMap(report,$('architecture-target').value);$('architecture-impact').textContent=JSON.stringify(r,null,2);}catch(e){$('architecture-impact').textContent=e.message;}};
 $('architecture-target').onchange=()=>{$('architecture-impact').textContent='';};
 $('architecture-export').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-arquitetura.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){out.textContent='Selecione arquivos ou uma pasta JavaScript e gere o mapa estático.';}};
}
