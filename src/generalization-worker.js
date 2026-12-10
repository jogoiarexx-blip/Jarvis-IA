import {runGeneralization} from './generalization.js';
self.onmessage=()=>{try{self.postMessage({ok:true,report:runGeneralization()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
