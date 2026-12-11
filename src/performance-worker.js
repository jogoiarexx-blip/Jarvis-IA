import {benchmark} from './performance.js';
self.onmessage=async e=>{try{let data;if(e.data==='neural'){const m=await import('./neural-benchmark.js');data=m.benchmarkNeural();}else if(e.data==='runtime'){const m=await import('./runtime-benchmark.js');data=m.benchmarkRuntime();}else data=benchmark();self.postMessage({ok:true,data});}catch(e){self.postMessage({ok:false,error:e.message});}};
