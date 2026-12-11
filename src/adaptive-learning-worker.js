import {trainAdaptive} from './adaptive-learning.js';
self.onmessage=e=>{try{self.postMessage({ok:true,...trainAdaptive(e.data.plan,true)});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
