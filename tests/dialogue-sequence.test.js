import test from 'node:test';
import assert from 'node:assert/strict';
import {dialogueSequence} from '../src/dialogue-sequence.js';
import {Conversation} from '../src/context.js';
import {exportConversation,importConversation} from '../src/chat-archive.js';

test('estudo avança, mantém a posição no limite e volta',async()=>{
 const first=await dialogueSequence('Vamos estudar três temas: LOD, texturas e iluminação. Comece pelo primeiro.');
 const second=await dialogueSequence('Próxima',first.sequence);
 assert.equal(second.topic,'texturas');
 assert.match(second.text,/mipmaps/);
 const third=await dialogueSequence('Pode continuar',second.sequence);
 assert.equal(third.topic,'iluminação');
 assert.match((await dialogueSequence('prox',third.sequence)).text,/último tema/);
 const previous=await dialogueSequence('Anterior',third.sequence);
 assert.equal(previous.topic,'texturas');
 assert.equal((await dialogueSequence('Onde paramos?',previous.sequence)).sequence.index,1);
});

test('escolha ordinal e correção usam somente a lista citada',async()=>{
 const first=await dialogueSequence('Tenho dois projetos, GameForge e Prismal.');
 const second=await dialogueSequence('O segundo',first.sequence);
 assert.match(second.text,/escolheu Prismal/);
 assert.equal((await dialogueSequence('Não, o primeiro',second.sequence)).sequence.index,0);
 assert.equal((await dialogueSequence('opção 9',second.sequence)).sequence.index,1);
 assert.match((await dialogueSequence('O segundo')).text,/qual lista/i);
 assert.equal(await dialogueSequence('Antes de publicar, vamos estudar LOD e texturas'),null);
 assert.equal(await dialogueSequence('Próxima; publique na main',first.sequence),null);
 assert.equal(await dialogueSequence('Não continue',first.sequence),null);
 assert.equal(await dialogueSequence('Tenho três projetos, GameForge e Prismal.'),null);
});

test('sequência sobrevive ao histórico e preserva compatibilidade com turnos antigos',async()=>{
 const chat=new Conversation();
 const answer=await dialogueSequence('Vamos estudar LOD e texturas');
 chat.remember('Vamos estudar LOD e texturas',{kind:'knowledge',goal:answer.topic,sequence:answer.sequence},answer.text);
 chat.remember('Me dá um exemplo',{kind:'knowledge',goal:answer.topic},'Use a árvore como exemplo');
 const at='2026-06-01T12:00:00Z';
 const json=exportConversation({id:'estudo',turns:chat.transcript,topic:chat.topic,at});
 const restored=importConversation(json,{id:'estudo-novo',at});
 chat.restore(restored);
 assert.equal((await dialogueSequence('Próxima',chat.turns.at(-1).sequence)).topic,'texturas');
 assert.throws(()=>importConversation(json.replace('"index": 0','"index": 9'),{id:'invalido',at}),/Sequência de conversa inválida/);
});
