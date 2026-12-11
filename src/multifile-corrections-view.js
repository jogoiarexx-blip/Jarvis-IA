import {prepareCorrections,approveCorrections,formatCorrections} from './multifile-corrections.js';
export function mountMultifileCorrections(){
 const $=id=>document.getElementById(id),out=$('correction-result');let files=[],pending=null,busy=false;
 function clear(){pending=null;$('correction-detail').textContent='';$('correction-export').disabled=true;}
 function fail(e){clear();out.textContent=e.message;}
 async function load(list){if(busy)return;busy=true;clear();files=[];try{const a=Array.from(list);if(a.length>256)throw Error('Limite de 256 entradas');let total=0;const next=[],ignored=[];
 for(const f of a){const path=f.webkitRelativePath||f.name;if(/(^|\/)(node_modules|\.git|dist|build|vendor)(\/|$)/i.test(path)||!/\.(js|mjs|cjs)$/.test(path)||f.size>100000||next.length>=24||total+f.size>500000){ignored.push(path);continue;}next.push({path,text:new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer())});total+=f.size;}
 files=next;out.textContent=files.length+' arquivos carregados; '+ignored.length+' ignorados.\n'+files.map(f=>f.path).join('\n');}catch(e){fail(e);}finally{busy=false;}}
 for(const id of ['correction-files','correction-folder'])$(id).onchange=async()=>{try{await load($(id).files);}finally{$(id).value='';}};
 $('correction-edits').oninput=()=>{clear();out.textContent='Alterações editadas; valide novamente.';};
 $('correction-run').onclick=()=>{if(busy)return;clear();try{const raw=$('correction-edits').value;if(raw.length>300000)throw Error('Rascunho acima do limite');pending=prepareCorrections(files,JSON.parse(raw));out.textContent=formatCorrections(pending);$('correction-detail').textContent=JSON.stringify({files:pending.files,review:pending.review,introduced:pending.introduced,blockers:pending.blockers},null,2);$('correction-export').disabled=!pending.ready;}catch(e){fail(e);}};
 $('correction-export').onclick=()=>{if(busy||!pending)return;try{if(!confirm('Aprovar exportação da candidata para revisão e testes manuais? Nenhum arquivo original será alterado.'))return;const r=approveCorrections(pending,files,true),u=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-correcoes.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}catch(e){fail(e);}};
 return {prepare(){out.textContent='Carregue a amostra JavaScript e informe operações de correção explícitas.';}};
}
