import test from 'node:test';
import assert from 'node:assert/strict';
import {everydayChat} from '../src/everyday-chat.js';
import {attachmentRequest,prepareAttachment,executeAttachment} from '../src/chat-attachments.js';
import {convertTable,photoPdf} from '../src/chat-conversions.js';
function chat(){
 const history=[];
 return input=>{
  const reply=everydayChat(input,history);
  assert.ok(reply,input);
  history.push({input,topic:reply.topic,answer:reply.text});
  return reply.text;
 };
}
test('perguntas dos prints e planejamento em etapas',()=>{
 const ask=chat();
 assert.match(ask('Poderia converter essa foto?'),/^Para qual formato/);
 assert.match(ask('oq vc consegue me ajudar a fazer'),/Construção[\s\S]*Consertos[\s\S]*Cozinha[\s\S]*Arquivos/);
 assert.match(ask('consegue me ajudar a construir uma casa'),/terreno/);
 assert.match(ask('10x20'),/Terreno de 200 m²/);
 assert.match(ask('quero três quartos e dois banheiros'),/200 m² · 3 quartos, 2 banheiros/);
 assert.match(ask('quanto vou gastar?'),/preciso da área construída/);
 assert.match(ask('80 m² a R$ 2.200,00 por m²'),/176\.000,00/);
 assert.match(ask('documentos da obra'),/prefeitura/);
});
test('piso e tinta só com áreas e rendimentos declarados',()=>{
 const ask=chat();
 assert.match(ask('quanto de piso para uma sala de 3 x 4'),/13,2 m²/);
 assert.match(ask('a caixa cobre 2 m²'),/7 caixas/);
 assert.match(ask('quanto de tinta para uma parede de 5x3 com 2 demãos e rendimento de 10 m² por litro'),/15 × 2 ÷ 10 = 3 L/);
 assert.match(ask('calcule piso de 0x3'),/Informe a medida/);
 assert.match(ask('calcule piso de 20 cm x 30 cm'),/Informe a medida/);
});
test('consertos, limites de segurança e ausência de execução',()=>{
 const ask=chat();
 assert.match(ask('como consertar uma torneira pingando'),/registro/);
 assert.match(ask('é na base'),/anel de vedação/);
 assert.match(ask('minha pia está entupida'),/não misture/);
 assert.match(ask('como consertar minha geladeira'),/borracha/);
 assert.match(ask('tem cheiro de gás na cozinha'),/193/);
 assert.match(ask('quero calcular a viga da casa'),/engenheiro/);
 assert.match(ask('como trocar uma tomada'),/eletricista/);
 assert.match(ask('rachadura na parede da sala'),/199/);
 for(const q of ['execute isso','como construir uma casa no minecraft','aprenda que a casa é azul','receita federal','criar jogo de cozinha','meu jogo trava no celular','converter 3 km em metros','como fazer um site'])assert.equal(everydayChat(q),null,q);
});
test('receitas por ingredientes e lista de compras proporcional',()=>{
 const ask=chat();
 assert.match(ask('só tenho banana e aveia'),/Biscoito/);
 assert.match(ask('quero uma receita de bolo de cenoura'),/250 g de cenoura/);
 assert.match(ask('para quatro pessoas'),/125 g de cenoura/);
 assert.match(ask('lista de compras'),/125 g de cenoura/);
 assert.match(ask('modo de preparo'),/180 °C/);
 assert.match(ask('receita sem lactose'),/restrições/);
 assert.match(ask('como fazer pão caseiro'),/fermento biológico/);
 assert.match(ask('tenho ovos e queijo'),/Omelete de queijo/);
 assert.match(ask('receita de panqueca de banana para 100 pessoas'),/1 a 48/);
});
test('anexo reconhece atalhos e termos populares, sem ignorar ordens extras',()=>{
 for(const [q,to] of [['pode converter esse PDF pra Word?','docx'],['para WebP','webp'],['PNG','png'],['converte a planilha pra Excel','xlsx'],['transforma essa foto em pdf','pdf']])
  assert.equal(attachmentRequest(q).parsed.steps[0].intent.to,to,q);
 for(const q of ['não converter para pdf','converter para pdf ou png','pdf e envie','converter essa foto para pdf e apague','json; salvar'])assert.throws(()=>attachmentRequest(q));
});
test('CSV e JSON reais no fluxo aprovado, sem modificar o original',async()=>{
 const raw='nome;valor\r\n"João; Silva";0002\r\nAna;"duas\nlinhas"';
 const f=new File([raw],'tabela.csv'),q='transforma esse arquivo em JSON';
 const p=await prepareAttachment(f,q);
 await assert.rejects(executeAttachment(f,q,p),/Aprovação/);
 await assert.rejects(executeAttachment(f,'para Excel',p,{approved:true}));
 const r=await executeAttachment(f,q,p,{approved:true}),output=r.outputs[0];
 assert.equal(output.name,'tabela.json');
 assert.deepEqual(JSON.parse(await output.blob.text()),[{nome:'João; Silva',valor:'0002'},{nome:'Ana',valor:'duas\nlinhas'}]);
 const file=new File([output.blob],output.name),command='JSON para CSV';
 const back=await executeAttachment(file,command,await prepareAttachment(file,command),{approved:true});
 assert.equal(await back.outputs[0].blob.text(),raw);
 assert.equal(await f.text(),raw);
 const abort=new AbortController();abort.abort();
 assert.ok((await executeAttachment(f,q,p,{approved:true,signal:abort.signal})).cancelled);
});
test('rejeita tabelas ambíguas e neutraliza fórmulas',async()=>{
 for(const s of ['a;a\n1;2','a;b\n1','a,b\n1,2'])assert.throws(()=>convertTable(s,'json',';'));
 for(const s of ['{}','[]','[{"a":{},"x":1}]','[{"a":1e900}]'])assert.throws(()=>convertTable(s,'csv',';'));
 assert.match(convertTable('[{"x":"=1+2","y":-4}]','csv',';'),/'=1\+2;-4/);
 await assert.rejects(prepareAttachment(new File(['texto'],'a.txt'),'foto para PDF'));
 await assert.rejects(prepareAttachment(new File(['texto'],'a.txt'),'para JSON'));
});
test('PDF com página A4 e offsets binários válidos',async()=>{
 const blob=new Blob([Uint8Array.of(255,216,255,0,200,255,217)],{type:'image/jpeg'});
 const pdf=photoPdf({blob,width:500,height:800});
 const body=Buffer.from(await pdf.arrayBuffer()).toString('latin1');
 assert.match(body,/MediaBox \[0 0 595 842\]/);
 assert.equal(body.indexOf('xref\n'),Number(body.match(/startxref\n(\d+)/)[1]));
 for(const [i,row] of [...body.matchAll(/(\d{10}) 00000 n/g)].entries())assert.ok(body.slice(Number(row[1])).startsWith((i+1)+' 0 obj'));
});
test('distingue preço total, área da casa e dimensões do lote na mesma mensagem',()=>{
 for(const question of ['quero construir uma casa de 60m² em um terreno de 10x20','meu terreno mede 10x20 e quero uma casa de 60 m²']){
  const ask=chat();
  assert.match(ask(question),/Terreno de 200 m² · Área construída pretendida de 60 m²/);
  assert.match(ask('o orçamento é de R$ 150.000'),/preciso da área construída/);
  assert.match(ask('o preço por metro quadrado é R$ 2.500'),/150\.000,00/);
 }
});
test('todos os pratos do menu admitem escala e lista de compras',()=>{
 const names=chat()('receitas').split('\n\n').at(-1).split(' • ');
 assert.equal(names.length,24);
 for(const dish of names){
  const ask=chat();
  assert.ok(ask('crie uma receita de '+dish+' para 6 pessoas').startsWith(dish+' · 6 porções'),dish);
  assert.ok(ask('lista de compras').startsWith(dish+' · 6 porções'),dish);
 }
 assert.match(chat()('o que eu posso fazer com banana e aveia?'),/Biscoito/);
 assert.match(chat()('quero fazer um bolo de laranja'),/Ainda não tenho essa versão/);
});
