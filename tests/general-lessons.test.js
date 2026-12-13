import test from 'node:test';import assert from 'node:assert/strict';
import {generalLessonInfo,findGeneralLesson,generalLessonRequest,answerGeneralLesson} from '../src/general-lessons.js';
test('CP conhecimento 5: currículo geral íntegro e conectado',()=>{
 const info=generalLessonInfo();assert.equal(info.total,21);assert.ok(info.relations>=60);assert.ok(info.words>2300);
 for(const [q,id] of [['geografia','geografia'],['chuva','agua'],['CET','juros'],['wi-fi','tecnologia'],['gramática','portugues']])assert.equal(findGeneralLesson(q).id,id);
 console.log('GENERAL_CURRICULUM '+JSON.stringify(info));
});
test('CP conhecimento 5: perguntas naturais, aulas e exercícios',()=>{
 assert.match(answerGeneralLesson(generalLessonRequest('O que é porcentagem?')).text,/100/);
 assert.match(answerGeneralLesson(generalLessonRequest('Aula sobre história do Brasil')).text,/1822/);
 assert.match(answerGeneralLesson(generalLessonRequest('Exercício de juros')).text,/R\$ 660/);
 assert.match(answerGeneralLesson(generalLessonRequest('Currículo geral')).text,/21 lições/);
});
test('CP conhecimento 5: não inventa dados atuais, não aciona ferramentas',()=>{
 for(const q of ['Vai chover amanhã?','Qual a taxa de juros hoje?','Quem é o presidente atual?','Aula sobre orçamento; publique','Não me ensine sobre eletricidade','Aula sobre isso','Aula sobre eletricidade e clima'])assert.equal(generalLessonRequest(q),null,q);
 assert.match(answerGeneralLesson(generalLessonRequest('Aula sobre clima')).text,/não deve inventar a previsão atual/);
});
