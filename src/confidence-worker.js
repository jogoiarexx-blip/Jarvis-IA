import {runConfidenceExperiment} from './confidence-calibration.js';
self.onmessage=()=>{try{self.postMessage({ok:true,report:runConfidenceExperiment()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
