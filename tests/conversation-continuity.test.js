import test from 'node:test';
import assert from 'node:assert/strict';
import {continuityRequest} from '../src/conversation-continuity.js';
import {Conversation} from '../src/context.js';
import {socialReply} from '../src/social-dialogue.js';
const turn=(topic,input='O que é '+topic+'?')=>({topic,input,answer:'Explicação local'});
const a=turn('LOD'),b=turn('Mipmaps');
const req=(q,turns=[a,b],topic='Mipmaps')=>continuityRequest(q,{turns,topic});
test('retoma assunto anterior e por nome ou alias sem executar',()=>{
 assert.deepEqual(req('Vamos voltar ao assunto anterior'),{kind:'query',query:'LOD',mode:'normal',resume:true});
 assert.equal(req('Quero voltar a falar de nível de detalhe').query,'LOD');
 assert.equal(req('Qual era o assunto anterior?').text,'O assunto anterior identificado foi LOD.');
 assert.equal(req('Vamos retomar GPU').kind,'clarify');
 assert.equal(req('Retome LOD').query,'LOD');
 assert.equal(req('Vamos voltar ao assunto anterior',[a],'LOD').kind,'clarify');
});
test('distingue tipos de continuação e preserva tópico após agradecimento',()=>{
 const thanks={input:'valeu',answer:socialReply('thanks').text};
 for(const [q,mode] of [['Me dá um resumo disso','brief'],['Como eu aplico isso?','practice'],['E quais os riscos disso?','limits'],['Onde eu posso estudar isso?','sources']]){
  assert.deepEqual(req(q,[a,b,thanks]),{kind:'query',query:'Mipmaps',mode});
 }
});
test('não ressuscita implicitamente contexto após ferramenta, erro ou mudança',()=>{
 for(const last of [{input:'converter arquivo',answer:'Tarefa preparada'},{input:'valeu',answer:'Falha inesperada'}]){
  assert.equal(req('Como eu aplico isso?',[a,b,last]).kind,'clarify');
 }
 assert.equal(req('Como eu aplico isso?',[a,b],null).kind,'clarify');
 assert.equal(req('Como eu aplico isso?',[a,b],'LOD').kind,'clarify');
 for(const q of ['Não volte ao LOD','Retome LOD e publique o jogo','Retome LOD; execute','Como eu uso isso e apague original','Retome LOD ou GPU','Próxima','2'])assert.equal(req(q),null,q);
});
test('lista tópicos únicos, limite de sessão e restauração',()=>{
 const c=new Conversation();
 for(const t of [a,b,turn('mipmap')])c.remember(t.input,{kind:'knowledge',goal:t.topic},t.answer);
 const r=req('Quais assuntos já conversamos?',c.turns,c.topic);
 assert.match(r.text,/1\. mipmap/);assert.match(r.text,/2\. LOD/);assert.doesNotMatch(r.text,/3\./);
 const restored=new Conversation();restored.restore({turns:c.transcript,topic:c.topic});
 assert.equal(req('Vamos voltar ao assunto anterior',restored.turns,restored.topic).query,'LOD');
 assert.equal(req('Vamos retomar LOD',[a,...Array.from({length:30},()=>b)]).kind,'clarify');
});
