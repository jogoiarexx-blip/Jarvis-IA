import {audit} from './audit.js';
import {normalize,infer} from './core.js';
import {actions} from './planner.js';
const catalog=new Map(actions.map(a=>[a.id,a]));
export function validateSkills(rows){
 if(!Array.isArray(rows)||rows.length>100)throw Error('Limite de 100 habilidades.');
 const ids=new Set();
 const clean=rows.map(r=>{
 if(!r||typeof r.name!=='string'||!normalize(r.name)||r.name.length>100||!Array.isArray(r.steps)||!r.steps.length||r.steps.length>30||r.steps.some(s=>typeof s!=='string'||s.length>110))throw Error('Habilidade inválida.');
 const name=normalize(r.name);if(ids.has(name))throw Error('Nome duplicado.');ids.add(name);
 if(!Array.isArray(r.requires)||r.requires.length>30||r.requires.some(s=>typeof s!=='string'||!normalize(s)||s.length>500))throw Error('Pré-requisitos inválidos.');
 return {name,requires:r.requires.map(normalize),steps:[...r.steps]};
 });
 for(const r of clean)compile(clean,r.name);
 return clean;
}
export function compile(rows,name){
 const map=new Map(rows.map(r=>[r.name,r])),active=new Set(),steps=[],requires=new Set(),effects=new Set();
 function visit(id){
 if(active.has(id))throw Error('Referência circular.');
 const r=map.get(id);if(!r)throw Error('Habilidade inexistente: '+id);
 active.add(id);r.requires.forEach(x=>requires.add(x));
 for(const s of r.steps){
 if(s.startsWith('skill:')){visit(normalize(s.slice(6)));continue;}
 const a=catalog.get(s);if(!a)throw Error('Ação não autorizada: '+s);
 if(steps.length>=100)throw Error('Plano excede 100 ações.');
 if(!a.requires.every(x=>effects.has(x)))throw Error('Pré-requisito operacional ausente: '+s);
 steps.push(s);a.adds.forEach(x=>effects.add(x));
 }active.delete(id);
 }
 visit(normalize(name));return {steps,requires:[...requires]};
}
export async function executeSkill(rows,name,data,handlers,approved){
 if(approved!==true)throw Error('Autorização necessária.');
 const p=compile(validateSkills(rows),name),known=infer(data.facts,data.rules),log=[];
 if(!p.requires.every(x=>known.has(x)&&audit(data,x).status==='supported'))return {ok:false,log:['Pré-requisitos de conhecimento não satisfeitos.']};
 const effects=new Set();
 for(const id of p.steps){const a=catalog.get(id);try{
 if(!a.requires.every(x=>effects.has(x))||!Object.hasOwn(handlers,id)||typeof handlers[id]!=='function'||await handlers[id]()!==true)throw Error('Resultado não verificado.');
 a.adds.forEach(x=>effects.add(x));log.push(a.label+': concluído');
 }catch(e){log.push(id+': '+e.message);return {ok:false,log};}}
 return {ok:true,log};
}
