import {runExternalEvaluation} from './external-neural-evaluation.js';
self.onmessage=e=>{try{self.postMessage({ok:true,report:runExternalEvaluation(e.data)});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
