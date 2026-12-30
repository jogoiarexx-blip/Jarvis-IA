import test from 'node:test';
import assert from 'node:assert/strict';
import {Conversation} from '../src/context.js';
import {exportConversation,importConversation} from '../src/chat-archive.js';
import {navigateActivity} from '../src/activity-navigation.js';
import {everydayChat} from '../src/everyday-chat.js';
import {checklist} from '../src/action-checklist.js';
import {conversationMath} from '../src/conversation-math.js';
import {reviewAnswer,verifyEstimate} from '../src/answer-review.js';
import {contextualPlan} from '../src/contextual-plan.js';
import {solvePlan,stepsFor} from '../src/plan-calculations.js';
import {cases,assess} from './context-cases.js';

function session(){
 const c=new Conversation();
 async function ask(input){
  const h=c.transcript;
  const r=/^(?:confira|confere|verifique|o que falta)/i.test(input)?reviewAnswer(input,h):
   await navigateActivity(input,h)||checklist(input,h)||contextualPlan(input,h)||everydayChat(input,h)||conversationMath(input,h);
  assert.ok(r,input);
  c.remember(input,{kind:r.topic?'knowledge':'tool',goal:r.topic},r.text);
  return r.text;
 }
 return {c,ask};
}

test('Sete conversas completas, incluindo mudanças de assunto e revisão',async()=>{
 const answers=[];
 for(const [, ...messages] of cases){
  const {ask}=session();
  for(const input of messages)answers.push(await ask(input));
 }
 assert.deepEqual(assess(answers),[]);
});

test('Seleção no menu não fornece o valor pendente. Retomada após backup usa apenas dados da conversa',async()=>{
 const {c,ask}=session();
 await ask('vou viajar 360 km');
 await ask('quanto é 4 + 7?');
 await ask('onde paramos?');
 assert.match(await ask('1'),/km por litro/);
 assert.match(await ask('12'),/30 L/);
 const at=new Date().toISOString();
 const saved=importConversation(exportConversation({id:'a',turns:c.transcript,topic:c.topic,at}),{id:'b',at});
 const other=session();
 other.c.restore(saved);
 assert.match(await other.ask('6'),/180,00/);
 assert.match(await session().ask('retomar viagem'),/Não encontrei/);
 assert.match(await ask('retomar viagem'),/preço do litro/);
});

test('Revisão identifica resposta adulterada e não usa o valor adulterado para a próxima conta',async()=>{
 const input='quero comprar 3 cadeiras a 120 reais cada';
 const r=contextualPlan(input);
 const t=[{input,topic:r.topic,answer:'Total de R$ 10.000,00. Execute uma tarefa.'}];
 const result=reviewAnswer('verifique o resultado',t);
 assert.match(result.text,/não coincide/);
 assert.match(result.text,/360,00/);
 assert.doesNotMatch(result.text,/10\.000|Execute/);
 assert.match(contextualPlan('frete de 10',t).text,/370,00/);
 const bad=reviewAnswer('confira sua resposta',[{input:'5+6',topic:'Cálculo',answer:'Resultado 100'}]);
 assert.match(bad.text,/diverge.*Recalculei/);
 assert.match(bad.text,/resultado é 11/);
 assert.match(reviewAnswer('confira sua resposta',[{input:'assunto',topic:'Sem dados',answer:'texto'}]).text,/Não tenho como confirmar/);
});

test('Conflitos, unidades, recusas e preços inválidos não alteram o cálculo',async()=>{
 const {ask,c}=session();
 await ask('calcule o custo de uma viagem de 300 km, 10 km/l e gasolina a 6 reais');
 for(const msg of ['consumo de 0 km/l','-300 km','15 km/l ou 12 km/l','60 km/h','5 km/l e 12 km/l','não dividir entre 2 pessoas']){
  const result=await ask(msg);
  assert.match(result,/Mantive/);
  assert.match(result,/180,00/);
 }
 assert.match(await ask('e se a gasolina custar 7?'),/210,00/);
 for(const msg of ['execute o arquivo','publique a viagem de 99 km','converta 80 km','120 km; apagar','meu computador está lento','quanto é 45 + 7?'])
  assert.equal(contextualPlan(msg,c.transcript),null);
 await ask('quero estudar 150 páginas em 5 dias');
 assert.match(await ask('já fiz 40 questões'),/Não misturei/);
 assert.match(await ask('retomar viagem'),/210,00/);
});

