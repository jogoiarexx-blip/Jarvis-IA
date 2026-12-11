import {EMULATION_TOPICS,PROJECT_REFERENCES,analyzeEmulationLog,formatEmulation,emulationTopic} from './emulation-diagnostics.js';
export function mountEmulationDiagnostics(){
 const $=id=>document.getElementById(id),out=$('emu-diagnostic-result');let report=null,busy=false;
 function clear(){report=null;$('emu-diagnostic-export').disabled=true;$('emu-diagnostic-detail').textContent='';out.textContent='';}
 for(const id of ['emu-diagnostic-log','emu-diagnostic-revision','emu-diagnostic-platform','emu-diagnostic-scenario'])$(id).oninput=clear;
 $('emu-diagnostic-file').onchange=async()=>{if(busy)return;busy=true;clear();try{const f=$('emu-diagnostic-file').files[0];if(!f||f.size>160000)throw Error('Log TXT de até 160 KB');$('emu-diagnostic-log').value=new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());}catch(e){out.textContent=e.message;}finally{busy=false;$('emu-diagnostic-file').value='';}};
 $('emu-diagnostic-run').onclick=()=>{if(busy)return;clear();try{report=analyzeEmulationLog($('emu-diagnostic-log').value,{revision:$('emu-diagnostic-revision').value,platform:$('emu-diagnostic-platform').value,scenario:$('emu-diagnostic-scenario').value});out.textContent=formatEmulation(report);$('emu-diagnostic-detail').textContent=JSON.stringify(report,null,2);$('emu-diagnostic-export').disabled=false;}catch(e){out.textContent=e.message;}};
 $('emu-diagnostic-export').onclick=()=>{if(!report)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-emulacao.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 $('emu-topic-run').onclick=()=>{const rows=emulationTopic($('emu-topic-query').value);$('emu-topic-result').textContent=rows.length?rows.map(t=>t.label+'\n'+t.meaning+'\nTeste: '+t.test+'\nLimite: '+t.limit).join('\n\n'):'Nenhum tópico localizado; refine os termos.';};
 $('emu-topic-catalog').textContent=EMULATION_TOPICS.map(t=>t.label).join(' | ');
 $('emu-project-references').textContent=PROJECT_REFERENCES.map(p=>p.name+'\n'+p.revision+'\n'+p.note+'\n'+p.source).join('\n\n');
 return {prepare(query=''){if(query){$('emu-topic-query').value=query;$('emu-topic-run').click();}else out.textContent='Informe contexto, revisão e log de diagnóstico.';}};
}
