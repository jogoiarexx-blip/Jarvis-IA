import {trainDeep,compareDeep,activationGate} from './intent-deep.js';

self.onmessage=e=>{
 try{
  const {examples,version}=e.data;
  const t=performance.now();
  const result=trainDeep(examples,{version});
  const trainMs=performance.now()-t;
  const comparison=compareDeep(result.state);
  // Same architecture, seed, epochs and personal examples. Only the curriculum differs.
  const classicGate=version===2?activationGate(trainDeep(examples).state):comparison.gate;
  self.postMessage({ok:true,...result,trainMs,classicGate,comparison});
 }catch(err){
  self.postMessage({ok:false,error:String(err.message||err)});
 }
};
