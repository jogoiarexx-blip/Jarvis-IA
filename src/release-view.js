export function mountRelease(){
 const $=id=>document.getElementById(id),out=$('release-result');let w=null,t=null,last=null;
 function finish(s){clearTimeout(t);w?.terminate();w=null;$('release-run').disabled=false;$('release-stop').disabled=true;out.textContent=s;}
 $('release-run').onclick=()=>{if(w)return;last=null;$('release-export').disabled=true;$('release-run').disabled=true;$('release-stop').disabled=false;try{w=new Worker(new URL('./release-worker.js',import.meta.url),{type:'module'});t=setTimeout(()=>finish('Tempo limite de 90 s; benchmark interrompido.'),90000);w.onmessage=e=>{if(e.data.ok){last=e.data.result;$('release-export').disabled=false;finish(JSON.stringify(last,null,2));}else finish(e.data.error);};w.onerror=()=>finish('Worker indisponível.');out.textContent='Executando treinamento e benchmarks sintéticos locais…';w.postMessage('run');}catch(e){finish(e.message);}};
 $('release-stop').onclick=()=>{if(w)finish('Cancelado.');};
 $('release-export').onclick=()=>{if(!last)return;const u=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='jarvis-v3-benchmark.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
}
