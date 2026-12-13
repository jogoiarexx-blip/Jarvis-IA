import {trainSchool} from './intent-school.js';
self.onmessage=()=>{try{self.postMessage({ok:true,...trainSchool()});}catch(e){self.postMessage({ok:false,error:String(e.message||e)});}};
