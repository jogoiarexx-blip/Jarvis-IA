import {infer,normalize} from './core.js';
export function buildGraph(data){
 const known=infer(data.facts,data.rules),edges=[];
 data.rules.forEach((r,i)=>{const id='rule:'+i;r.premises.forEach(p=>edges.push({from:'concept:'+normalize(p),to:id}));edges.push({from:id,to:'concept:'+normalize(r.conclusion)});});
 return {nodes:[...new Set([...data.facts,...data.rules.flatMap(r=>[...r.premises,r.conclusion])].map(normalize))].map(s=>({id:'concept:'+s,label:s,kind:known.has(s)?known.get(s)===null?'fact':'inferred':'unknown'})).concat(data.rules.map((r,i)=>({id:'rule:'+i,label:'E',kind:'rule',active:r.premises.every(p=>known.has(normalize(p)))}))),edges};
}
export function diagnose(data,goal){
 const g=normalize(goal),known=infer(data.facts,data.rules);
 return {known:known.has(g), alternatives:data.rules.filter(r=>normalize(r.conclusion)===g).map(r=>({premises:r.premises,missing:r.premises.filter(p=>!known.has(normalize(p)))}))};
}
