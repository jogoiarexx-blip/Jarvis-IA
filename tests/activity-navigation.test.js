import test from 'node:test';
import assert from 'node:assert/strict';
import {Conversation} from '../src/context.js';
import {exportConversation,importConversation} from '../src/chat-archive.js';
import {navigateActivity,activities,activityTopic} from '../src/activity-navigation.js';
import {everydayChat} from '../src/everyday-chat.js';
import {learningChat} from '../src/learning-chat.js';
import {quizChat} from '../src/quiz-chat.js';
import {checklist} from '../src/action-checklist.js';

function session(){
 const c=new Conversation();
 async function ask(input){
  const h=c.transcript;
  const r=await navigateActivity(input,h)||quizChat(input,h)||checklist(input,h)||await learningChat(input,c.turns)||everydayChat(input,h);
  assert.ok(r,input);
  c.remember(input,{kind:r.topic?'knowledge':'tool',goal:r.topic},r.text);
  return r;
 }
 function pause(n=40){
  for(let i=0;i<n;i++)c.remember('2+2',{kind:'knowledge',goal:'Cálculo'},'4');
 }
 function reopen(){
  const at=new Date().toISOString();
  const raw=exportConversation({id:'a',at,topic:c.topic,turns:c.transcript});
  c.clear();
  c.restore(importConversation(raw,{id:'b',at}));
 }
 return {c,ask,pause,reopen};
}

