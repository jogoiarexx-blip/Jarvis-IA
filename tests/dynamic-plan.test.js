import test from 'node:test';import assert from 'node:assert/strict';
import {makePlan,planStatus,recordPlanEvent,revisePlan,parseTaskDraft,formatTaskDraft,validatePlan,formatPlan,draftFailureInvestigation} from '../src/dynamic-plan.js';
const tasks=[{id:'a',title:'baseline',priority:4,deps:[]},{id:'b',title:'teste',priority:5,deps:['a']},{id:'c',title:'independente',priority:3,deps:[]},{id:'d',title:'revisão',priority:5,deps:['b']}];
const fresh=()=>makePlan({goal:'otimizar',tasks},true);
const event=(s,task,action)=>recordPlanEvent(s,{task,action,reason:'evidência declarada',at:'2026-12-10T00:00:00Z'},true);
test('CP69 dependências e prioridade',()=>{const p=fresh();assert.deepEqual(planStatus(p).ready,['a','c']);assert.throws(()=>event(p,'b','iniciar'));assert.deepEqual(planStatus(event(event(p,'a','iniciar'),'a','concluir')).ready,['b','c']);});
test('CP69 falha bloqueia descendentes mas não independentes',()=>{const p=event(event(fresh(),'a','iniciar'),'a','falhar'),s=planStatus(p);assert.deepEqual(s.ready,['c']);assert.equal(s.rows.find(t=>t.id==='d').status,'bloqueada por falha');assert.deepEqual(s.rows.find(t=>t.id==='d').failed,['a']);});
test('CP69 retry não equivale a sucesso',()=>{const p=event(event(event(fresh(),'a','iniciar'),'a','falhar'),'a','tentar novamente');assert.deepEqual(planStatus(p).ready,['a','c']);assert.equal(planStatus(p).completed,0);assert.equal(p.events.length,3);});
test('CP69 revisão explícita e preserva histórico',()=>{const p=event(fresh(),'a','iniciar');assert.throws(()=>revisePlan(p,tasks.filter(t=>t.id!=='a'),true));assert.throws(()=>revisePlan(p,tasks.map(t=>t.id==='a'?{...t,title:'novo'}:t),true));assert.throws(()=>revisePlan(p,tasks,false));const n=revisePlan(p,tasks.map(t=>t.id==='c'?{...t,priority:5}:t),true);assert.deepEqual(n.events,p.events);});
test('CP69 rejeita ciclo, dependência ausente e ação sem aprovação',()=>{assert.throws(()=>makePlan({goal:'x',tasks:[{...tasks[0],deps:['b']},tasks[1]]},true));assert.throws(()=>makePlan({goal:'x',tasks:[tasks[1]]},true));assert.throws(()=>makePlan({goal:'x',tasks},false));assert.throws(()=>recordPlanEvent(fresh(),{},false));});
test('CP69 valida restauração por replay de eventos',()=>{assert.throws(()=>validatePlan({...fresh(),events:[{task:'b',action:'concluir',reason:'x',at:'2026-12-10T00:00:00Z'}]}));assert.deepEqual(parseTaskDraft(formatTaskDraft(tasks)),tasks);assert.throws(()=>parseTaskDraft('a|5|x'));});
test('CP69 conclusão exige todas as tarefas concluídas',()=>{let p=fresh();for(const k of ['a','b','c','d'])p=event(event(p,k,'iniciar'),k,'concluir');assert.equal(planStatus(p).done,true);assert.match(formatPlan(p),/4\/4/);});

test('investigação recupera falha atual, revisão, escopo e dependências transitivas',()=>{
 let p=makePlan({goal:'otimizar',project:'jogo-a',revision:'r5',tasks},true);
 p=event(p,'a','iniciar');p=recordPlanEvent(p,{task:'a',action:'falhar',reason:'Queda de FPS',at:'2026-12-10T00:00:00Z'},true);
 const before=JSON.stringify(p),d=draftFailureInvestigation(p,'a');
 assert.equal(d.scope,'projeto');assert.equal(d.project,'jogo-a');assert.equal(d.revision,'r5');assert.equal(d.problem,'Queda de FPS');assert.deepEqual(d.blocked,['b','d']);assert.equal(d.history.length,2);assert.equal(JSON.stringify(p),before);
 assert.throws(()=>draftFailureInvestigation(p,'c'));assert.throws(()=>draftFailureInvestigation(event(p,'a','tentar novamente'),'a'));
});
test('investigação usa a última falha sem apagar tentativas anteriores',()=>{
 let p=event(event(fresh(),'a','iniciar'),'a','falhar');
 for(const action of ['tentar novamente','iniciar'])p=event(p,'a',action);
 p=recordPlanEvent(p,{task:'a',action:'falhar',reason:'Erro novo',at:'2026-12-10T00:01:00Z'},true);
 const d=draftFailureInvestigation(p,'a');assert.equal(d.problem,'Erro novo');assert.equal(d.scope,'geral');assert.equal(d.history.filter(e=>e.action==='falhar').length,2);
});
