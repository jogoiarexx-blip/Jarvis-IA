import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {questionFrame,matchReviewedReply,equivalentReplies,formatReviewedMatch,correctionRequest,saveReply} from '../src/chat-replies.js';
const report=JSON.parse(readFileSync(new URL('../reports/conversation-learning-checks.json',import.meta.url),'utf8'));
const row=(question,id='a')=>({id,question,answer:'Resposta ensinada',source:'Fonte declarada',at:'2026-12-13T00:00:00Z'});
test('reproduz 16 casos de transferência e rejeição',()=>{for(const c of report.rows){assert.equal(!!matchReviewedReply([row(c.question)],c.query),c.expected,c.query);}});
test('separa famílias e não aceita ambiguidades de contexto',()=>{
 assert.equal(questionFrame('Como aplicar LOD?').mode,'application');
 assert.equal(questionFrame('Me dá um exemplo de LOD?').mode,'example');
 for(const q of ['Como aplicar isso?','Como usar LOD no meu jogo?','Como usar LOD agora?','Como usar LOD e GPU?'])assert.equal(questionFrame(q),null,q);
});
test('preserva fonte, revisão explícita e suspende equivalência em conflito',()=>{
 const a=row('Como usar LOD?'),b={...row('Como aplicar LOD?','b'),answer:'Outra resposta'};
 assert.throws(()=>saveReply([a],b));
 const rows=saveReply([a],b,true);assert.equal(equivalentReplies(rows,'Como posso usar LOD?').length,2);
 assert.equal(matchReviewedReply(rows,'Como posso usar LOD?'),null);
 assert.equal(matchReviewedReply(rows,b.question).record.id,'b');
 assert.match(formatReviewedMatch(matchReviewedReply([a],'Como posso aplicar LOD?')),/Fonte declarada: Fonte declarada/);
});
test('comando de revisão exige pedido explícito e não salva resposta',()=>{
 assert.equal(correctionRequest('Jarvis, corrigir a última resposta'),true);
 assert.equal(correctionRequest('vou te ensinar a resposta'),true);
 for(const q of ['não corrigir a última resposta','corrigir a última resposta e publicar','corrigir a última resposta: texto'])assert.equal(correctionRequest(q),false,q);
});
