import test from 'node:test';import assert from 'node:assert/strict';
import {emptyArchive,validateArchive,saveConversation,removeConversation,formatConversation} from '../src/chat-archive.js';
const chat=(id,input='Oi')=>({id,turns:[{input,answer:'Olá'}],topic:null,at:'2026-12-09T00:00:00.000Z'});
test('conversas isoladas e reabertura preservam contexto',()=>{let s=saveConversation(emptyArchive(),chat('a'));s=saveConversation(s,{...chat('b','projeto'),topic:'jogo'});assert.equal(s.active,'b');assert.equal(s.chats[1].turns[0].input,'Oi');assert.equal(s.chats[0].topic,'jogo');assert.equal(removeConversation(s,'b').active,null);});
test('atualização não duplica e limites não apagam conversas',()=>{let s=emptyArchive();for(let i=0;i<12;i++)s=saveConversation(s,chat('c'+i));assert.throws(()=>saveConversation(s,chat('overflow')));assert.equal(saveConversation(s,chat('c1','novo')).chats.length,12);assert.throws(()=>validateArchive({...s,active:'missing'}));});
test('exportação textual não interpreta HTML',()=>assert.match(formatConversation([{input:'<script>',answer:'ok'}]),/<script>/));
