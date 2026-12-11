import {runSparseExperiment} from './sparse-intent.js';
self.onmessage=()=>{try{self.postMessage({ok:true,report:runSparseExperiment()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
