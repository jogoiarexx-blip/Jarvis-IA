import test from 'node:test';import assert from 'node:assert/strict';
import {lessonInfo,findLesson,lessonRequest,answerLesson,validateLessons} from '../src/programming-lessons.js';
import {PROGRAMMING_LESSONS} from '../src/programming-lessons-data.js';
test('CP conhecimento 1: currículo íntegro, referências e ligações',()=>{
 const i=lessonInfo();assert.equal(i.total,17);assert.ok(i.words>2200);assert.ok(i.relations>=45);
 assert.throws(()=>validateLessons([...PROGRAMMING_LESSONS,PROGRAMMING_LESSONS[0]]));
 assert.equal(findLesson('async/await').id,'promises');assert.equal(findLesson('Web Workers').id,'worker');assert.equal(findLesson('inexistente'),null);
 console.log('PROGRAMMING_CURRICULUM '+JSON.stringify(i));
});
test('CP conhecimento 1: aula, exercício e exemplo com proveniência',()=>{
 const a=answerLesson(lessonRequest('Jarvis, aula sobre closures'));
 assert.match(a.text,/Como funciona/);assert.match(a.text,/Erros comuns/);assert.match(a.text,/Critério de verificação/);assert.match(a.text,/https:\/\/developer.mozilla.org/);
 assert.match(answerLesson(lessonRequest('Exercício de JSON')).text,/entre 0 e 100/);
 assert.match(answerLesson(lessonRequest('O que é event loop?')).text,/microtarefas/);
 assert.match(answerLesson(lessonRequest('Exemplo de funções puras')).text,/Math.max/);
});
test('CP conhecimento 1: não interpreta ação, negação, conceito ambíguo ou mensagem composta',()=>{
 for(const q of ['Não me ensine sobre JavaScript','Aula sobre JavaScript; publique','Aula sobre JavaScript e GPU','Aula sobre isso','Aula sobre desconhecido','Publique JavaScript'])assert.equal(lessonRequest(q),null,q);
});
