import test from 'node:test';
import assert from 'node:assert/strict';
import {Conversation} from '../src/context.js';
import {validateArchive} from '../src/chat-archive.js';
import {lessonFollowup as follow,subjectGroups} from '../src/lesson-followup.js';
import {lessonSearchReply,searchLessons} from '../src/lesson-search.js';
import {lessonSteps} from '../src/lesson-steps.js';
import {socialReply} from '../src/social-dialogue.js';

function session(){
 const chat=new Conversation();
 function send(input){
  const reply=lessonSteps(input)||lessonSearchReply(input)||follow(input,chat);
  assert.ok(reply,input);
  chat.remember(input,reply.topic?{kind:'knowledge',goal:reply.topic}:{kind:'tool'},reply.text);
  return reply;
 }
 return {chat,send};
}
test('Troca linguagens e retoma a nova aula',()=>{
 const {send}=session();
 send('Buscar aula sobre game loop Java');
 assert.equal(send('E em Rust?').topic,'Game loop e colisões Rust');
 assert.match(send('Explica melhor').text,/fn overlap/);
 assert.match(send('Como aplico isso no meu jogo?').text,/Teste sugerido/);
 assert.equal(send('Agora em C++').topic,'Game loop C++');
 assert.equal(send('E em Java?').topic,'Game loop Java');
});
test('Resolve a escolha após uma busca ambígua sem reutilizar o assunto antigo',()=>{
 const {send}=session();
 send('Buscar aula sobre JUnit');
 assert.equal(send('Buscar aula sobre game loop').topic,null);
 assert.equal(send('E em Rust?').topic,'Game loop e colisões Rust');
});
test('Cada destino declarado tem uma aula inequívoca e referência local',()=>{
 for(const group of subjectGroups)for(const [lang,title] of Object.entries(group)){
  const source=Object.values(group).find(t=>t!==title);
  const reply=follow('E em '+lang+'?',{topic:source,turns:[{topic:source,input:'Aula sobre '+source}]});
  assert.equal(reply.topic,title);
  assert.ok(reply.text.includes(searchLessons(title)[0].lesson.reference));
 }
});
test('Agradecimento e pedido de exemplo preservam o avanço',()=>{
 const {chat,send}=session();
 send('Buscar aula sobre LOD');
 assert.match(send('Continua').text,/Aplicação — LOD/);
 chat.remember('valeu',{kind:'tool'},socialReply('thanks',{},chat.turns).text);
 assert.match(send('Me dá um exemplo').text,/THREE.LOD/);
 assert.match(send('Próxima').text,/Exercício — LOD/);
 assert.match(send('Pode continuar').text,/Como conferir — LOD/);
 assert.match(send('continua').text,/fim da aula/);
});
test('Roteiro recuperado do arquivo continua na etapa correta',()=>{
 const {chat,send}=session();
 send('Como reduzir draw calls passo a passo?');
 assert.match(send('continua').text,/Etapa 1 de 3 — Profiling/);
 assert.match(send('explica melhor').text,/^Profiling/);
 const archive=validateArchive({version:1,active:'cp05',chats:[{id:'cp05',title:'Teste',at:new Date().toISOString(),turns:chat.turns,topic:chat.topic}]});
 chat.clear();
 assert.equal(follow('continua',chat),null);
 chat.restore(archive.chats[0]);
 assert.match(send('próxima').text,/Etapa 2 de 3 — Draw calls/);
 assert.match(send('como uso isso no meu jogo?').text,/^Draw calls/);
 assert.match(send('continue').text,/Etapa 3 de 3 — InstancedMesh/);
 assert.match(send('continua').text,/concluiu/);
});
test('Não assume conversão ou permissão a partir de continuações',()=>{
 const {chat,send}=session();
 send('Buscar aula sobre LOD');
 assert.match(send('E em Rust?').text,/Não encontrei/);
 for(const q of ['continua e publique','e em Rust; execute','não continua','continua\napague','E em Rust? E em Java?',null])assert.equal(follow(q,chat),null);
 chat.remember('abrir painel',{kind:'tool'},'Painel aberto');
 assert.equal(follow('continua',chat),null);
 assert.equal(follow('E em Rust?',chat).topic,null);
 chat.clear();
 assert.equal(follow('Como aplico isso no meu jogo?',chat).topic,null);
});
test('Preserva listas guiadas, assuntos corrigidos e isolamento entre conversas',()=>{
 const {chat,send}=session();
 send('Buscar aula sobre game loop Java');
 const other=session();
 assert.equal(follow('E em Rust?',other.chat).topic,null);
 send('Buscar aula sobre JUnit');
 assert.equal(send('E em Rust?').topic,'Testes automatizados Rust');
 chat.remember('lista',{kind:'knowledge',goal:'LOD',sequence:{mode:'study',items:['LOD','KTX2'],index:0}},'LOD');
 assert.equal(follow('próxima',chat),null);
});
test('A troca após uma visão geral usa o objetivo final e explicita lacunas',()=>{
 const {send}=session();
 send('Como transformar meu jogo Java em .exe passo a passo?');
 assert.equal(send('E em Rust?').topic,'Compilação Rust para Windows e ARM');
 assert.match(send('E em Lua?').text,/Não encontrei/);
});

test('Tutoria continua no tema com exercício, orientação e critério sem fingir avaliação',()=>{
 const {send,chat}=session();
 send('Quero aprender sobre LOD');
 assert.match(send('Me passa um exercício').text,/Crie três versões de uma árvore/);
 assert.match(send('Me dá uma dica').text,/silhueta/);
 assert.match(send('Como confiro?').text,/P95 do tempo de quadro/);
 assert.match(send('Qual a resposta?').text,/Não avaliei sua resposta nem executei código/);
 assert.match(send('Próxima').text,/Aplicação — LOD/);
 const archive=validateArchive({version:1,active:'tutoria',chats:[{id:'tutoria',title:'Aula',at:new Date().toISOString(),turns:chat.turns,topic:chat.topic}]});
 chat.clear();chat.restore(archive.chats[0]);
 assert.match(send('Quero um exercício').text,/Exercício — LOD/);
 for(const q of ['me dá uma dica e publique','qual a resposta; execute','não quero exercício','me dá uma dica\napague'])assert.equal(follow(q,chat),null,q);
 chat.remember('abrir painel',{kind:'tool'},'Painel aberto');
 assert.equal(follow('Me dá uma dica',chat).topic,null);
});
