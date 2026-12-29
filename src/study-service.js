import {WIDTH,HIDDEN} from './semantic-net.js';
import {curriculum,lessonSearchReply} from './lesson-search.js';
import {validatePersonal,buildIndex,rank,answerFor,safeQuestion,compareTopics,related} from './semantic-search.js';

export const KEY='jarvis-study-examples-1';
let active=null,busy=null,validated=null;
const listeners=new Set();
const update=t=>{for(const fn of listeners)fn(t);};
export function observe(fn){listeners.add(fn);fn(info());}
export function examples(){
 const raw=localStorage.getItem(KEY);
 if(!raw){validated=null;return [];}
 if(validated?.raw===raw)return validated.items.map(x=>({...x}));
 if(raw.length>90000)throw Error('Exemplos fora do limite.');
 const items=validatePersonal(JSON.parse(raw));
 validated={raw,items};
 return items.map(x=>({...x}));
}
export function info(){
 const n=curriculum().length;
 const count=HIDDEN*(WIDTH+n);
 return n+' aulas · '+count.toLocaleString('pt-BR')+' pesos · '+WIDTH+' entradas → '+HIDDEN+' neurônios → '+n+' temas. '+
 (busy?'Treinando…':active?active.model.examples+' exemplos de treino · '+active.model.epochs+' épocas · '+active.elapsed+' ms de preparação · '+(count*4/1048576).toFixed(2).replace('.',',')+' MiB de pesos.':'O treino começa na primeira busca neural ou pelo botão abaixo.');
}
export function reset(){
 active=null;
 lexical=null;
 validated=null;
 busy?.cancel();
 update(info());
}
export function ready(){
 if(busy)return busy.promise;
 let personal;
 try{personal=examples();}catch{personal=[];}
 const key=JSON.stringify(personal);
 if(active?.key===key)return Promise.resolve(active);
 const started=performance.now();
 const worker=new Worker(new URL('./study-worker.js',import.meta.url),{type:'module'});
 let resolve,reject;
 const promise=new Promise((a,b)=>{resolve=a;reject=b;});
 const timer=setTimeout(()=>finish('Tempo de treino excedido.'),45000);
 function finish(error,model){
  if(busy?.promise!==promise)return;
  clearTimeout(timer);worker.terminate();busy=null;
  if(error){reject(Error(error));update(error);return;}
  active={key,index:buildIndex(personal),model,elapsed:Math.round(performance.now()-started)};resolve(active);update(info());
 }
 busy={promise,cancel:()=>finish('Treino interrompido.')};
 worker.onerror=()=>finish('Falha no treino local. A busca por palavras segue disponível.');
 worker.onmessage=({data})=>{
  if(data.epoch){update('Treino local · época '+data.epoch+' de '+data.epochs);return;}
  if(data.model?.a.length!==WIDTH*HIDDEN||data.model?.b.length!==curriculum().length*HIDDEN){
   finish(data.error||'Modelo incompatível.');return;
  }
  finish(null,data.model);
 };
 worker.postMessage(personal);
 update(info());
 return promise;
}
export async function search(q){
 if(!safeQuestion(q))return [];
 const {index,model}=await ready();
 return rank(q,index,model);
}
let lexical;
export function quickSearch(query){
 if(!safeQuestion(query))return [];
 let personal;
 try{personal=examples();}catch{personal=[];}
 const key=JSON.stringify(personal);
 if(active?.key===key)return rank(query,active.index,active.model);
 if(lexical?.key!==key)lexical={key,index:buildIndex(personal)};
 return rank(query,lexical.index,null);
}
export async function studyAnswer(input,prior,explicit=false){
 if(typeof input!=='string'||input.length>260)return null;
 const q=input.trim().replace(/^(?:jarvis|jarves)[, ]+/i,'');
 if(/^assuntos relacionados[.!?]?$/i.test(q))return related(prior);
 const compared=compareTopics(q,prior);
 if(compared)return compared;
 const forced=q.match(/^(?:busca neural|pesquisa neural|estudar|quero estudar|aula sobre|me ensine sobre)\s*:?\s+(.{3,220})$/i);
 const natural=q.match(/^(?:como|por que|porque|me explica|quero aprender|quero entender|o que [eé]|oq [eé])\s+(.{3,220})$/i);
 if(!forced&&!explicit&&!natural)return null;
 const query=forced?.[1]||natural?.[1]||q;
 if(!safeQuestion(query))return null;
 const exact=lessonSearchReply('Buscar aula sobre '+query);
 if(forced&&exact?.topic&&(!/^(?:busca neural|pesquisa neural)\b/i.test(q)||exact.topic.toLowerCase()===query.toLowerCase()))return exact;
 try{
  const neural=/^(?:busca neural|pesquisa neural)\b/i.test(q);
  const list=neural?await search(query):quickSearch(query);
  if(!neural&&list.length&&!list[0].signal&&!list[0].exact&&!list[0].personal){
   const options=list.filter(x=>x.coverage>=.6&&x.anchors>=1&&!x.identifierOnly).map(x=>x.lesson.title);
   if(!options.length)return forced||explicit?exact:null;
   return {topic:null,options,text:'Encontrei estes temas na biblioteca. Qual deles combina com sua dúvida?\n'+options.map(x=>'• '+x).join('\n')};
  }
  const result=answerFor(list);
  if(result&&(forced||explicit||list[0].personal||list[0].exact||list[0].coverage>=.5&&list[0].signal>=2.5))return result;
 }catch{
  if(forced)return {topic:exact?.topic||null,text:'Busca neural indisponível. Busca por palavras\n'+(exact?.text||'Tente outro assunto.')};
 }
 return forced?exact||{topic:null,text:'Preciso de mais detalhes sobre o assunto.'}:null;
}
