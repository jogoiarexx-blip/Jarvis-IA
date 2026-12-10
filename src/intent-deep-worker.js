import {trainDeep,compareDeep} from './intent-deep.js';
self.onmessage=e=>{try{const t=performance.now(),r=trainDeep(e.data.examples),trainMs=performance.now()-t;self.postMessage({ok:true,...r,trainMs,comparison:compareDeep(r.state)});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
