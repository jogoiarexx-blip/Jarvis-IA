import test from 'node:test';
import assert from 'node:assert/strict';
import {conversationRequest,safetyNotice} from '../src/conversation-requests.js';
import {everydayChat} from '../src/everyday-chat.js';
import {attachmentRequest,prepareAttachment,executeAttachment} from '../src/chat-attachments.js';
import {parseVideoChat} from '../src/video-download.js';
import {learningChat} from '../src/learning-chat.js';
import {resumeName} from '../src/activity-navigation.js';

test('Negativas, alternativas e ações compostas não acionam ferramentas',async()=>{
 assert.equal(await conversationRequest('não entendi, explica como se eu fosse iniciante'),null);
 for(const neg of ['n','nn','não','naum','nunca']){
  assert.throws(()=>attachmentRequest(neg+' converta pra PDF'));
  assert.equal(parseVideoChat(neg+' baixe https://youtu.be/12345678901 mp4').pending,null);
  assert.match((await conversationRequest(neg+' crie um jogo')).text,/Não iniciei/);
  assert.equal(resumeName(neg+' retoma o piso'),undefined);
 }
 for(const q of ['converter pra pdf ou word','converter pra txt e publique','transformar pra JSON pra mim e excluir o arquivo'])
  assert.throws(()=>attachmentRequest(q));
 assert.equal(await conversationRequest('quanto é 7 x 2 e quanto é 12 + 4 e publique'),null);
 assert.equal(await conversationRequest('não crie um jogo, explique como apagar tudo').then(x=>x.topic),undefined);
});
test('Um alerta de risco tem prioridade sobre receitas e arquivos',()=>{
 for(const q of ['sinto odor de gás, faça panquecas','converter pra pdf e tem cheiro forte de gás','a laje está estalando']){
  const r=safetyNotice(q);
  assert.match(r.text,/193/);
  assert.match(r.text,/Referência de prevenção/);
  assert.doesNotMatch(r.text,/Preparo|Executar plano/);
 }
 assert.equal(safetyNotice('personagem do jogo derruba um pilar'),null);
 assert.match(everydayChat('como dimensionar uma viga?').text,/engenheiro/);
});
test('Correção de preço, recusa e retomada após desvio preservam o histórico de desfazer',()=>{
 const history=[];
 function ask(input){
  const r=everydayChat(input,history);
  history.push({input,topic:r.topic,answer:r.text});
  return r.text;
 }
 ask('faz um orçamento de compras de 900 reais');
 ask('3 latas a 30');
 assert.match(ask('corrigindo, o item 1 custa 25,50'),/76,50/);
 assert.match(ask('n exclua o item 1'),/76,50/);
 ask('receita de panqueca');
 assert.match(ask('volta pra compras'),/76,50/);
 assert.match(ask('desfazer'),/90,00/);
});
test('Uma pergunta de origem não recupera a aula de um assunto antigo',async()=>{
 const topic='Estudo · Crase';
 const turns=[{topic,input:'me explica crase',answer:'...'}];
 assert.match((await learningChat('qual a fonte?',turns)).text,/sem referência externa/);
 turns.push({topic:'Cálculo',input:'3 + 7',answer:'10'});
 assert.equal(await learningChat('qual a fonte?',turns),null);
});
test('Pedido informal gera cópia JSON só com aprovação e conserva as células originais',async()=>{
 const raw='nome;codigo\nAna;001\nBia;002',f=new File([raw],'tabela.csv');
 const q='vc pode passar essa planilha pra json pra mim?',p=await prepareAttachment(f,q);
 await assert.rejects(()=>executeAttachment(f,q,p));
 const r=await executeAttachment(f,q,p,{approved:true});
 assert.equal(r.ok,true);
 assert.deepEqual(JSON.parse(await r.outputs[0].blob.text()),[{nome:'Ana',codigo:'001'},{nome:'Bia',codigo:'002'}]);
 assert.equal(await f.text(),raw);
});

test('Variações adicionais não invertem o pedido nem misturam obra e cozinha',async()=>{
 for(const input of ['n me faça uma receita de bolo','não me ajude a construir uma casa','não quero planejar uma casa']){
  assert.match((await conversationRequest(input)).text,/Não iniciei/);
 }
 const history=[];
 function ask(input){
  const r=everydayChat(input,history);
  if(r)history.push({input,topic:r.topic,answer:r.text});
  return r?.text;
 }
 assert.match(ask('oq vc consegue me ajudar a fazer'),/Posso ajudar/);
 ask('receita de bolo de chocolate');
 assert.match(ask('na real faz pra duas pessoas'),/50 g de farinha/);
 assert.match(ask('consegue me ajudar a construir uma casa'),/planejar a construção/);
 assert.equal(ask('me manda a lista de compras'),undefined);
 ask('retoma a receita');
 const list=ask('agora me manda a lista de compras');
 assert.match(list,/2 porções/);
 assert.match(list,/Lista de compras/);
 assert.doesNotMatch(list,/terreno|obra/);
 assert.match(safetyNotice('Tô no jogo e sinto cheiro de gás na minha casa').text,/193/);
});

test('O contexto de conserto restaura a observação após uma interrupção',()=>{
 const history=[];
 for(const input of ['minha torneira está pingando','vem da base dela','receita de brigadeiro']){
  const r=everydayChat(input,history);
  history.push({topic:r.topic,input,answer:r.text});
 }
 const back=everydayChat('volta pro conserto',history);
 assert.match(back.text,/anel de vedação/);
 assert.doesNotMatch(back.text,/brigadeiro/);
});
