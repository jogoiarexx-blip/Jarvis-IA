import {runTestSuite} from './isolated-testing.js';
self.onmessage=e=>{try{self.postMessage({ok:true,report:runTestSuite(e.data.source,e.data.cases,{budget:e.data.budget})});}catch(err){self.postMessage({ok:false,error:String(err.message).slice(0,500)});}};
