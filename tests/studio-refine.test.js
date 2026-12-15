import test from 'node:test';
import assert from 'node:assert/strict';
import {refine,proposalTopic} from '../src/studio/refine.js';
import {studioIntent,describeStudio} from '../src/studio/chat.js';
import {deserialize} from '../src/studio/model.js';
import {runtimeConfig} from '../src/studio/build.js';
import {Conversation} from '../src/context.js';

function start(input='Crie um GDD de plataforma chamado Horizonte com quatro fases'){
 const chat=new Conversation();
 const first=describeStudio(studioIntent(input));
 chat.remember(input,{kind:'knowledge',goal:proposalTopic(first.mode)},first.text);
 function ask(input){
  const r=refine(input,chat.turns);
  assert.ok(r,input);
  chat.remember(input,{kind:'knowledge',goal:proposalTopic(r.mode)},r.text);
  return {s:deserialize(r.idea),text:r.text};
 }
 return {ask,chat};
}
test('CP06 · alterações acumuladas, restauração e desfazer até a raiz',()=>{
 const {ask,chat}=start();
 assert.equal(ask('Adicione duas fases').s.stages,6);
 const {s}=ask('Fase 6: tema glacial e meta 8');
 assert.equal(runtimeConfig(s).levels[5].target,8);
 assert.equal(runtimeConfig(s).levels[4].theme,'aurora');
 chat.restore(JSON.parse(JSON.stringify({turns:chat.turns,topic:chat.topic})));
 assert.match(ask('Mostre o GDD').text,/Glacial/);
 assert.deepEqual(ask('Desfaça o último ajuste').s.chapters,{});
 assert.equal(ask('Desfazer ajuste').s.stages,4);
 assert.match(ask('Desfazer ajuste').text,/Não há/);
});
test('CP06 · rejeição atômica e correção após um pedido inválido',()=>{
 const {ask}=start();
 for(const bad of ['Fase 5: meta 10','tema glacial e 15 vidas','3 fases e 5 fases','30 segundos','fase 2: pressão 11']){
  const {s,text}=ask(bad);assert.match(text,/preservada/);assert.equal(s.theme,'aurora');assert.equal(s.stages,4);
 }
 assert.equal(ask('Adicione uma fase').s.stages,5);
});
test('CP06 · escopo da proposta e limites de autorização',()=>{
 const {chat}=start();
 for(const q of ['não adicione duas fases','tema neon e publique','mais 2 vidas e execute','apague','adicione 2 fases?','próxima','em Rust?','crie um site','5 vidas; salvar']){
  assert.equal(refine(q,chat.turns),null,q);
 }
 assert.equal(refine('mais duas fases',[]),null);
 chat.remember('outra dúvida',{kind:'tool'},'outro tema');
 assert.equal(refine('mais duas fases',chat.turns),null);
});
test('CP06 · troca de proposta, limites do histórico e ajustes de corrida',()=>{
 const {ask,chat}=start('Crie um jogo de corrida com 3 fases');
 assert.equal(ask('Carro azul e chuva').s.skin,'#4e9aff');
 assert.equal(ask('Fase 2: meta 1500 e pressão 4').s.chapters[2].target,1500);
 assert.equal(ask('Modo econômico').s.quality,'low');
 const b=start('Crie um site de portfólio');
 chat.turns.push(...b.chat.turns);
 assert.equal(ask('Slogan: Café na praia').s.theme,b.ask('Mostre a proposta').s.theme);
 assert.equal(ask('Botão: Veja a coleção').s.cta,'Veja a coleção');
 assert.match(ask('Mais duas fases').text,/preservada/);
 assert.equal(refine('tema neon',Array(30).fill(chat.turns.at(-1))),null);
});
test('CP06 · cardápio por etapas e briefing atualizado',()=>{
 const {ask}=start('Crie um cardápio de pizzaria');
 assert.equal(ask('Contato: teste@example.org').s.contact,'teste@example.org');
 const card=ask('Adicione item: Pudim | Doces | Pudim da casa | 9,90').s;
 assert.match(card.items,/Pudim/);
 assert.match(ask('Mostre o briefing').text,/Pudim da casa/);
 assert.doesNotMatch(ask('Desfazer ajuste').s.items,/Pudim/);
});
test('CP06 · conteúdo do cartão não redefine título ou tema e entradas incompletas não restauram contexto',()=>{
 const {ask}=start('Crie um cardápio de pizzaria');
 const prev=ask('Mostre a proposta').s;
 const {s}=ask('Adicione item: Praia | Doces | Brigadeiro chamado Sol | 9,90');
 assert.equal(s.theme,prev.theme);
 assert.equal(s.title,prev.title);
 assert.equal(refine('Mais duas fases',[{topic:proposalTopic('proposal'),input:''}]),null);
});
