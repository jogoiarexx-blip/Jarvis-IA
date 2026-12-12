import test from 'node:test';import assert from 'node:assert/strict';
import {prepareFeedback,applyFeedback,readFeedbackPlan,saveFeedback,undoFeedback} from '../src/experience-feedback.js';
import {recommendExperiences} from '../src/experience-recommendations.js';
import {emptyLessons,saveLesson,LESSON_KEY} from '../src/lessons.js';
import {emptyProjects,addProject,selectProject} from '../src/project-memory.js';
import {emptyLongMemory} from '../src/long-memory.js';
import {emptyLinks} from '../src/knowledge-links.js';
const at='2026-12-10T00:00:00Z';
const row={id:'a',project:null,problem:'Nebulon 42',attempt:'Teste controlado',evidence:'Sucesso declarado',revision:'r1',outcome:'funcionou',at};
const result={id:'b',outcome:'falhou',evidence:'Regressão no reteste',revision:'r2',at};
const context=()=>({scope:'global',notes:emptyLongMemory(),projects:emptyProjects(),links:emptyLinks()});
const initial=()=>saveLesson(emptyLessons(),row,true);
test('084 feedback aprovado altera recomendação futura e conserva evidências',()=>{
 const c=context(),s=initial(),p=prepareFeedback(c,s,row.problem);
 assert.equal(p.choices[0].status,'candidata');assert.throws(()=>applyFeedback(p,c,s,0,result));
 const next=applyFeedback(p,c,s,0,result,true);
 assert.equal(next.entries.length,2);assert.equal(next.entries[1].attempt,row.attempt);
 assert.equal(recommendExperiences(c,next,row.problem).groups[0].status,'investigar');
 assert.equal(s.entries.length,1);
});
test('084 rejeita plano obsoleto, seleção inválida e troca de escopo',()=>{
 const c=context(),s=initial(),p=prepareFeedback(c,s,row.problem);
 assert.throws(()=>applyFeedback(p,c,s,9,result,true));
 const next=applyFeedback(p,c,s,0,result,true);assert.throws(()=>applyFeedback(p,c,next,0,result,true),/alteradas/);
 c.scope='project';c.projects=selectProject(addProject(emptyProjects(),{id:'x',name:'X'},true),'x');
 assert.throws(()=>applyFeedback(p,c,s,0,result,true));
});
test('084 persistência usa schema existente, restauração exige aprovação e não sobrescreve alterações',()=>{
 const m=new Map([[LESSON_KEY,JSON.stringify(initial())]]),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const p=readFeedbackPlan(storage,'global',row.problem),receipt=saveFeedback(storage,p,0,result,true);
 assert.equal(JSON.parse(m.get(LESSON_KEY)).entries.length,2);assert.throws(()=>undoFeedback(storage,receipt));
 m.set(LESSON_KEY,'changed');assert.throws(()=>undoFeedback(storage,receipt,true),/alterada/);
 m.set(LESSON_KEY,receipt.after);undoFeedback(storage,receipt,true);assert.equal(m.get(LESSON_KEY),receipt.before);
});