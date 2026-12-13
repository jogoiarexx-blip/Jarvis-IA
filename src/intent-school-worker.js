import {trainSchool} from './intent-school.js';
import {trainRound3} from './intent-school-round3.js';
self.onmessage=e=>{try{self.postMessage({ok:true,...(e.data?.round===3?trainRound3():trainSchool())});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
