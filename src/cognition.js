import {audit,critique} from './audit.js';
import {plan,executePlan} from './planner.js';
import {choose} from './experience.js';
import {NeuralNetwork} from './neural.js';
export function assess(data,goal,services={}){
 const a=audit(data,goal),answer=a.status==='conflict'?critique(data,goal):[services.answer?.()||'',critique(data,goal)].filter(Boolean).join('\n');
 return {status:a.status,answer,related:a.status==='unknown'?services.related?.(goal)||'':'',documents:a.status!=='conflict'?services.documents?.(goal)||'':''};
}
export function predict(weights,inputs,data,goal){
 const a=audit(data,goal),value=NeuralNetwork.restore(weights).predict(inputs);
 return {value,status:a.status,usable:a.status!=='conflict',note:'Estimativa numérica; não comprova a consulta nem autoriza ações.'};
}
export function prepare(data,goal,history=[]){
 const p=plan(data,goal),a=audit(data,goal);
 return {...p,ok:p.ok&&a.status!=='conflict'&&a.status!=='opposed',strategy:choose(history,p.goal),reason:a.status==='conflict'||a.status==='opposed'?'Objetivo bloqueado pela auditoria.':p.reason};
}
export async function execute(data,goal,handlers,approved){
 if(approved!==true)throw Error('Autorização necessária.');
 const p=prepare(data,goal);if(!p.ok)return {ok:false,log:[p.reason],completed:[]};
 return executePlan(data,goal,handlers,true);
}
