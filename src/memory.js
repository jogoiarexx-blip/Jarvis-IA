import {normalize} from './core.js';
export function validate(data){
 if(!data||!Array.isArray(data.facts)||!Array.isArray(data.rules)||data.facts.length>2000||data.rules.length>1000)throw Error('Formato ou limite de memória inválido.');
 const clean=s=>{if(typeof s!=='string'||s.length>500||!normalize(s))throw Error('Texto inválido.');return normalize(s);};
 const facts=[...new Set(data.facts.map(clean))], rules=[], seen=new Set();
 for(const r of data.rules){if(!r||!Array.isArray(r.premises)||!r.premises.length||r.premises.length>30)throw Error('Regra inválida.');
 const rule={premises:[...new Set(r.premises.map(clean))].sort(),conclusion:clean(r.conclusion)};
 const key=JSON.stringify(rule);if(!seen.has(key)){seen.add(key);rules.push(rule);}}
 return {facts,rules};
}
export function merge(a,b){return validate({facts:[...a.facts,...b.facts],rules:[...a.rules,...b.rules]});}
