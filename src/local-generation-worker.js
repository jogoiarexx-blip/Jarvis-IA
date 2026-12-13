import {createGenerator,RUNTIME_URL} from './local-generation.js';
const gen=createGenerator({loadRuntime:()=>import(RUNTIME_URL),checkGPU:async()=>!!(await self.navigator.gpu?.requestAdapter())});
let busy=false;
self.onmessage=async e=>{
 const {id,type,prompt,history,evidence}=e.data||{};
 if(!Number.isSafeInteger(id)||busy)return;
 busy=true;
 try{
  if(type==='load'){await gen.load(text=>self.postMessage({id,type:'progress',text}));self.postMessage({id,type:'ready'});}
  else if(type==='grounded'){const text=await gen.generateGrounded(prompt,evidence);self.postMessage({id,type:'result',text});}
  else if(type==='generate'){const text=await gen.generate(prompt,history);self.postMessage({id,type:'result',text});}
  else throw Error('Operação desconhecida.');
 }catch(err){self.postMessage({id,type:'error',text:String(err.message||err).slice(0,300)});}
 finally{busy=false;}
};
