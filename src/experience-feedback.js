// Explicit feedback tied to a reviewed recommendation and its original scope.
import {recommendExperiences} from './experience-recommendations.js';
import {readAssociationContext} from './knowledge-links.js';
import {readLessons,saveLesson,LESSON_KEY,validateLessons} from './lessons.js';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function prepareFeedback(context,lessons,query){
 const state=validateLessons(lessons),r=recommendExperiences(context,state,query);
 const project=r.scope==='project'?context.projects.active:null;
 if(r.scope==='project'&&!r.project)throw Error('Selecione um projeto ativo.');
 return {version:1,scope:r.scope,project,query,choices:r.groups.map(g=>({attempt:g.attempt,status:g.status,records:g.records.map(x=>x.id)})),base:state};
}
export function applyFeedback(plan,context,current,selection,result,approved=false){
 if(approved!==true)throw Error('Revisão explícita necessária.');
 const p=prepareFeedback(context,current,plan.query);
 if(!same(plan,p))throw Error('Recomendações ou memória alteradas; prepare novamente.');
 if(!Number.isInteger(selection)||!p.choices[selection])throw Error('Selecione uma tentativa da consulta.');
 const {id,outcome,evidence,revision,at}=result;
 const row={id,project:p.project,problem:p.query,attempt:p.choices[selection].attempt,outcome,evidence,revision,at};
 return saveLesson(current,row,true);
}
export function readFeedbackPlan(storage,scope,query){
 return prepareFeedback(readAssociationContext(storage,scope),readLessons(storage),query);
}
export function saveFeedback(storage,plan,selection,result,approved=false){
 const before=storage.getItem(LESSON_KEY);
 const next=applyFeedback(plan,readAssociationContext(storage,plan.scope),readLessons(storage),selection,result,approved);
 if(storage.getItem(LESSON_KEY)!==before)throw Error('Memória alterada durante a revisão.');
 const after=JSON.stringify(next);storage.setItem(LESSON_KEY,after);
 return {before,after,scope:plan.scope,project:plan.project};
}
export function undoFeedback(storage,receipt,approved=false){
 if(approved!==true)throw Error('Revisão explícita necessária.');
 if(!receipt||storage.getItem(LESSON_KEY)!==receipt.after)throw Error('Memória alterada; não sobrescrever.');
 const c=readAssociationContext(storage,receipt.scope);
 if(receipt.scope==='project'&&c.projects.active!==receipt.project)throw Error('Projeto alterado; não restaurar neste escopo.');
 if(receipt.before===null)storage.removeItem(LESSON_KEY);
 else{validateLessons(JSON.parse(receipt.before));storage.setItem(LESSON_KEY,receipt.before);}
}
