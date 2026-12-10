import {benchmarkAttention} from './attention.js';
self.onmessage=()=>{try{self.postMessage({ok:true,...benchmarkAttention()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
