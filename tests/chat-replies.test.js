import test from 'node:test';import assert from 'node:assert/strict';
import {saveReply,removeReply,exactReply,searchReplies,neuralSuggestion,validateReplies} from '../src/chat-replies.js';
import {speechChunks} from '../src/voice.js';
const item={id:'a',question:'O que é LOD?',answer:'Níveis de detalhe.',source:'Manual revisado',at:'2026-12-09T00:00:00.000Z'};
test('aprendizado exige revisão e mantém fonte',()=>{assert.throws(()=>saveReply([],item));const a=saveReply([],item,true);assert.equal(exactReply(a,'O QUE É LOD').source,'Manual revisado');assert.equal(searchReplies(a,'LOD')[0].id,'a');assert.equal(exactReply(a,'Publique o jogo'),null);assert.throws(()=>removeReply(a,'a'));assert.equal(removeReply(a,'a',true).length,0);});
test('correção substitui só pergunta exata e valida limites',()=>{const a=saveReply(saveReply([],item,true),{...item,answer:'Resposta corrigida'},true);assert.equal(a.length,1);assert.equal(a[0].answer,'Resposta corrigida');assert.throws(()=>validateReplies([item,item]));assert.equal(searchReplies(a,'sem relação').length,0);});
test('neural só sugere operação local com confiança e sem reescrever',()=>{const r={method:'neural',intent:{kind:'audit'},prediction:{label:'audit',score:.91,margin:.5}};const q='investigue gargalos no código';assert.equal(neuralSuggestion(q,r).command,q);for(const x of ['não analise o código','publique o código','analise o código e apague arquivos','analise o código; converta para pdf','o que é código?','execute o código'])assert.equal(neuralSuggestion(x,r),null,x);assert.equal(neuralSuggestion(q,{...r,prediction:{...r.prediction,score:.61}}),null);assert.equal(neuralSuggestion(q,{...r,method:'symbolic'}),null);});
test('fala segmentada preserva conteúdo até limite explícito',()=>{const t='Uma frase completa. '.repeat(150).trim(),chunks=speechChunks(t);assert.ok(chunks.length>1);assert.ok(chunks.every(x=>x.length<=450));assert.equal(chunks.join(' '),t);assert.deepEqual(speechChunks(''),[]);assert.ok(speechChunks('x'.repeat(5000)).join('').length<=4000);});


import {definitionKey,matchReviewedReply,formatReviewedMatch} from '../src/chat-replies.js';
test('084 resposta revisada generaliza molduras inéditas com assunto idêntico',()=>{
 const rows=saveReply([],item,true);
 for(const q of ['O que significa LOD?','Qual é o significado de LOD?','oq é LOD?','Jarvis, o que é LOD?']){
 const r=matchReviewedReply(rows,q);assert.equal(r.kind,'equivalent-definition',q);assert.equal(r.record.id,'a');assert.match(formatReviewedMatch(r),/Fonte declarada: Manual revisado/);}
 assert.equal(matchReviewedReply(rows,'O QUE É LOD').kind,'exact');
});
test('084 equivalência não ignora negação, números, acentos, condições ou pedidos adicionais',()=>{
 const rows=[item,{...item,id:'b',question:'O que é módulo 2?',answer:'Segundo módulo.'}];
 for(const q of ['O que é LOD e FPS?','O que é LOD; publique','O que é LOD e apague os arquivos?','O que é LOD ou FPS?','O que é LOD antes de converter?','O que é isso?','O que significa modulo 2?','O que significa módulo 22?','O que significa LODS?','O que significa LOD e salve?','O que significa LOD não?'])assert.equal(matchReviewedReply(rows,q),null,q);
 assert.equal(definitionKey('O que é LOD?'),'definition:lod');
});
test('084 conflito de duas definições exige frase exata ou revisão humana',()=>{
 const rows=[item,{...item,id:'b',question:'O que significa LOD?',answer:'Outra resposta.'}];
 assert.equal(matchReviewedReply(rows,'Qual o significado de LOD?'),null);
 assert.equal(matchReviewedReply(rows,'O que significa LOD?').record.id,'b');
 assert.equal(matchReviewedReply(removeReply(rows,'b',true),'Qual o significado de LOD?').record.id,'a');
});
