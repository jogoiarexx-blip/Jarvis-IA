import {runNeural083} from './neural-083.js';
self.onmessage=e=>{try{self.postMessage({ok:true,report:runNeural083(e.data.examples)});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
