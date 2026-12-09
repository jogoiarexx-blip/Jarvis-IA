import {runIsolated} from './program-bridge.js';
import {validateSkills,compile,executeSkill} from './skills.js';
import {infer,normalize} from './core.js';
import {actions} from './planner.js';
export function mountSkills(getData){
 const $=id=>document.getElementById(id),key='jarvis-skills-v1',out=$('skill-result');let rows=[],preview=null,busy=false,url=null;
 try{rows=validateSkills(JSON.parse(localStorage.getItem(key)||'[]'));}catch{out.textContent='Biblioteca anterior indisponível.';}
 function clear(){preview=null;$('skill-run').disabled=true;$('skill-download').hidden=true;if(url)URL.revokeObjectURL(url);url=null;}
 function render(){const root=$('skill-list');root.replaceChildren();for(const r of rows){const p=document.createElement('p');p.textContent=r.name+' — '+r.steps.join(' → ');root.append(p);}}
 function save(next){const valid=validateSkills(next);localStorage.setItem(key,JSON.stringify(valid));rows=valid;clear();render();}
 $('skill-save').onclick=()=>{if(busy)return;try{const name=normalize($('skill-name').value),requires=$('skill-requires').value.split(',').map(normalize).filter(Boolean),steps=$('skill-steps').value.split(/\n/).map(s=>s.trim()).filter(Boolean);save([...rows.filter(r=>r.name!==name),{name,requires,steps}]);out.textContent='Habilidade salva.';}catch(e){out.textContent=e.message;}};
 $('skill-delete').onclick=()=>{if(busy||!confirm('Excluir habilidade?'))return;try{save(rows.filter(r=>r.name!==normalize($('skill-name').value)));out.textContent='Biblioteca atualizada.';}catch(e){out.textContent=e.message;}};
 $('skill-preview').onclick=()=>{if(busy)return;clear();try{const name=normalize($('skill-name').value),p=compile(rows,name),data=getData(),known=infer(data.facts,data.rules),missing=p.requires.filter(x=>!known.has(x));out.textContent=p.steps.map((s,i)=>(i+1)+'. '+actions.find(a=>a.id===s).label).join('\n')+(missing.length?'\nFaltam: '+missing.join(', '):'');if(!missing.length){preview={name,data:JSON.stringify(data),rows:JSON.stringify(rows),program:localStorage.getItem('jarvis-program-v1')};$('skill-run').disabled=false;}}catch(e){out.textContent=e.message;}};
 $('skill-run').onclick=async()=>{if(busy||!preview)return;if(preview.data!==JSON.stringify(getData())||preview.rows!==JSON.stringify(rows)||preview.name!==normalize($('skill-name').value)){clear();out.textContent='Gere nova prévia.';return;}if(preview.program!==localStorage.getItem('jarvis-program-v1')){clear();out.textContent='Programa alterado. Gere nova prévia.';return;}if(!confirm('Autorizar ações exibidas? Programa salvo: '+(preview.program||'nenhum')))return;const p=preview;clear();busy=true;let report=null;const programOutputs=[];try{const data=JSON.parse(p.data),r=await executeSkill(JSON.parse(p.rows),p.name,data,{
 'run-program':async()=>{if(!p.program)throw Error('Nenhum programa salvo');const result=await runIsolated(p.program);programOutputs.push(JSON.stringify(result));return true;},
 'prepare-report':()=>{report={...data,conclusions:[...infer(data.facts,data.rules).keys()]};return true;},
 'verify-report':()=>!!report&&report.facts.every(f=>report.conclusions.includes(f)),
 'download-report':()=>{if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));$('skill-download').href=url;$('skill-download').hidden=false;return true;}
 },true);out.textContent=r.log.concat(programOutputs).join('\n')+(r.ok?'\nConcluído.':'\nInterrompido.');try{const k='jarvis-skill-history-v1',old=JSON.parse(localStorage.getItem(k)||'[]');localStorage.setItem(k,JSON.stringify([...(Array.isArray(old)?old:[]),{name:p.name,ok:r.ok,log:r.log,at:new Date().toISOString()}].slice(-100)));}catch{out.textContent+='\nHistórico não persistido.';}}catch(e){out.textContent=e.message;}finally{busy=false;}};
 $('skill-name').oninput=()=>{if(!busy)clear();};render();
}
