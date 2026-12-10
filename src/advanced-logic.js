// CP66: finite signed propositional Horn logic, explicit assumptions, no action execution.
import {validate} from './memory.js';
import {collectEvidence,DIAGNOSTICS,parseRules} from './project-reasoning.js';
import {PROJECT_KEY,emptyProjects,validateProjects} from './project-memory.js';
export function literal(s){
 if(typeof s!=='string'||s.length>500||!s.trim()||/[\x00-\x1f]/.test(s))throw Error('Proposição inválida');
 s=s.normalize('NFC').trim().toLocaleLowerCase('pt-BR').replace(/\s+/g,' ');
 const m=s.match(/^(?:não|nao):\s*(.*)$/);
 if(m){if(!m[1]||/^(?:não|nao):/.test(m[1]))throw Error('Negação inválida');return 'não: '+m[1];}return s;
}
const base=s=>s.startsWith('não: ')?s.slice(5):s;
const opposite=s=>s.startsWith('não: ')?base(s):'não: '+s;
function closure(facts,rules,blocked){
 const known=new Map(),queue=[],waiting=new Map();
 function add(a,proof){if(blocked.has(base(a))||known.has(a))return;known.set(a,proof);queue.push(a);}
 for(const f of facts)add(f.atom,{kind:f.kind,source:f.source});
 for(const r of rules){if(blocked.has(base(r.conclusion)))continue;const missing=new Set(r.premises.filter(p=>!known.has(p)));if(!missing.size)add(r.conclusion,{kind:'regra',id:r.id,premises:r.premises});else for(const p of missing){if(!waiting.has(p))waiting.set(p,[]);waiting.get(p).push({r,missing});}}
 for(let i=0;i<queue.length;i++){const a=queue[i];for(const w of waiting.get(a)||[]){w.missing.delete(a);if(!w.missing.size)add(w.r.conclusion,{kind:'regra',id:w.r.id,premises:w.r.premises});}waiting.delete(a);}
 return known;
}
function proof(known,goal){const stack=[goal],seen=new Set(),nodes=[];while(stack.length&&nodes.length<100){const a=stack.pop();if(seen.has(a)||!known.has(a))continue;seen.add(a);const p=known.get(a);nodes.push({atom:a,...p});if(p.premises)stack.push(...p.premises);}return {nodes,truncated:stack.some(a=>!seen.has(a))};}
function evaluate(facts,rules,goal,flagged){
 const raw=closure(facts,rules,new Set()),blocked=new Set(flagged);
 for(const a of raw.keys())if(raw.has(opposite(a)))blocked.add(base(a));
 const known=closure(facts,rules,blocked),neg=opposite(goal);
 const status=blocked.has(base(goal))?'conflito':known.has(goal)?'sustentado':known.has(neg)?'negado':raw.has(goal)||raw.has(neg)?'suspenso':'insuficiente';
 const target=status==='sustentado'?goal:status==='negado'?neg:null;
 const alternatives=rules.filter(r=>r.conclusion===goal).slice(0,12).map(r=>({id:r.id,conditions:r.premises.map(p=>({atom:p,status:blocked.has(base(p))?'conflito':known.has(p)?'sustentada':known.has(opposite(p))?'negada':'ausente'}))}));
 return {status,proof:target?proof(known,target):{nodes:[],truncated:false},conflicts:[...blocked].sort(),alternatives,known:known.size};
}
export function logicContext(storage,data,scope,revision=''){
 if(scope==='geral'){const s=validate(data);return {facts:s.facts.map(x=>({atom:x,kind:'fato ensinado',source:'memória geral'})),rules:s.rules.map((r,i)=>({...r,id:'geral-'+(i+1)})),flagged:[],excluded:0};}
 if(scope!=='projeto')throw Error('Escopo inválido');
 const s=validateProjects(JSON.parse(storage.getItem(PROJECT_KEY)||JSON.stringify(emptyProjects())));if(!s.active)throw Error('Selecione um projeto ativo');
 const e=collectEvidence(s,s.active,{revision});return {facts:e.facts.map(f=>({atom:f.atom,kind:'evidência declarada',source:f.source+' | '+(f.revision||'sem revisão')+' | '+f.id})),rules:DIAGNOSTICS,flagged:e.facts.filter(f=>f.flagged).map(f=>base(f.atom)),excluded:e.excluded.length};
}
export function reasonAdvanced(context,goal,{customRules='',assumptions=''}={}){
 goal=literal(goal);if(typeof assumptions!=='string'||assumptions.length>8000)throw Error('Hipóteses acima do limite');
 const assumed=[...new Set(assumptions.split(/\r?\n/).filter(s=>s.trim()).map(literal))];if(assumed.length>32)throw Error('Até 32 hipóteses');
 const facts=context.facts.map(f=>({...f,atom:literal(f.atom)}));
 const rules=[...context.rules,...parseRules(customRules)].map(r=>({id:r.id,premises:[...new Set(r.premises.map(literal))],conclusion:literal(r.conclusion)}));
 const flagged=context.flagged.map(x=>base(literal(x)));
 const baseline=evaluate(facts,rules,goal,flagged);
 const scenario=assumed.length?evaluate([...facts,...assumed.map(atom=>({atom,kind:'hipótese temporária',source:'simulação não persistente'}))],rules,goal,flagged):null;
 return {goal,baseline,scenario,assumptions:assumed,excluded:context.excluded,ruleCount:rules.length,warning:'Dedução condicional a fatos declarados e regras explícitas. Ausência de prova não é negação. Sem verificação externa, contraposição, execução ou alteração de memória.'};
}
export function formatLogic(r){
 const part=(label,x)=>label+': '+x.status+'\n'+(x.proof.nodes.length?x.proof.nodes.slice(0,20).map(p=>p.atom+' — '+(p.kind==='regra'?p.id+' ← '+p.premises.join(' + '):p.kind+' ('+p.source+')')).join('\n'):'Condições de regras diretas:\n'+x.alternatives.slice(0,4).map(a=>a.id+': '+a.conditions.map(c=>c.atom+' ['+c.status+']').join(' + ')).join('\n'))+(x.conflicts.length?'\nConflitos: '+x.conflicts.slice(0,12).join(', '):'')+(x.proof.truncated||x.proof.nodes.length>20?'\nProva exibida parcialmente.':'');
 return ('Objetivo: '+r.goal+'\n'+part('Base',r.baseline)+(r.scenario?'\n\n'+part('Cenário hipotético',r.scenario):'')+'\n'+r.warning).slice(0,3900);
}
