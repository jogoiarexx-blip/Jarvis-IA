import {releaseBenchmark} from './release-benchmark.js';
self.onmessage=()=>{try{self.postMessage({ok:true,result:releaseBenchmark()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
