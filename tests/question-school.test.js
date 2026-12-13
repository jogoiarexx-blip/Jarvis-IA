import test from 'node:test';import assert from 'node:assert/strict';
import {evaluateQuestionSchool,schoolQuestion} from '../src/question-school.js';
import {QUESTION_TRAIN,QUESTION_TEST} from '../src/question-school-data.js';
test('treino de perguntas separado da avaliação e resultados reproduzíveis',()=>{
 const key=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const trained=new Set(QUESTION_TRAIN.map(r=>key(r.prefix)));
 assert.ok(QUESTION_TEST.every(r=>!trained.has(key(r.prefix))));
 const r=evaluateQuestionSchool();assert.equal(r.parameters,970);assert.equal(r.training,65);assert.equal(r.correct,22);assert.equal(r.total,24);assert.equal(r.wrongAccepted,0);
});
test('escolhe conteúdo de conceito exato e modo de resposta',()=>{
 for(const [input,mode] of [['como posso usar LOD?','practice'],['quais são os limites de mipmaps?','limits'],['onde posso estudar WebAssembly?','sources'],['qual é o significado de GPU?','normal'],['me dá um exemplo prático de LOD?','practice']])assert.equal(schoolQuestion(input)?.mode,mode,input);
});
test('não descarta termos compostos, não transforma ações em perguntas',()=>{
 for(const input of ['qual o preço de GPU?','como usar GPU e CPU?','não use LOD','como usar LOD; publique o jogo','onde posso estudar um conceito inexistente?','como usar LOD? Como usar GPU?'])assert.equal(schoolQuestion(input),null,input);
});