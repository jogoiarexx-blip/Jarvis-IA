import {normalize,infer} from './core.js';
import {validate} from './memory.js';
export function opposite(s){s=normalize(s);return s.startsWith('não ')?s.slice(4):'não '+s;}
export function audit(data,goal){
 const known=infer(data.facts,data.rules),g=normalize(goal),conflicts=[];
 for(const k of known.keys())if(k.startsWith('não ')&&known.has(opposite(k)))conflicts.push([opposite(k),k]);
 const seen=new Set(),stack=[g,opposite(g)];while(stack.length){const k=stack.pop();if(seen.has(k))continue;seen.add(k);for(const p of known.get(k)||[])stack.push(p);}
 const relevant=conflicts.filter(p=>p.some(k=>seen.has(k)));
 return {status:relevant.length?'conflict':known.has(g)?'supported':known.has(opposite(g))?'opposed':'unknown',conflicts,relevant};
}
export function correction(data,remove,add){
 const old=normalize(remove),next=normalize(add);
 if(!data.facts.includes(old)||!next||old===next)throw Error('Selecione um fato existente e uma correção diferente.');
 return validate({facts:data.facts.filter(f=>f!==old).concat(next),rules:data.rules});
}
export function critique(data,goal){const a=audit(data,goal);return a.status==='conflict'?'Conclusão suspensa: contradição na cadeia de evidências. '+a.relevant.map(p=>p.join(' / ')).join('; '):a.status==='opposed'?'A memória sustenta a negação explícita da consulta.':a.status==='unknown'?'Conhecimento insuficiente; ausência de prova não significa falsidade.':'Conclusão sustentada pelas regras atuais; não constitui verificação externa.';}
