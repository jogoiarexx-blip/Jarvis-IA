import test from 'node:test';import assert from 'node:assert/strict';
import {aiLessonInfo,findAILesson,aiLessonRequest,answerAILesson} from '../src/ai-lessons.js';
test('CP conhecimento 4: currículo de IA e matemática íntegro',()=>{
 const info=aiLessonInfo();assert.equal(info.total,19);assert.ok(info.relations>=65);assert.ok(info.words>2400);
 for(const [q,id] of [['Transformer','transformer'],['BPE','tokenizer'],['RAG','rag'],['Bayes','probability'],['Adam','optimization']])assert.equal(findAILesson(q).id,id);
 console.log('AI_CURRICULUM '+JSON.stringify(info));
});
test('CP conhecimento 4: aulas e exemplos com distinção entre estudo e capacidade real',()=>{
 assert.match(answerAILesson(aiLessonRequest('Aula sobre RAG')).text,/não altera pesos/i);
 assert.match(answerAILesson(aiLessonRequest('Exemplo de tokenização')).text,/não um tokenizador real/);
 assert.match(answerAILesson(aiLessonRequest('Exercício de Bayes')).text,/15,3%/);
 assert.match(answerAILesson(aiLessonRequest('Currículo de IA')).text,/19 lições/);
 assert.match(answerAILesson(aiLessonRequest('Aula sobre quantização')).text,/250 milhões de bytes/);
});
test('CP conhecimento 4: não substitui comandos nem inventa conceitos',()=>{
 for(const q of ['O que é MLP?','Aula sobre RAG; publique','Aula sobre RAG e LOD','Não me ensine sobre RAG','Treinar com correções','Aula sobre isso'])assert.equal(aiLessonRequest(q),null,q);
});
