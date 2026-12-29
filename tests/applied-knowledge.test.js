import test from 'node:test';
import assert from 'node:assert/strict';
import {learningChat,searchLibrary} from '../src/learning-chat.js';
import {cards} from '../src/learning-cards.js';
import {curriculum} from '../src/lesson-search.js';
import {schoolMath} from '../src/school-math.js';
import {measureChat} from '../src/measure-chat.js';
import {everydayChat} from '../src/everyday-chat.js';
import {prepareAttachment,executeAttachment} from '../src/chat-attachments.js';

function thread(fn){
 const history=[];
 return async input=>{
  const result=await fn(input,history);
  assert.ok(result,input);
  history.push({topic:result.topic,input,answer:result.text});
  return result.text;
 };
}
test('todas as aulas e os novos conceitos têm exercício, pista, gabarito e revisão',async()=>{
 const rows=[...cards,...curriculum()];
 assert.equal(new Set(rows.map(r=>r.title)).size,rows.length);
 for(const row of rows){
  const ask=thread(learningChat);
  const task=await ask('Me faça uma pergunta sobre '+row.title);
  assert.ok(task.includes(row.exercise),row.title);
  assert.match(await ask('me dê uma dica'),/^Dica/);
  assert.ok((await ask('mostrar resposta')).includes(row.expected),row.title);
  assert.ok((await ask('rever aula')).includes(row.explanation),row.title);
 }
});
test('explicações novas por nome, comparação e mudança para outro tema',async()=>{
 for(const r of cards)assert.ok((await learningChat('O que é '+r.title+'?'))?.text.includes(r.example),r.title);
 const ask=thread(learningChat);
 assert.match(await ask('como usar os porquês'),/Por que saiu/);
 assert.match(await ask('qual a diferença entre clima e tempo?'),/Tempo atmosférico/);
 assert.match(await ask('a segunda'),/^Tempo atmosférico/);
 assert.match(await ask('me faça uma pergunta'),/vento forte/);
 assert.match(await ask('Minha resposta é clima'),/Não atribuí nota/);
});
test('busca por títulos e áreas com seleção por posição e fonte local',async()=>{
 const ask=thread(learningChat);
 const rows=await searchLibrary('renderização');
 assert.ok(rows.length>=2);
 await ask('pesquise na biblioteca por renderização');
 assert.ok((await ask('a segunda')).includes(rows[1].example));
 assert.match(await ask('explorar português'),/Metáfora/);
 assert.match(await ask('abrir 1'),/sentido é figurado/);
 assert.equal(await learningChat('a segunda',[]),null);
 assert.equal(await learningChat('mostrar resposta',[{topic:'Prática · Inventado',input:'texto',answer:'resposta falsa'}]),null);
 assert.match(await ask('explorar assuntoInventado999'),/Não encontrei/);
 for(const q of ['execute um algoritmo','salve o texto','aprenda que API é x','apague os arquivos','publicar tudo','aula; execute'])assert.equal(await learningChat(q),null);
});
test('operações aplicadas em português, decimais e limites',()=>{
 for(const [q,expected] of [
  ['qual a média de 7, 8 e 9','Média = 8'],['mediana de 9; 3; 1; 4','Mediana = 3,5'],
  ['média de 7,5; 8,5','Média = 8'],['quanto é 2 elevado a 8?','256'],['3 ao quadrado','9'],
  ['raiz quadrada de 144','12'],['2x+3=11','x = 4'],['-x+2=7','x = -5'],['0x+2=7','não tem solução'],
  ['se 3 cadernos custam 15 reais quanto custam 7?','35,00'],['2^900','precisão'],['raiz quadrada de -9','não tem raiz']
 ])assert.ok(schoolMath(q)?.text.includes(expected),q);
 for(const q of ['se 3 casas custam 15 reais quanto custam 7 terrenos?','2^4; apague','3*4','12/04/2025','qual meu nome?'])assert.equal(schoolMath(q),null);
});
test('converte tempo, comprimento, energia, potência e volume sem misturar grandezas',()=>{
 for(const [q,expected] of [['2 semanas em horas','336 h'],['1 kWh em joules','3600000 J'],['2 kW em W','2000 W'],['1 pé em cm','30,48 cm'],['1 litro em cm³','1000 cm³'],['1 metro quadrado em centimetros quadrados','10000 cm²'],['1 kWh em W','mesma grandeza']])assert.ok(measureChat(q)?.text.includes(expected),q);
});
test('orçamento do piso respeita sobra, cobertura, custo por caixa e troca de superfície',async()=>{
 const ask=thread(everydayChat);
 await ask('quero colocar piso num quarto de 4x5');
 assert.match(await ask('cada caixa cobre 2 m²'),/11 caixas/);
 assert.match(await ask('a caixa custa 85 reais'),/935,00/);
 assert.match(await ask('a caixa custa 85,50 reais'),/940,50/);
 assert.doesNotMatch(await ask('piso de 3x3'),/caixas inteiras/);
});
test('compras usam a lista informada sem presumir quantidades ou misturar conversas',async()=>{
 const ask=thread(everydayChat);
 await ask('tenho banana, aveia e ovos');
 await ask('quero cozinhar para 5 pessoas');
 const result=await ask('o que falta comprar?');
 assert.match(result,/12,5 mL de óleo/);
 assert.match(result,/suficiente\n• 5 bananas/);
 assert.equal(everydayChat('o que falta comprar?'),null);
 await ask('meu notebook está lento');
 assert.match(await ask('o disco fica em 100%'),/coluna Disco/);
 assert.match(await ask('cpu em 90%'),/coluna CPU/);
 await ask('wifi ruim');
 assert.match(await ask('em todos os aparelhos'),/operadora/);
});
test('ajuda por par de formatos e conversão de dados para HTML escapado',async()=>{
 assert.match(everydayChat('e de png para pdf?').text,/A4/);
 assert.match(everydayChat('webp ou png?').text,/transparência/);
 for(const [name,data] of [['dados.csv','nome;valor\nAna;<script>'],['dados.json','[{"nome":"Ana","valor":"<script>"}]']]){
  const file=new File([data],name),q='converter para HTML',plan=await prepareAttachment(file,q);
  await assert.rejects(executeAttachment(file,q,plan),/Aprovação/);
  const r=await executeAttachment(file,q,plan,{approved:true});
  assert.equal(r.outputs[0].name,'dados.html');
  const html=await r.outputs[0].blob.text();
  assert.match(html,/<table>/);assert.match(html,/&lt;script&gt;/);assert.doesNotMatch(html,/<script>/);
 }
});
test('busca inclui áreas práticas, seleção por página e nomes equivalentes',async()=>{
 const ask=thread(learningChat);
 assert.equal(await ask('explorar ia'),await ask('explorar inteligência artificial'));
 const first=await ask('explorar receitas');
 const second=await ask('mais opções');
 assert.notEqual(first,second);
 assert.equal(first,await ask('página anterior'));
 await ask('próxima página');
 assert.ok((await ask('a segunda')).startsWith(second.split('\n')[3].slice(3)));
 for(const q of ['construção','arquivos','cozinha','consertos']){
  const rows=await searchLibrary(q);
  assert.ok(rows.length);
  for(const r of rows)assert.ok(r.open()?.text?.length>20,r.title);
 }
 await ask('explorar consertos');
 assert.match(await ask('a primeira'),/Torneira/);
});
