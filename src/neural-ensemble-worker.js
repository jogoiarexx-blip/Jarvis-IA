import {runEnsemble} from './neural-ensemble.js';
self.onmessage=()=>{try{self.postMessage({ok:true,report:runEnsemble()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
