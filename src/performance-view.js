import {cacheStats} from './core.js';
export function mountPerformance(getModules=()=>[]){
 const $=id=>document.getElementById(id),out=$('perf-result');let w=null,t=null;
 $('perf-cache').onclick=()=>{out.textContent=JSON.stringify(cacheStats(),null,2);};
 $('perf-runtime').onclick=()=>{const entries=performance.getEntriesByType('resource').filter(e=>e.name.includes('/src/')&&e.name.endsWith('.js'));let bytes=0;for(const e of entries)bytes+=e.encodedBodySize||0;out.textContent=JSON.stringify({lazyModules:getModules(),observedJsResources:entries.length,reportedEncodedBytes:bytes,heapBytes:performance.memory?.usedJSHeapSize??null,note:'Recursos observados e bytes reportados pelo navegador; zeros podem ser cache/privacidade. Heap indisponível em alguns navegadores. Não equivale a RAM total.'},null,2);};
 function finish(s){clearTimeout(t);w?.terminate();w=null;$('perf-neural-bench').disabled=$('perf-run').disabled=$('perf-runtime-bench').disabled=false;$('perf-stop').disabled=true;out.textContent=s;}
 function start(kind){if(w)return;$('perf-neural-bench').disabled=$('perf-run').disabled=$('perf-runtime-bench').disabled=true;$('perf-stop').disabled=false;try{w=new Worker(new URL('./performance-worker.js',import.meta.url),{type:'module'});t=setTimeout(()=>finish('Tempo limite excedido.'),60000);w.onmessage=e=>finish(e.data.ok?JSON.stringify(e.data.data,null,2):e.data.error);w.onerror=()=>finish('Worker indisponível.');out.textContent='Executando benchmark local…';w.postMessage(kind);}catch(e){finish(e.message);}}
 $('perf-run').onclick=()=>start('logic');$('perf-runtime-bench').onclick=()=>start('runtime');$('perf-neural-bench').onclick=()=>start('neural');$('perf-stop').onclick=()=>{if(w)finish('Benchmark cancelado.');};
}
