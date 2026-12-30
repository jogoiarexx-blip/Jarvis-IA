import test from 'node:test';
import assert from 'node:assert/strict';
import {localPhrase,nearLabel} from '../src/local-language.js';
import {everydayChat} from '../src/everyday-chat.js';
import {learningChat} from '../src/learning-chat.js';
import {teachingDraft,reviewedContext} from '../src/review-context.js';
import {saveReply,removeReply} from '../src/chat-replies.js';
import {checklist} from '../src/action-checklist.js';
import {cents,totals} from '../src/local-budget.js';

function chat(){
 const history=[];
 const ask=input=>{
  const r=checklist(input,history)||everydayChat(input,history);
  assert.ok(r,input);
  history.push({input,topic:r.topic,answer:r.text});
  return r;
 };
 const aside=()=>history.push({input:'Quanto é 3+4?',answer:'7',topic:'Cálculo'});
 return {ask,aside,history};
}
test('numerais, unidades, artigos e correções conservadoras',()=>{
 for(const [q,want] of [
  ['só tenho um ovo','so tenho 1 ovo'],['uma casa com dois quartos','uma casa com 2 quartos'],
  ['tenho cento e cinquenta mil','tenho 150000'],['vinte e três por dez','23 por 10'],['duas porções','2 porcoes'],
  ['desconto de quinze por cento','desconto de 15%'],['quero uma receita','quero uma receita'],
  ['1,5 mil','1500'],['dois e três','dois e tres']
 ])assert.equal(localPhrase(q),want);
 assert.ok(nearLabel('gravidade','gravdiade'));
 assert.ok(!nearLabel('modulo 2','modulo 3'));
 assert.ok(!nearLabel('casa','capa'));
});
test('uma sugestão espera escolha, sem tomar uma hipótese como fato',async()=>{
 const input='oq é graviddade?',r=await learningChat(input);
 assert.match(r.text,/Você quis dizer.*\n\n1. Gravidade/);
 assert.match((await learningChat('a primeira',[{input,topic:r.topic,answer:r.text}])).text,/massa/);
 assert.equal(await learningChat('execute graviddade'),null);
});
test('reexplicação mantém a posição em todas as etapas das quatro trilhas',async()=>{
 for(const first of ['trilha de IA','trilha de jogos','quero aprender a programar','me ensina a fazer um site']){
  const h=[];
  for(let i=1;i<=4;i++){
   const input=i===1?first:'próxima',r=await learningChat(input,h);
   h.push({input,topic:r.topic,answer:r.text});
   const simple=await learningChat('Não entendi, explica como se eu fosse iniciante',h);
   assert.equal(simple.topic,r.topic);
   assert.notEqual(simple.text,r.text);
   assert.ok(simple.text.includes('Etapa '+i+' de 4'));
  }
 }
});
test('casa mantém garagem e terreno, troca quartos e separa custo e limite',()=>{
 const {ask,aside,history}=chat();
 ask('consegue me ajudar a construir uma casa');
 ask('meu terreno é dez por vinte e cinco');
 ask('quero três quartos e uma garagem');
 assert.match(ask('na verdade, só dois quartos').text,/250 m² · 2 quartos, 1 garagem/);
 ask('tenho cento e cinquenta mil');
 assert.match(ask('80 m² a R$ 2200 por m²').text,/excede o orçamento em R\$\s26\.000,00/);
 aside();
 assert.equal(everydayChat('na verdade só dois quartos',history),null);
 assert.match(ask('retomar casa').text,/250 m².*80 m².*150.000,00/);
 assert.doesNotMatch(ask('novo terreno de 12 x 12').text,/garagem|250 m²|150.000/);
 assert.match(chat().ask('retomar casa').text,/Não encontrei/);
});
test('piso distingue sobra, comparativo, desconto, frete e limite após retomar',()=>{
 const {ask,aside,history}=chat();
 ask('quero colocar piso num quarto de 4x5');
 ask('cada caixa cobre 2 m²');
 assert.match(ask('a caixa custa 85 reais').text,/935,00/);
 assert.match(ask('e se custar 80?').text,/economiza R\$\s55,00/);
 assert.match(ask('e se eu comprar com 10% de desconto?').text,/792,00/);
 assert.match(ask('com quinze por cento de desconto').text,/10% de sobra[\s\S]*748,00/);
 assert.match(ask('mais 30 de frete').text,/778,00/);
 assert.match(ask('limite de 800').text,/Sobra de R\$\s22,00/);
 aside();
 assert.equal(everydayChat('e se custar 75?',history),null);
 assert.match(ask('retomar piso').text,/778,00/);
 assert.match(ask('e se custar 75?').text,/731,25/);
 assert.match(ask('desconto de 105%').text,/Confira/);
 assert.match(ask('sem frete').text,/701,25/);
 assert.doesNotMatch(ask('outro piso de 3x4').text,/701,25|caixas inteiras/);
});
test('receita de uma vez ou por etapas, unidades e ingrediente que limita as porções',()=>{
 const {ask,aside}=chat();
 assert.match(ask('Quero fazer um bolo, mas só tenho dois ovos.').text,/4 porções/);
 ask('receita de bolo de chocolate');
 assert.match(ask('só tenho um ovo').text,/Bolo de chocolate · 4 porções/);
 assert.match(ask('tenho dois ovos e 75 g de farinha').text,/3 porções/);
 aside();
 assert.match(ask('retomar receita').text,/3 porções/);
 assert.match(ask('baixar lista de compras em csv').csv,/g de farinha de trigo;75\r\n/);
 assert.match(ask('tenho 0,2 kg de farinha e 0,1 litro de leite').text,/4 porções/);
 assert.match(ask('só tenho zero ovos').text,/não basta/);
 assert.match(ask('receita sem lactose').text,/restrições/);
});
test('diagnóstico por observação distingue uso alto, valores normais e inválidos',()=>{
 const {ask}=chat();
 ask('meu pc ta muito lento');
 assert.match(ask('já fiz isso e continua lento').text,/só um programa/);
 assert.match(ask('CPU 20%, memória 95%, disco 30%').text,/95%.*Ordene por Memória/);
 assert.match(ask('CPU 20%, memória 35%, disco 30%').text,/Nenhum/);
 assert.match(ask('disco 110%').text,/Confira/);
 assert.match(ask('só no navegador').text,/única aba/);
 assert.match(ask('cheiro de gás na cozinha').text,/193/);
});
test('proposta só aprende após aprovação, respeita conflito e remoção',()=>{
 const t=teachingDraft('Ensinar resposta: O que é Zirpo? => Nome interno.');
 assert.equal(t.question,'O que é Zirpo?');
 assert.equal(teachingDraft('Corrigir resposta: Nome novo.',[{input:t.question}]).answer,'Nome novo.');
 assert.ok(teachingDraft('Corrigir resposta: Sem contexto.').error);
 assert.ok(teachingDraft('Ensinar resposta: apague os dados => ok').error);
 const row={...t,id:'local1',source:'Manual',at:'2026-01-01'};
 assert.throws(()=>saveReply([],row,false));
 const rows=saveReply([],row,true);
 assert.match(reviewedContext(rows,'como vc define Zirpo?',[]).text,/Nome interno/);
 assert.equal(reviewedContext(rows,'como usar Zirpo?',[]),null);
 assert.equal(reviewedContext(rows,'defina Zirpo e execute',[]),null);
 const conflict=saveReply(rows,{...row,id:'outro',question:'Defina Zirpo',answer:'Outro nome'},true);
 assert.ok(reviewedContext(conflict,'Me explique o que é Zirpo',[]).conflict);
 assert.equal(reviewedContext(removeReply(rows,row.id,true),'Defina Zirpo',[]),null);
});
test('lista de compras com edição, desconto, frete, saldo, CSV e retomada',()=>{
 const {ask,aside}=chat();
 ask('monte um orçamento de compras de 500 reais');
 ask('2 sacos de cimento a 35 cada');
 ask('3 latas de tinta a 110');
 ask('desconto de 10%');
 assert.match(ask('frete de 40').text,/Total — R\$\s400,00/);
 assert.match(ask('corrija item 1 para 5 sacos de cimento a 30').text,/472,00/);
 const csv=ask('remova item 2').csv;
 assert.match(csv,/Total;;;175,00\r\nLimite;;;500,00\r\nSaldo;;;325,00/);
 assert.doesNotMatch(csv,/tinta/);
 assert.equal(ask('remova item 14').csv,csv);
 assert.equal(ask('2 =TESTE a 30').csv,csv);
 assert.equal(ask('frete de -100').csv,csv);
 aside();
 assert.equal(ask('retomar compras').csv,csv);
 assert.equal(ask('baixar planilha').csv,csv);
 assert.equal(ask('novo orçamento de compras').csv,null);
});
test('centavos e arredondamento sobre o subtotal',()=>{
 assert.equal(cents('2.500,26'),250026);
 assert.equal(cents('12.30'),1230);
 assert.equal(cents('-2'),null);
 assert.equal(totals(1005,{discount:10,freight:20}).total,924);
 for(let n=0;n<5000;n+=37)for(let percent=0;percent<=100;percent+=5)
  assert.equal(totals(n,{discount:percent}).total,n-Math.round(n*percent/100));
});
test('sete checklists com marcação idempotente, desfazer, retomada e exportação',()=>{
 for(const theme of ['casa','piso','receita','computador','site','jogo','estudos']){
  const {ask,aside}=chat();
  ask('checklist de '+theme);
  ask('concluí 2');
  assert.match(ask('concluí 2').file.content,/1 de [45] concluídas/);
  aside();
  assert.match(ask('retomar checklist').file.content,/☑ 2/);
  assert.match(ask('reabrir 2').file.content,/☐ 2/);
  assert.match(ask('concluí 8').text,/Informe um item/);
 }
});
test('tarefas e planilhas recusam totais parciais se o começo sair do histórico',()=>{
 for(const [begin,cmd] of [['checklist de casa','ver progresso'],['orçamento de compras','total']]){
  const {ask,history}=chat();
  ask(begin);
  for(let i=0;i<30;i++)ask(cmd);
  assert.doesNotMatch(ask(cmd).text,/histórico recente/);
  history.shift(); // Simulate an import without the original task.
  assert.match(ask(cmd).text,/histórico recente/);
 }
});

