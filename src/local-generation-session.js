import {buildMessages,formatGenerated,buildGroundedMessages} from './local-generation.js';
export function createLocalSession({makeWorker,onState=()=>{},loadTimeout=600000,generationTimeout=120000}){
 let worker=null,pending=null,seq=0,state='idle',history=[];
 function notify(s,text){state=s;onState(s,text);}
 function dispose(reason='Modelo descarregado.'){
  const p=pending;pending=null;if(p){clearTimeout(p.timer);p.reject(Error(reason));}
  worker?.terminate();worker=null;history=[];notify('idle',reason);
 }
 function request(type,payload,timeout){
  return new Promise((resolve,reject)=>{
   const id=++seq,timer=setTimeout(()=>dispose('Tempo limite; modelo descarregado.'),timeout);
   pending={id,resolve,reject,timer,type};
   try{worker.postMessage({id,type,...payload});}catch(e){dispose('Falha ao comunicar com o modelo.');}
  });
 }
 function handle(e){
  const m=e.data,p=pending;
  if(!p||m?.id!==p.id)return;
  if(m.type==='progress'&&p.type==='load'){notify('loading',String(m.text).slice(0,250));return;}
  if(m.type==='error'){dispose(String(m.text||'Falha no modelo'));return;}
  if((p.type==='load'&&m.type!=='ready')||(['generate','grounded'].includes(p.type)&&m.type!=='result'))return;
  clearTimeout(p.timer);pending=null;notify('ready','Modelo local pronto.');p.resolve(m.text);
 }
 return {
 get state(){return state;},
 async load(){
  if(state!=='idle')throw Error('Modelo já ativo ou em uso.');
  try{worker=makeWorker();worker.onmessage=handle;worker.onerror=()=>dispose('Falha no Worker ou no carregamento do runtime.');notify('loading','Preparando download do modelo…');await request('load',{},loadTimeout);}
  catch(e){if(worker)dispose(e.message);throw e;}
 },
 async generateGrounded(prompt,evidence){
  if(state!=='ready')throw Error('Modelo local não carregado.');
  buildGroundedMessages(prompt,evidence);
  notify('generating','Gerando com material didático local…');
  return request('grounded',{prompt:prompt.trim(),evidence:evidence.map(({id,title,text})=>({id,title,text}))},generationTimeout);
 },
 async generate(prompt){
  if(state!=='ready')throw Error('Ative e carregue o modelo local no painel primeiro.');
  buildMessages(prompt,history);
  notify('generating','Gerando texto local…');
  const answer=await request('generate',{prompt:prompt.trim(),history:history.slice()},generationTimeout);
  const result=formatGenerated(answer);
  history=[...history,{prompt:prompt.trim(),answer:answer.trim().slice(0,1800)}].slice(-2);
  return result;
 },
 resetContext(){if(state==='generating')dispose('Geração cancelada ao trocar conversa.');else history=[];},
 dispose
 };
}
