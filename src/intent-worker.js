import {trainIntent,evaluateIntent} from './intent-neural.js';
self.onmessage=e=>{try{const r=trainIntent(e.data.examples);self.postMessage({ok:true,...r,metrics:evaluateIntent(r.state)});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
