import {trainIntent,compareModels} from './intent-v2.js';
self.onmessage=e=>{try{const start=performance.now(),r=trainIntent(e.data.examples),trainMs=performance.now()-start,comparison=compareModels(r.state);self.postMessage({ok:true,...r,trainMs,comparison});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
