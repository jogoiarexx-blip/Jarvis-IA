import {normalize,infer} from './core.js';
export const actions=[
 {id:'run-program',label:'Executar programa salvo',requires:[],adds:[]},
 {id:'prepare-report',label:'Preparar relatório de conhecimentos',requires:[],adds:['relatório preparado']},
 {id:'verify-report',label:'Verificar relatório',requires:['relatório preparado'],adds:['relatório verificado']},
 {id:'download-report',label:'Disponibilizar relatório para download',requires:['relatório verificado'],adds:['relatório disponível']}
];
export function plan(data,goal,completed=[]){
 const target=normalize(goal), known=infer(data.facts,data.rules);
 // Operational facts are trusted only from actual completed actions.
 const state=new Set(completed), steps=[];
 const visiting=new Set();
 function solve(g){
 if(state.has(g))return true;
 const candidates=actions.filter(a=>a.adds.includes(g));
 if(!candidates.length)return known.has(g);
 if(visiting.has(g))return false;
 visiting.add(g);
 for(const a of candidates){
 const old=new Set(state), len=steps.length;
 if(a.requires.every(solve)){steps.push(a.id);a.adds.forEach(x=>state.add(x));visiting.delete(g);return true;}
 state.clear();old.forEach(x=>state.add(x));steps.length=len;
 }
 visiting.delete(g);return false;
 }
 const ok=solve(target);
 return {goal:target,ok,steps:ok?steps:[],reason:ok?'':'Objetivo sem ação disponível ou pré-requisito não satisfeito.'};
}
export async function executePlan(data,goal,handlers,approved){
 if(approved!==true)throw Error('Autorização necessária.');
 const p=plan(data,goal), completed=[], log=[];
 if(!p.ok)return {ok:false,log:[p.reason],completed};
 for(const id of p.steps){
 const a=actions.find(x=>x.id===id);
 try{
 if(!a||!a.requires.every(x=>completed.includes(x))||typeof handlers[id]!=='function')throw Error('Ação indisponível ou pré-requisito ausente.');
 if(await handlers[id]()!==true)throw Error('Resultado não verificado.');
 completed.push(...a.adds);log.push(a.label+': concluído');
 }catch(e){log.push(id+': '+e.message);return {ok:false,log,completed};}
 }
 return {ok:true,log,completed};
}