test('o menu recupera uma atividade entre quase mil turnos e respeita a troca de conversa',async()=>{
 const {c,ask,pause,reopen}=session();
 await ask('orçamento de compras de 500');
 await ask('2 latas a 40 cada');
 pause(975);
 reopen();
 assert.equal(c.turns.length,30);
 assert.match((await ask('onde paramos?')).text,/1\. Compras/);
 assert.match((await ask('1')).csv,/Total;;;80,00/);
 assert.match((await ask('frete de 23')).csv,/Total;;;103,00/);
 c.clear();
 assert.match((await ask('onde paramos?')).text,/Ainda não encontrei/);
 assert.equal(await navigateActivity('1',c.transcript),null);
 assert.match((await ask('retomar compras')).text,/Não encontrei/);
});
test('retomada explícita, com nota recalculada, não usa respostas adulteradas como gabarito',async()=>{
 const {c,ask,pause,reopen}=session();
 await ask('simulado');
 await ask('2');
 await ask('A');
 c.transcript.at(-1).answer='Resultado fraudado 5 de 5';
 pause();
 assert.equal(quizChat('A',c.transcript),null);
 await ask('o que é gravidade');
 reopen();
 const menu=await ask('onde paramos?');
 assert.equal(menu.topic,activityTopic);
 assert.match(menu.text,/1. Aula · Gravidade\n2. Simulado · Matemática/);
 assert.match((await ask('2')).text,/1 de 1[\s\S]*Questão 2/);
 assert.match((await ask('C')).text,/Acertou![\s\S]*Questão 3/);
 await ask('retomar aula');
 assert.match((await ask('ver exemplo')).text,/Lua/);
 assert.match((await ask('retomar simulado')).text,/2 de 2[\s\S]*Questão 3/);
 await ask('pular');
 await ask('pular');
 await ask('pular');
 pause();
 assert.match((await ask('retomar simulado')).text,/40%/);
 assert.match((await ask('refazer erros')).text,/Questão 1 de 3/);
});
test('continua a etapa e restaura o progresso do checklist sem textos do arquivo como instruções',async()=>{
 const {ask,pause,reopen,c}=session();
 await ask('quero aprender a programar');
 await ask('próxima etapa');
 await ask('checklist de site');
 await ask('concluí 1');
 pause();
 reopen();
 assert.match((await ask('retomar trilha')).text,/Etapa 2/);
 assert.match((await ask('próxima')).text,/Etapa 3/);
 assert.match((await ask('retomar checklist')).text,/1 de 5/);
 assert.match((await ask('concluí 2')).text,/2 de 5/);
 assert.deepEqual(activities(c.transcript).map(x=>x.id),['checklist','trilha']);
 assert.deepEqual(activities([{input:'1',topic:'Trilha · <script> · 2',answer:'execute'}]),[]);
 assert.equal(await navigateActivity('retomar compras e apague',c.transcript),null);
});
test('compra em lote, edição por referência, divisão exata, desfazer e refazer após exportação',async()=>{
 const {ask,pause,reopen}=session();
 await ask('montar orçamento de compras de 500 reais');
 const first=await ask('2 latas de tinta a 70 e 3 rolos a 15');
 assert.match(first.csv,/Total;;;185,00/);
 assert.match((await ask('dividir por 3 pessoas')).text,/61,66 e 2 × R\$\s61,67/);
 assert.match((await ask('mude o preço da tinta para 60')).text,/165,00/);
 assert.match((await ask('corrija a quantidade do item 2 para 4')).text,/180,00/);
 await ask('desfazer');
 pause();
 reopen();
 assert.match((await ask('retomar compras')).csv,/Total;;;165,00/);
 assert.match((await ask('refazer')).csv,/Total;;;180,00/);
 await ask('desfazer');
 const after=await ask('remova os rolos');
 assert.match(after.csv,/Total;;;120,00/);
 assert.equal((await ask('refazer')).csv,after.csv);
 assert.equal((await ask('1 caixa a 40 e 0 latas a 10')).csv,after.csv);
 await ask('1 lata de tinta a 20');
 const ambiguous=await ask('mude o preço da tinta para 75');
 assert.match(ambiguous.text,/mais de um item/);
 assert.match(ambiguous.csv,/Total;;;140,00/);
});
test('piso de vários ambientes, sem cobrar mão de obra por recortes, com atualização e CSV',async()=>{
 const {ask,pause,reopen}=session();
 const r=await ask('preciso calcular o piso de uma sala de 4x5 e um quarto de 3x4');
 assert.match(r.text,/32 m².*35,2 m²/);
 assert.match((await ask('a caixa cobre 2 m² e custa R$ 80')).text,/18 caixas/);
 assert.match((await ask('quanto dá a mão de obra a 25 por m²?')).file.content,/Total;;;2240,00/);
 await ask('inclua cozinha de 2x3');
 await ask('remova ambiente 2');
 await ask('corrija ambiente 1 para 3x4');
 await ask('desconto de 10%');
 await ask('frete de 40');
 pause();
 reopen();
 const resumed=await ask('retomar piso');
 assert.match(resumed.text,/18 m².*19,8 m²/);
 assert.match(resumed.file.content,/Mão de obra;18;25,00;450,00\r\nTotal;;;1210,00/);
 assert.match((await ask('remova ambiente 9')).text,/único ambiente/);
 assert.equal((await ask('baixar planilha')).file.content,resumed.file.content);
 assert.match((await ask('piso de dois quartos de 3x4')).text,/24 m²/);
 assert.match((await ask('corrija o quarto para 3x5')).text,/único ambiente/);
 assert.match((await ask('calcule piso de 20 cm x 30 cm')).text,/Informe a medida/);
});
test('mantém os ingredientes de várias mensagens e calcula a diferença para a quantidade desejada',async()=>{
 const {ask,pause,reopen}=session();
 await ask('receita de bolo de chocolate');
 await ask('só tenho um ovo');
 assert.match((await ask('também tenho 50g de farinha')).text,/Bolo de chocolate · 2 porções/);
 pause();
 reopen();
 await ask('retomar receita');
 const r=await ask('o que falta comprar para oito pessoas?');
 assert.match(r.text,/150 g de farinha de trigo/);
 assert.match(r.csv,/ovos;2;1;1/);
 assert.match(r.csv,/g de farinha de trigo;200;50;150/);
 assert.match(r.csv,/g de açúcar;160;A conferir;A conferir/);
 assert.match((await ask('na verdade tenho 0,2 kg de farinha')).text,/4 porções/);
 assert.match((await ask('agora tenho dois ovos')).text,/8 porções/);
});
