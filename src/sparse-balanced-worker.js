import {runBalancedExperiment} from './sparse-balanced.js';
self.onmessage=()=>{try{self.postMessage({ok:true,report:runBalancedExperiment()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
