// CP39: bounded memoization and lazy initialization.
export const clock=()=>globalThis.performance?.now?.()??Date.now();
export function lazyModule(load){
 let promise=null,ready=false,attempts=0,durationMs=null;
 return {get(){if(!promise){attempts++;const t=clock();promise=Promise.resolve().then(load).then(value=>{ready=true;durationMs=clock()-t;return value;},error=>{promise=null;throw error;});}return promise;},stats(){return {ready,attempts,durationMs};}};
}
export function singleMemo(build){
 let key=null,value=null,valid=false,hits=0,misses=0;
 return {get(k,...args){if(valid&&Object.is(key,k)){hits++;return value;}const next=build(...args);key=k;value=next;valid=true;misses++;return next;},clear(){key=null;value=null;valid=false;},stats(){return {hits,misses,entries:valid?1:0};}};
}
export function createLazyRegistry(){
 const modules=new Map();
 return {register(id,load){if(modules.has(id))throw Error('Módulo duplicado');const m=lazyModule(load);modules.set(id,m);return m;},get(id){const m=modules.get(id);if(!m)throw Error('Módulo desconhecido');return m.get();},stats(){return [...modules].map(([id,m])=>({id,...m.stats()}));}};
}
