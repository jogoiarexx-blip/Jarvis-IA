export const normalize = s => s.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
const cache=new Map();let hits=0,misses=0;
export function cacheStats(){return {hits,misses,entries:cache.size};}
export function clearCache(){cache.clear();hits=misses=0;}
function copy(m){return new Map([...m].map(([k,v])=>[k,v&&[...v]]));}
export function infer(facts,rules){
 const key=JSON.stringify([facts,rules]),cached=cache.get(key);
 if(cached){hits++;cache.delete(key);cache.set(key,cached);return copy(cached);}
 misses++;
 const known=new Map(facts.map(f=>[normalize(f),null])),pending=new Map(),queue=[];
 const prepared=rules.map(r=>({c:normalize(r.conclusion),p:r.premises.map(normalize)}));
 prepared.forEach(({c,p},i)=>{if(!c||!p.length)return;const missing=new Set(p.filter(x=>!known.has(x)));if(!missing.size)queue.push(i);else for(const x of missing){if(!pending.has(x))pending.set(x,[]);pending.get(x).push({i,missing});}});
 for(let j=0;j<queue.length;j++){const {c,p}=prepared[queue[j]];if(known.has(c))continue;known.set(c,p);for(const item of pending.get(c)||[]){item.missing.delete(c);if(!item.missing.size)queue.push(item.i);}pending.delete(c);}
 if(key.length<=250000&&known.size<=4000){cache.set(key,copy(known));while(cache.size>4)cache.delete(cache.keys().next().value);}
 return known;
}
export function explain(known,goal){const g=normalize(goal);if(!known.has(g))return 'Ainda não tenho conhecimento suficiente.';const lines=[],seen=new Set(),stack=[[g,false]];while(stack.length){const [x,done]=stack.pop(),p=known.get(x);if(done){lines.push(x+' ← '+p.join(' + '));continue;}if(seen.has(x))continue;seen.add(x);if(p){stack.push([x,true]);for(let i=p.length-1;i>=0;i--)stack.push([p[i],false]);}else lines.push(x+' (fato ensinado)');}return lines.join('\n');}
