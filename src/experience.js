export const strategies=['direct','roundtrip'];
export function choose(history,goal){
 const scores=strategies.map(id=>{const rows=history.filter(r=>r.goal===goal&&r.strategy===id);return {id,n:rows.length,score:(1+rows.filter(r=>r.ok).length)/(2+rows.length)};});
 return scores.sort((a,b)=>b.score-a.score||a.n-b.n)[0].id;
}
export function record(history,entry){
 if(!strategies.includes(entry.strategy)||typeof entry.goal!=='string'||typeof entry.ok!=='boolean')throw Error('Experiência inválida.');
 return [...history,{goal:entry.goal.slice(0,500),strategy:entry.strategy,ok:entry.ok,log:entry.log.map(x=>String(x).slice(0,500)).slice(0,20),at:new Date().toISOString()}].slice(-200);
}
export function loadHistory(storage){
 try{const h=JSON.parse(storage.getItem('jarvis-experience-v1')||'[]');return Array.isArray(h)?h.filter(r=>r&&strategies.includes(r.strategy)&&typeof r.goal==='string'&&typeof r.ok==='boolean'&&typeof r.at==='string').slice(-200):[];}catch{return [];}
}
export function prepareReport(data,conclusions,strategy){
 const report={facts:data.facts,rules:data.rules,conclusions};
 if(strategy==='direct')return report;
 if(strategy==='roundtrip')return JSON.parse(JSON.stringify(report));
 throw Error('Estratégia desconhecida.');
}
