import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from '../src/quiz-bank.js';
import {quizChat} from '../src/quiz-chat.js';
import {learningChat} from '../src/learning-chat.js';
import {everydayChat} from '../src/everyday-chat.js';

function session(){
 const history=[];
 function ask(input){
  const result=quizChat(input,history);
  assert.ok(result,input);
  history.push({input,topic:result.topic,answer:result.text});
  return result.text;
 }
 return {ask,history};
}

test('100 questões com gabaritos distintos das distrações e justificativas',()=>{
 const prompts=new Set();
 assert.equal(Object.keys(bank).length,10);
 for(const [subject,rows] of Object.entries(bank)){
  assert.equal(rows.length,10);
  const {ask}=session();
  let question=ask('simulado de '+subject);
  for(const [i,[prompt,right,b,c,why]] of rows.entries()){
   if(i===5)question=ask('nova rodada');
   assert.equal(new Set([right,b,c]).size,3);
   assert.ok(why.length>10);
   assert.ok(question.includes(prompt),subject+' — '+prompt);
   prompts.add(prompt);
   const option=question.split('\n').find(line=>/^[ABC]\) /.test(line)&&line.slice(3)===right);
   assert.ok(option);
   question=ask('minha resposta é '+option[0]);
   assert.ok(question.startsWith('Acertou!')&&question.includes(why));
   if(i%5===4)assert.match(question,/5 de 5 \(100%\)/);
  }
 }
 assert.equal(prompts.size,100);
});

test('seleção, placar, questão pulada, erro e revisão apenas das duas pendências',()=>{
 const {ask,history}=session();
 assert.match(ask('quero fazer um simulado'),/2\. Matemática/);
 assert.match(ask('2'),/15% de 240/);
 history.at(-1).answer='Resposta correta — C) 400';
 assert.match(ask('D'),/mantida/);
 assert.match(ask('36'),/Acertou!/);
 assert.match(ask('pular'),/Questão pulada/);
 assert.match(ask('qual minha nota?'),/1 de 2/);
 const key=()=>history.at(-1).answer.split('\n').find(line=>/^[ABC]\) /.test(line)&&line.slice(3)===bank.Matemática[3][1])[0];
 ask('pular questão');
 assert.match(ask(key()),/Acertou/);
 assert.match(ask('8'),/3 de 5 \(60%\)/);
 const retry=ask('refazer erros');
 assert.ok(retry.includes('Questão 1 de 2')&&retry.includes(bank.Matemática[1][0]));
 assert.match(ask('20 m'),/Questão 2 de 2/);
 assert.match(ask('R$ 56'),/2 de 2 \(100%\)/);
 assert.match(ask('trocar matéria'),/11\. Geral/);
 assert.match(ask('11'),/Questão 1 de 5 · Geral/);
 assert.match(ask('encerrar simulado'),/encerrado/);
 assert.equal(quizChat('A',history),null);
});

test('resposta incorreta, assunto alheio e retomada sem início válido',()=>{
 const {ask,history}=session();
 assert.equal(quizChat('B'),null);
 assert.equal(quizChat('quero praticar violão'),null);
 ask('quero praticar matemática');
 assert.match(ask('letra B'),/Você marcou B.*A\) 36/);
 assert.equal(quizChat('receita de bolo',history),null);
 assert.match(quizChat('C',history.slice(1)).text,/Qual matéria/);
 assert.equal(quizChat('quero praticar sobre JavaScript'),null);
});

test('quatro trilhas com navegação, exercício e correção de referência',async()=>{
 for(const input of ['me ensina a fazer um site','quero aprender a programar','trilha de jogos','trilha de IA']){
  const history=[];
  async function ask(input){
   const result=await learningChat(input,history);
   assert.ok(result,input);
   history.push({input,topic:result.topic,answer:result.text});
   return result.text;
  }
  for(let i=1;i<=4;i++){
   assert.ok((await ask(i===1?input:'Próxima etapa')).includes('Etapa '+i+' de 4'));
   assert.match(await ask('Ver resposta'),/Resposta comentada/);
  }
  assert.match(await ask('Etapa anterior'),/Etapa 3/);
  await ask('continua');
  assert.match(await ask('próxima'),/final da trilha/);
 }
});

test('busca informal, comparação e volta à mesma página',async()=>{
 const history=[];
 async function ask(input){
  const r=await learningChat(input,history);
  assert.ok(r,input);
  history.push({input,answer:r.text,topic:r.topic});
  return r.text;
 }
 assert.match(await ask('Explorar conhecimentos de inteligência artificial'),/modelos/i);
 assert.match(await ask('me ajuda a estudar para uma prova de português'),/Crase/);
 assert.match(await ask('me explica a diferença entre um SSD e memória RAM'),/SSD/);
 assert.match(await ask('o que vc sabe sobre gravidade?'),/Gravidade/);
 await ask('explorar receitas');
 const page=await ask('me mostra mais opções');
 await ask('a primeira');
 assert.equal(await ask('voltar à lista'),page);
 await ask('2');
 assert.equal(await ask('quero voltar à lista'),page);
 assert.match(await ask('página anterior'),/Página 1/);
});

test('ajustes da receita por ingrediente e orçamento do piso por mensagens',()=>{
 const history=[];
 function ask(input){
  const r=everydayChat(input,history);
  assert.ok(r,input);
  history.push({input,answer:r.text,topic:r.topic});
  return r.text;
 }
 ask('receita de bolo de chocolate');
 assert.match(ask('só tenho 2 ovos'),/Bolo de chocolate · 8 porções/);
 assert.match(ask('só tenho 1 ovo'),/Bolo de chocolate · 4 porções/);
 assert.match(ask('só tenho 0,1 kg de farinha'),/4 porções/);
 assert.match(ask('tenho 100 ml de farinha'),/em g/);
 ask('como calcular quanto vou gastar de piso?');
 ask('o quarto tem 4m por 5m');
 assert.match(ask('cada caixa tem 2 m²'),/11 caixas/);
 assert.match(ask('custa R$ 79,90 por caixa'),/878,90/);
});