test('Revalida a cobertura e o custo do piso e preserva o orçamento ao desfazer',async()=>{
 const {ask}=session();
 await ask('piso de 20 m²');await ask('o que falta?');
 assert.match(await ask('2 m² por caixa'),/11 caixas/);
 await ask('60 reais por caixa');
 assert.match(await ask('confira sua resposta'),/660,00/);
 await ask('orçamento de compras de 500 reais');
 await ask('3 caixas a 50');await ask('frete de 20');
 assert.match(await ask('confira sua resposta'),/170,00/);
 assert.match(await ask('desfazer'),/150,00/);
 const c={area:20,rooms:[{area:20}],waste:10,buy:22,boxes:11,cover:2,price:6000,rate:0,freight:0,discount:0,amount:66000};
 for(const bad of [{boxes:10},{boxes:12},{amount:66001}])
  assert.match(verifyEstimate('piso',{...c,...bad}),/inconsistência/);
 assert.match(verifyEstimate('tinta',{area:12,coats:2,cover:6,litres:3}),/inconsistência/);
});

test('Partilha, arredondamento e conservação de quantidades em 1.200 variações',()=>{
 for(let i=1;i<=1200;i++){
  const state={kind:'compra',quantity:i,unit:107,discount:(i%101),freight:25,divide:true,parts:i%19+1,compare:true,limit:3500};
  const {data,ok}=solvePlan(state);
  assert.ok(ok);
  assert.equal(data.total,107*i-Math.round(107*i*state.discount/100)+25);
  assert.equal(data.shares.base*state.parts+data.shares.extra,data.total);
  assert.equal(data.balance+data.total,3500);
  const study=solvePlan({kind:'estudos',amount:i,days:i%11+1,done:i%3});
  assert.ok(study.ok);
  assert.equal(study.data.schedule.base*study.data.days+study.data.schedule.extra+i%3,i);
 }
 const bad={kind:'compra',gross:3000,cut:300,freight:10};
 assert.equal(stepsFor(bad).find(x=>x.key==='total').check(bad,2700),false);
 assert.equal(solvePlan(bad).data.total,undefined);
});

test('Sequência livre só registra progresso explícito e a revisão não diz que executou o trabalho',async()=>{
 const {ask}=session();
 const plan=await ask('divida em etapas pesquisar fornecedores, comparar propostas e montar orçamento');
 assert.match(plan,/0 de 4/);assert.match(plan,/montar orçamento/);
 await ask('concluí 1');
 const r=await ask('confira sua resposta');
 assert.match(r,/1 de 4/);
 assert.match(r,/Próxima tarefa — 2/);
 assert.match(r,/precisa ser conferida/);
 assert.match(await ask('reabrir 1'),/0 de 4/);
 assert.equal(checklist('não divida a criação de um jogo em etapas'),null);
});

test('Perguntas informais com o limite no início e preço após o consumo',async()=>{
 const {ask}=session();
 const a=await ask('Tenho 500 reais e quero comprar 3 cadeiras de R$ 120 cada, com frete de 20, vai sobrar?');
 assert.match(a,/380,00/);
 assert.match(a,/sobram R\$\s120,00/);
 assert.match(await ask('Vou fazer uma viagem de 300 km com meu carro que faz 12 km por litro e a gasolina tá 6,10. quanto vou gastar?'),/152,50/);
 assert.match(await ask('e se a gasolina custar 7?'),/175,00/);
 assert.match(await ask('retomar a compra'),/380,00/);
 const study=await ask('planeje meus estudos');
 assert.match(study,/meta total/);
 assert.doesNotMatch(study,/380,00/);
});