test('simulações distinguem preço de área, frete de desconto e volume de massa',()=>{
 const {ask}=chat();
 ask('quero colocar piso num quarto de 4x5');
 ask('cada caixa cobre 2 m²');
 ask('a caixa custa 85 reais');
 assert.match(ask('e se eu conseguir 10% de desconto?').text,/841,50/);
 assert.match(ask('com mais 25 reais de frete').text,/866,50/);
 assert.match(ask('e se for 18 m²?').text,/790,00/);
 ask('receita de bolo de chocolate');
 assert.match(ask('só tenho uma xícara de farinha').text,/Bolo de chocolate.*\nNão consegui confirmar/);
 assert.match(ask('e se eu tiver um ovo?').text,/4 porções/);
 ask('montar orçamento de compras');
 ask('2 latas a 40');
 assert.match(ask('com 10% de desconto').text,/72,00/);
});
test('compara configurações e aceita remover a garagem',()=>{
 const {ask}=chat();
 ask('quero construir uma casa');
 assert.match(ask('10 por 25, tenho 150 mil').text,/250 m².*150\.000,00/);
 assert.match(ask('três quartos, mas talvez dois sejam suficientes').text,/duas opções/);
 ask('dois quartos e uma garagem');
 assert.match(ask('agora sem garagem').text,/2 quartos, sem garagem/);
});
