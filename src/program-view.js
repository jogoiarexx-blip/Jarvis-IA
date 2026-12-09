import {compileProgram} from './program.js';import {runIsolated} from './program-bridge.js';
export function mountProgram(){const $=id=>document.getElementById(id),out=$('program-result');let busy=false;
 $('program-check').onclick=()=>{try{compileProgram($('program-source').value);out.textContent='Sintaxe válida. Resultados serão verificados na execução.';}catch(e){out.textContent=e.message;}};
 $('program-run').onclick=async()=>{if(busy)return;const source=$('program-source').value;try{compileProgram(source);if(!confirm('Autorizar execução do programa exibido?'))return;busy=true;$('program-run').disabled=true;out.textContent=JSON.stringify(await runIsolated(source),null,2);}catch(e){out.textContent=e.message;}finally{busy=false;$('program-run').disabled=false;}};
 $('program-save').onclick=()=>{try{const source=$('program-source').value;compileProgram(source);localStorage.setItem('jarvis-program-v1',source);out.textContent='Programa salvo para a ação run-program das habilidades.';}catch(e){out.textContent=e.message;}};
 try{const saved=localStorage.getItem('jarvis-program-v1');if(saved){compileProgram(saved);$('program-source').value=saved;}}catch{}
}