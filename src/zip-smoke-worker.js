import {parseSmokeCases,compareSmokeCases} from './zip-smoke.js';
self.onmessage=e=>{try{const {cases,before,after}=e.data;const validated=parseSmokeCases(JSON.stringify(cases));self.postMessage({ok:true,report:compareSmokeCases(validated,before,after)});}catch(e){self.postMessage({ok:false,error:String(e.message||e).slice(0,300)});}};
