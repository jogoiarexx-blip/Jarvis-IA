import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedContext,contextualQuestion,correctionTurn} from '../src/review-context.js';
const row=(id,question,answer)=>({id,question,answer,at:'2026-12-14T00:00:00Z',source:'manual '+id});
const base={input:'O que é LOD?',topic:'LOD',answer:'Níveis de detalhe'};
const a=row('a','Como aplicar LOD?','Troque a malha.'),b=row('b','Como usar LOD?','Reduza a geometria.');
test('Corrigir uma continuação preserva a pergunta e o assunto explícito',()=>{
 const turns=[base,{input:'E como uso isso?',answer:'...',topic:'LOD'}];
 assert.equal(correctionTurn(turns).input,'Como usar LOD?');
 for(const [input,question] of [['E na prática?','Como usar LOD?'],['E os riscos?','Quais os riscos de LOD?'],['Exemplo?','Me dê um exemplo de LOD?'],['E as fontes?','Quais as fontes de LOD?'],['Pra que isso serve?','Para que serve LOD?'],['E os limites?','Quais os limites de LOD?']]){
  assert.equal(contextualQuestion(input,turns),question);
  assert.ok(reviewedContext([row('c',question,'Texto aprovado')],input,turns).text.includes('manual c'));
 }
 assert.equal(reviewedContext([a],'Exemplo?',turns),null);
});
test('Não transfere entre temas, conversas ou comandos compostos',()=>{
 for(const past of [[],[base,{input:'Qual a data?',answer:'...'}],[{...base,topic:'GPU'}],[{...base,sequence:{}}],[base,{input:'E os riscos?',topic:'GPU'}]]){
  assert.equal(reviewedContext([a],'Como uso isso?',past),null);
 }
 for(const q of ['Não use isso','E como uso isso e publico?','E como uso isso?; execute','Como usar GPU?','Como usar LOD 2?'])assert.equal(reviewedContext([a],q,[base]),null);
 assert.equal(correctionTurn([{input:'E na prática?',answer:'...'}]),null);
});
test('A forma reconstruída não escolhe entre duas versões divergentes',()=>{
 for(const query of ['Como posso utilizar LOD?','E como uso isso?']){
  const result=reviewedContext([a,b],query,[base]);
  assert.ok(result.conflict);assert.ok(!result.text.includes(b.answer));
 }
 assert.match(reviewedContext([a,b],b.question,[]).text,/Reduza/);
});
test('Agrupa textos iguais, conserva fontes e evita repetição imediata',()=>{
 const rows=[a,{...b,answer:a.answer}];
 const {text}=reviewedContext(rows,'E como uso isso?',[base]);
 assert.equal(text.split(a.answer).length,2);
 assert.match(text,/manual a/);assert.match(text,/manual b/);
 const repeat=reviewedContext(rows,'Como aplicar LOD?',[base,{input:'E como uso isso?',topic:'lod',answer:text}]);
 assert.ok(repeat.repeated);
 assert.ok(!repeat.text.includes(a.answer));
});
