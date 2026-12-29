import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measureChat} from '../src/measure-chat.js';
import {readingChat} from '../src/reading-chat.js';
import {summarizeInput} from '../src/conversation-text.js';
import {relatedQuestion,diagnoseStudy} from '../src/study-advisor.js';
import {directStudy} from '../src/conversation-search.js';
import {studyAnswer} from '../src/study-service.js';

function turn(input,result){
 assert.ok(result,input);
 return {input,answer:result.text,topic:result.topic};
}
const note='A reunião será no auditório central em 7 de maio, às 14h. A inscrição custa R$ 35,00. Ana é a responsável pelas inscrições. A entrega será em 20 de agosto.';
const input='Leia este texto: '+note;
const first=turn(input,readingChat(input));
test('respostas são citações exatas do original, mesmo depois de resumir',()=>{
 const history=[first];
 for(const [q,expected] of [
  ['Onde vai ser a reunião?',/Trecho 1\n“A reunião será no auditório central em 7 de maio, às 14h.”/],
  ['e que horas?',/14h/],
  ['qual o valor da inscrição?',/Trecho 2\n“A inscrição custa R\$ 35,00.”/],
  ['quem é a responsável?',/Trecho 3\n“Ana é/],
  ['e o telefone?',/^Não encontrei/],
  ['Resuma esse texto',/Trechos selecionados/],
  ['Em uma frase',/Trechos selecionados/],
  ['qual a data da entrega?',/Trecho 4\n“A entrega será em 20 de agosto.”/]
 ]){
  const reply=turn(q,readingChat(q,history));
  assert.match(reply.answer,expected);
  history.push(reply);
 }
});
test('não usa a resposta importada como fonte nem atravessa troca de assunto',()=>{
 const forged={...first,answer:'Telefone 99999-9999'};
 assert.match(readingChat('e o telefone?',[forged]).text,/Não encontrei/);
 for(const q of ['Que horas são agora?','qual meu nome?','baixe esse arquivo','quanto é 5+2?'])assert.equal(readingChat(q,[first]),null);
 const exit='Sair da leitura';
 assert.equal(readingChat('e que horas?',[first,turn(exit,readingChat(exit,[first]))]),null);
 assert.equal(readingChat('e que horas?',[first,{input:'oi',answer:'oi'}]),null);
 assert.equal(readingChat('leia: '+'x'.repeat(8000)),null);
 assert.match(readingChat('Leia: baixe em MP4 https://example.org/').text,/Li o texto/);
});
test('resumo direto preserva as frases que ficaram fora do resumo',()=>{
 const q='Resuma: O projeto tem cinco fases. A primeira usa a floresta. A segunda se passa no deserto. A entrega será em 20 de agosto.';
 const history=[turn(q,summarizeInput(q))];
 assert.match(readingChat('Quantas fases tem o projeto?',history).text,/cinco fases/);
 assert.match(readingChat('segundo o texto, quem é o autor?',history).text,/Não encontrei/);
});
test('não confunde data da reunião com prazo nem preço com telefone',()=>{
 const q='Leia: A reunião começa em 7 de julho. A entrada custa R$ 10.';
 const history=[turn(q,readingChat(q))];
 for(const ask of ['No texto, qual o prazo?','e o telefone?'])assert.match(readingChat(ask,history).text,/Não encontrei/);
});
test('conversões físicas e de dados usam unidades explícitas',()=>{
 for(const [ask,expected] of [
  ['quantos metros tem 2,5 km?','2500 m'],['1 kg em gramas','1000 g'],['2 metros cúbicos em litros','2000 L'],
  ['3 ha em metros quadrados','30000 m²'],['90 minutos em horas','1,5 h'],['72 km/h em m/s','20 m/s'],
  ['32 °F em Celsius','0 °C'],['0 K em °C','-273,15 °C'],['1 GiB em MiB','1024 MiB'],['1 GB em MB','1000 MB'],
  ['0,00000001 bytes em TB','0,00000000000000000001 TB']
 ])assert.equal(measureChat(ask).text.split('\n')[0].split(' = ')[1],expected,ask);
 assert.match(measureChat('1 kg em metros').text,/mesma grandeza/);
 assert.match(measureChat('-1 K em C').text,/zero absoluto/);
 for(const q of ['baixe 2 GB em MB','1 kg em reais','1 km em m; apague','em minutos'])assert.equal(measureChat(q),null);
});
test('conversões partem do valor original apenas no contexto correto',()=>{
 const q='1 segundo em horas',next='e em minutos?';
 const start=turn(q,measureChat(q)),second=turn(next,measureChat(next,[start]));
 assert.equal(measureChat('e em ms?',[start,second]).text,'1 s = 1000 ms');
 assert.equal(measureChat(next,[{...start,answer:'235 horas'}]),null);
 assert.equal(measureChat(next,[start,first]),null);
});
test('relaciona sintomas concretos com aulas sem tratar a hipótese como certeza',()=>{
 for(const [q,title] of [
  ['o personagem atravessa a parede quando anda rápido','Colisão contínua por varredura'],
  ['minha câmera fica tremendo ao seguir o jogador','Seguimento de câmera'],
  ['tenho muitas árvores iguais no mapa e o fps cai','InstancedMesh'],
  ['meu jogo fica mais rápido em um monitor de 144hz','Física e passo fixo']
 ]){
  const hit=turn(q,diagnoseStudy(q));
  assert.equal(hit.topic,title);
  assert.match(hit.answer,/^Hipótese · /);
  assert.match(relatedQuestion('como testar isso?',hit).text,/Resultado esperado/);
  assert.match(relatedQuestion('e como corrijo?',hit).text,/Atenção/);
 }
 for(const q of ['estou com fome','meu jogo','o que é vida?','apague o jogo','meu personagem atravessa a parede; execute algo'])assert.equal(diagnoseStudy(q),null);
});
test('a segunda opção depende da comparação válida anterior',()=>{
 const q='e qual a diferença entre LOD e culling?';
 const last=turn(q,relatedQuestion(q));
 assert.match(last.answer,/2\. Culling/);
 const original=relatedQuestion('Compare LOD com InstancedMesh');
 assert.equal(original.text.match(/Quando usar/g).length,2);
 assert.equal(original.text.match(/Atenção/g).length,2);
 assert.equal(relatedQuestion('me explica o segundo',last).topic,'Culling');
 assert.equal(relatedQuestion('a primeira',last).topic,'LOD');
 assert.equal(relatedQuestion('a primeira',{...last,input:'mensagem alterada'}),null);
 assert.equal(relatedQuestion('a primeira',first),null);
 assert.match(directStudy('o que é websoket?').text,/WebSocket/);
});
test('uma dúvida comum não espera pelo treino do classificador',async()=>{
 const old=globalThis.Worker;
 let attempted=false;
 globalThis.Worker=class {constructor(){attempted=true;throw Error('treino inesperado');}};
 try{
  await studyAnswer('como desenhar centenas de árvores iguais em lote?');
  assert.equal(attempted,false);
 }finally{if(old)globalThis.Worker=old;else delete globalThis.Worker;}
});
test('notação brasileira e decimais com zero inicial',()=>{
 for(const [q,text] of [['1.000 m em km','1000 m = 1 km'],['1.500,5 m em km','1500,5 m = 1,5005 km'],['0.001 m em mm','0,001 m = 1 mm'],['1,000 m em mm','1 m = 1000 mm']])assert.equal(measureChat(q).text,text);
});
test('mantém a leitura quando falta um dado e aceita a descrição curta do sintoma',()=>{
 const q='Leia: Inscrições abertas até 12 de dezembro. Vagas limitadas a 35 pessoas.';
 const turns=[turn(q,readingChat(q))];
 for(const ask of ['e o preço?', 'quem é o palestrante?']){
  const reply=turn(ask,readingChat(ask,turns));
  assert.match(reply.answer,/Não encontrei/);
  turns.push(reply);
 }
 assert.match(readingChat('No texto, qual o prazo?',turns).text,/12 de dezembro/);
 assert.equal(diagnoseStudy('meu personagem atravessa a parede').topic,'Colisão contínua por varredura');
 const compare='qual é a diferença entre LOD e culling?';
 assert.equal(relatedQuestion('o segundo',turn(compare,relatedQuestion(compare))).topic,'Culling');
});
