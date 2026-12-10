// CP48: syntax-only analysis. No eval, Function, import of user source, or execution.
const MODES=['module','script'];
export function syntaxModes(path){return /\.mjs$/i.test(path)?['module']:/\.cjs$/i.test(path)?['script']:MODES.slice();}
export async function checkSyntax(path,text,{signal,timeout=10000}={}){
 if(typeof text!=='string'||text.length>200000||!Number.isInteger(timeout)||timeout<1||timeout>20000)throw Error('Limites de validação inválidos');
 if(signal?.aborted)throw Error('Cancelado');
 const modes=syntaxModes(path);
 if(typeof Worker==='function'){
 return new Promise((resolve,reject)=>{
 let worker,timer,done=false;
 const finish=(err,value)=>{if(done)return;done=true;clearTimeout(timer);signal?.removeEventListener('abort',abort);worker?.terminate();err?reject(err):resolve(value);};
 const abort=()=>finish(Error('Cancelado'));
 try{worker=new Worker(new URL('./patch-syntax-worker.js',import.meta.url),{type:'module'});worker.onmessage=e=>{const x=e.data;if(!x?.ok)finish(Error(x?.error||'Parser indisponível'));else finish(null,x.result);};worker.onerror=()=>finish(Error('Worker/parser indisponível; nenhuma candidata liberada.'));timer=setTimeout(()=>finish(Error('Tempo limite do parser')),timeout);signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)return abort();worker.postMessage({text,modes});}catch(e){finish(e);}
 });
 }
 // Node test/runtime adapter: --check reads stdin and checks syntax without evaluating the source.
 if(typeof process!=='undefined'&&process.versions?.node){
 const {spawnSync}=await import('node:child_process');const results=[];
 for(const mode of modes){if(signal?.aborted)throw Error('Cancelado');
 const r=spawnSync(process.execPath,['--check','--input-type='+ (mode==='module'?'module':'commonjs')],{input:text,encoding:'utf8',timeout:Math.min(timeout,5000),maxBuffer:65536,env:{},windowsHide:true});
 if(r.error||r.status===null)throw Error('Verificador Node indisponível ou tempo limite');
 results.push({mode,valid:r.status===0,error:r.status===0?'':String(r.stderr||'Sintaxe inválida').slice(0,300)});
 }
 return {engine:'Node --check (sem execução)',modes:results};
 }
 throw Error('Verificador de sintaxe indisponível; nenhuma candidata liberada.');
}
