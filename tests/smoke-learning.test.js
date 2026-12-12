import test from 'node:test';import assert from 'node:assert/strict';
import {draftSmokeLesson,persistSmokeLesson} from '../src/smoke-learning.js';
import {readLessons,recallLessons,LESSON_KEY} from '../src/lessons.js';
import {compareSmokeCases} from '../src/zip-smoke.js';
const base='a'.repeat(64),candidate='b'.repeat(64),context={scope:'projeto',project:'game-a',problem:'configuração não abre',revision:'r1'};
const plan={archiveSha256:base,patches:[{bundle:{edits:[{rule:'json-trailing-comma'}]}}]};
const cases=[{kind:'json',path:'src/config.json',key:['speed'],expected:4}];
const report=(before,after)=>({archiveSha256:base,candidateArchiveSha256:candidate,behaviorTests:{...compareSmokeCases(cases,[before],[after]),archiveSha256:base,candidateArchiveSha256:candidate}});
const storage=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
test('aprendizado registra melhora limitada e permite recuperação no mesmo projeto',async()=>{
 const draft=await draftSmokeLesson(context,plan,report('{"speed":4,}','{"speed":4}'));
 assert.equal(draft.outcome,'funcionou');assert.match(draft.attempt,/json-trailing-comma/);assert.match(draft.evidence,/não prova funcionamento do jogo/);
 assert.ok(!JSON.stringify(draft).includes('src/config.json'));
 const store=storage();assert.throws(()=>persistSmokeLesson(store,draft));assert.equal(store.getItem(LESSON_KEY),null);
 persistSmokeLesson(store,draft,{approved:true,id:'a',at:'2026-12-12T00:00:00Z'});
 assert.equal(recallLessons(readLessons(store),'game-a',context.problem).length,1);assert.equal(recallLessons(readLessons(store),'game-b',context.problem).length,0);
 assert.throws(()=>persistSmokeLesson(store,draft,{approved:true,id:'b',at:'2026-12-12T00:00:00Z'}),/duplicada/);
});
test('distingue divergências, erros e ausência de melhora',async()=>{
 assert.equal((await draftSmokeLesson(context,plan,report('{"speed":4}','{"speed":5}'))).outcome,'falhou');
 assert.equal((await draftSmokeLesson(context,plan,report('{"speed":4}','{'))).outcome,'inconclusivo');
 assert.equal((await draftSmokeLesson(context,plan,report('{"speed":4}','{"speed":4}'))).outcome,'inconclusivo');
 const general=await draftSmokeLesson({...context,scope:'geral',project:null,revision:''},plan,report('{','{"speed":4}'));
 assert.equal(general.project,null);assert.equal(general.revision,'ZIP '+base);
});
test('rejeita relatório sem testes, hash divergente, escopo e contagens inválidas',async()=>{
 await assert.rejects(()=>draftSmokeLesson(context,plan,{behaviorTests:{status:'não solicitados'}}));
 const r=report('{','{"speed":4}');
 await assert.rejects(()=>draftSmokeLesson(context,plan,{...r,candidateArchiveSha256:'c'.repeat(64)}),/hashes/);
 await assert.rejects(()=>draftSmokeLesson({...context,scope:'geral'},plan,r),/Escopo/);
 await assert.rejects(()=>draftSmokeLesson(context,plan,{...r,behaviorTests:{...r.behaviorTests,passed:0}}),/Contagem/);
});