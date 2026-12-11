import {EXAMPLE_SOURCE,EXAMPLE_CASES,formatTestSuite} from './isolated-testing.js';
export function mountIsolatedTesting(){
 const $=id=>document.getElementById(id),out=$('isolated-result');let worker=null,timer=null,report=null;
 function finish(){if(worker)worker.terminate();worker=null;clearTimeout(timer);timer=null;for(const id of ['isolated-source','isolated-cases','isolated-budget','isolated-run','isolated-example'])$(id).disabled=false;$('isolated-stop').disabled=true;}
 function clear(){report=null;$('isolated-detail').textContent='';$('isolated-export').disabled=true;out.textContent='';}
 for(const id of ['isolated-source','isolated-cases','isolated-budget'])$(id).oninput=clear;
 $('isolated-example').onclick=()=>{if(worker)return;clear();$('isolated-source').value=EXAMPLE_SOURCE;$('isolated-cases').value=JSON.stringify(EXAMPLE_CASES,null,2);};
 $('isolated-run').onclick=()=>{if(worker)return;clear();try{const source=$('isolated-source').value,raw=$('isolated-cases').value;if(source.length>12000||raw.length>16000)throw Error('Entrada acima do limite');const cases=JSON.parse(raw),budget=Number($('isolated-budget').value);if(!confirm('Executar somente o subconjunto numérico e booleano no interpretador restrito?'))return;worker=new Worker(new URL('./isolated-testing-worker.js',import.meta.url),{type:'module'});
 for(const id of ['isolated-source','isolated-cases','isolated-budget','isolated-run','isolated-example'])$(id).disabled=true;$('isolated-stop').disabled=false;out.textContent='Testando no Worker local…';
 worker.onmessage=e=>{const data=e.data;finish();if(!data.ok){out.textContent=data.error;return;}report=data.report;out.textContent=formatTestSuite(report);$('isolated-detail').textContent=JSON.stringify(report,null,2);$('isolated-export').disabled=false;};
 worker.onerror=()=>{finish();out.textContent='Falha no Worker; nenhum resultado confirmado.';};
 timer=setTimeout(()=>{finish();out.textContent='Limite de tempo do Worker atingido; nenhum resultado confirmado.';},5000);worker.postMessage({source,cases,budget});
 }catch(e){finish();out.textContent=e.message;}};
 $('isolated-stop').onclick=()=>{if(!worker)return;finish();clear();out.textContent='Teste cancelado; nenhum resultado confirmado.';};
 $('isolated-export').onclick=()=>{if(!report||worker)return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-testes.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 return {prepare(){if(!worker)out.textContent='Forneça uma função pura e casos de teste com args e expected.';}};
}
