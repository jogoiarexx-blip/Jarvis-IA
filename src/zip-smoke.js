// Restricted smoke-test interpreter. Never evaluate or import user JavaScript.
import {safePath} from './archives.js';
import {tracePureFunction,validatePureArgs} from './pure-function.js';
const scalar=x=>x===null||typeof x==='boolean'||typeof x==='string'&&x.length<=500||typeof x==='number'&&Number.isFinite(x);
export function parseSmokeCases(raw){
 if(typeof raw!=='string'||raw.length>12000)throw Error('Especificação acima do limite');
 const cases=JSON.parse(raw);
 if(!Array.isArray(cases)||!cases.length||cases.length>16)throw Error('Informe de 1 a 16 testes');
 return cases.map(c=>{
  if(!c||!['json','const','function'].includes(c.kind)||!scalar(c.expected))throw Error('Teste inválido; use esperado escalar');
  const path=safePath(c.path);
  if(c.kind==='json'){
   if(!/\.json$/i.test(path)||!Array.isArray(c.key)||c.key.length>12||c.key.some(k=>typeof k!=='string'||k.length>100))throw Error('Caminho JSON inválido');
   return {kind:c.kind,path,key:c.key,expected:c.expected};
  }
  if(!/\.(?:js|mjs|cjs)$/i.test(path)||typeof c.key!=='string'||!/^[A-Za-z_$][\w$]{0,79}$/.test(c.key))throw Error('Constante inválida');
  if(c.kind==='function'){if(typeof c.expected==='string')throw Error('Retorno da função inválido');return {kind:c.kind,path,key:c.key,args:validatePureArgs(c.args),expected:c.expected};}
  return {kind:c.kind,path,key:c.key,expected:c.expected};
 });
}
const constants=new Map([['Math.PI',Math.PI],['Math.E',Math.E],['Number.POSITIVE_INFINITY',Infinity],['Number.NaN',NaN]]);
export function runSmokeCase(c,text){
 try{
  if(typeof text!=='string'||text.length>200000)throw Error('Fonte indisponível ou acima do limite');
  let actual;
  if(c.kind==='json'){
   actual=JSON.parse(text);
   for(const k of c.key){if(actual===null||typeof actual!=='object'||!Object.hasOwn(actual,k))throw Error('Chave ausente: '+k);actual=actual[k];}
  }else if(c.kind==='function'){
   const r=tracePureFunction(text,c.key,c.args);const debug={steps:r.steps,trace:r.trace,truncated:r.truncated};
   if(!r.ok)return {status:'erro',reason:r.error,last:r.last,...debug};
   return {status:Object.is(r.value,c.expected)?'passou':'falhou',actual:r.value,expected:c.expected,...debug};
  }else{
   // Whole-source grammar: a single const declaration; no calls, imports, loops, or globals.
   const m=/^\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(Math\.[A-Za-z]+|Number\.[A-Za-z_]+|-?(?:0|[1-9]\d*)(?:\.\d+)?|true|false|null)\s*;\s*$/.exec(text);
   if(!m||m[1]!==c.key)return {status:'não suportado',reason:'Somente declaração const isolada com literal ou constante conhecida'};
   if(/^(?:Math|Number)\./.test(m[2])){if(!constants.has(m[2]))throw Error('Constante desconhecida: '+m[2]);actual=constants.get(m[2]);}
   else actual=JSON.parse(m[2]);
  }
  if(!scalar(actual))return {status:'falhou',reason:'Resultado não escalar finito'};
  return {status:Object.is(actual,c.expected)?'passou':'falhou',actual,expected:c.expected};
 }catch(e){return {status:'erro',reason:String(e.message||e).slice(0,300)};}
}
export function compareSmokeCases(cases,before,after){
 const rows=cases.map((c,i)=>{
  const a=runSmokeCase(c,before[i]),b=runSmokeCase(c,after[i]);
  return {case:c,before:a,after:b,regression:a.status==='passou'&&b.status!=='passou',improved:a.status!=='passou'&&b.status==='passou'};
 });
 return {rows,passed:rows.filter(r=>r.after.status==='passou').length,regressions:rows.filter(r=>r.regression).length,ok:rows.every(r=>r.after.status==='passou'),warning:'Testes declarativos de JSON, const isolada e subconjunto de função pura; não executa JavaScript arbitrário, DOM, jogo ou dependências. Não mede FPS.'};
}
export async function smokeInWorker(cases,before,after){
 if(typeof Worker!=='function')throw Error('Worker de testes indisponível');
 return new Promise((resolve,reject)=>{
  let worker,timer,done=false;
  const finish=(error,result)=>{if(done)return;done=true;clearTimeout(timer);worker?.terminate();error?reject(error):resolve(result);};
  try{worker=new Worker(new URL('./zip-smoke-worker.js',import.meta.url),{type:'module'});worker.onmessage=e=>{if(e.data?.ok)finish(null,e.data.report);else finish(Error(e.data?.error||'Teste indisponível'));};worker.onerror=()=>finish(Error('Worker de testes indisponível'));timer=setTimeout(()=>finish(Error('Tempo limite de testes')),5000);worker.postMessage({cases,before,after});}catch(e){finish(e);}
 });
}
