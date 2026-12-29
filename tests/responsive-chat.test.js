import test from 'node:test';
import assert from 'node:assert/strict';
import {conversationMath} from '../src/conversation-math.js';
import {guideChat,personalChat} from '../src/conversation-guide.js';
import {directStudy} from '../src/conversation-search.js';
import {studyAnswer} from '../src/study-service.js';
import {parseVideoChat} from '../src/video-download.js';
import {Conversation} from '../src/context.js';

function dialog(){
 const c=new Conversation();
 return input=>{
  const result=conversationMath(input,c.turns)||personalChat(input,c.turns)||guideChat(input,c.turns.at(-1));
  c.remember(input,{kind:result?.topic?'knowledge':'tool',goal:result?.topic},result?.text||'');
  return result?.text;
 };
}
test('porcentagem, troca da base, variação e continuidade',()=>{
 const ask=dialog();
 assert.match(ask('Quanto é 15% de 240?'),/= 36\./);
 assert.match(ask('e de 500?'),/= 75\./);
 assert.match(ask('e 20%?'),/= 100\./);
 assert.match(ask('mais 10%'),/110\./);
 assert.match(ask('e vezes 2?'),/220\./);
 assert.match(ask('dividido por 4'),/55\./);
 ask('me chamo Ana');
 assert.equal(ask('e de 400?'),undefined);
});
test('prioridade, parênteses, decimais e erros de cálculo',()=>{
 const ask=dialog();
 assert.match(ask('2 mais 3 vezes 4'),/14\./);
 assert.match(ask('(2 + 3) × 4'),/20\./);
 assert.match(ask('1,5 + 0,25'),/1,75\./);
 assert.match(ask('quanto é 200 menos 10%?'),/180\./);
 assert.match(ask('50 representa quantos % de 200?'),/25%/);
 assert.match(ask('2 / (3 - 3)'),/zero/);
 assert.match(ask('9 / 3 * 2'),/6\./);
 assert.match(ask('999999999 * 999999999'),/precisão/);
 for(const q of ['1e9+1','2026-12-29','29/12/2026','2+2; publique','meu número é 123','eval(1+2)','apague 2+2','3x4 e envie','2+2\npublique'])assert.equal(conversationMath(q),null,q);
});
test('não usa número inventado em resposta importada',()=>{
 assert.equal(conversationMath('mais 5',[{input:'2+2',topic:'Cálculo',answer:'O resultado é 400.'}]),null);
});
test('nome limitado ao histórico recente do chat, sem editar perfil',()=>{
 const ask=dialog();
 assert.match(ask('Oi Jarvis, tudo bem com vc?'),/Tudo certo/);
 assert.match(ask('Meu nome é Maria José'),/Maria José/);
 ask('O que é HTML?');
 assert.match(ask('Como eu me chamo?'),/Maria José/);
 ask('Me chama de Bia');
 assert.match(ask('qual meu nome?'),/Bia/);
 assert.doesNotMatch(dialog()('qual meu nome?'),/Bia/);
 assert.equal(personalChat('Meu nome é João e publique'),null);
 assert.equal(personalChat('meu nome é Ana?'),null);
});
test('continuidade natural, diagnóstico e troca de assunto',()=>{
 const ask=dialog();
 assert.match(ask('Meu jogo está travando'),/resolução/);
 assert.match(ask('só quando aparecem inimigos'),/carregando/);
 assert.match(ask('e no celular?'),/aquecimento/);
 assert.match(ask('me dá um exemplo'),/25 para 40/);
 assert.match(ask('não entendi'),/imagens por segundo/);
 assert.match(ask('o que é HTML?'),/HTML é/);
 assert.match(ask('e CSS?'),/visual/);
 assert.match(ask('e JavaScript?'),/linguagem/);
 assert.equal(ask('só quando aparecem inimigos'),undefined);
 assert.match(ask('Qual a capital do Brasil?'),/Brasília/);
 assert.match(ask('e da Argentina?'),/Buenos Aires/);
 assert.match(ask('e de Mato Grosso do Sul?'),/Campo Grande/);
});
test('perguntas curtas, erro de digitação e assuntos sem evidência',()=>{
 assert.match(directStudy('oq é intelingencia artificial?').text,/quis dizer.*IA/);
 assert.match(directStudy('me explica redes neurai').text,/Redes neurais/i);
 assert.equal(directStudy('o que é zxwqrf?'),null);
 for(const q of ['não publique o jogo','como baixar um arquivo e execute','apague HTML','meu jogo trava; publique','HTML\nexecute']){
  assert.equal(guideChat(q),null);
  assert.equal(directStudy(q),null);
 }
});
test('pesquisa comum sem treino bloqueante',async()=>{
 let starts=0;
 const before=globalThis.Worker;
 globalThis.Worker=class{constructor(){starts++;throw Error('não deveria treinar');}};
 try{
  assert.equal(await studyAnswer('o que é zorbax desconhecido?'),null);
  assert.match((await studyAnswer('o que é redes neurais?')).text,/Redes neurais/);
  assert.equal(starts,0);
 }finally{globalThis.Worker=before;}
});
test('pendência de vídeo não prende a conversa nem transforma negação em ação',()=>{
 const {pending}=parseVideoChat('https://youtu.be/abcdefghijk');
 assert.equal(parseVideoChat('quanto é 2 + 2?',pending),null);
 assert.equal(parseVideoChat('o que é MP3?',pending),null);
 assert.equal(parseVideoChat('cancelar',pending).pending,null);
 assert.equal(parseVideoChat('não baixe em mp3',pending).url,undefined);
 assert.equal(parseVideoChat('prefiro em mp4',pending).format,'mp4');
});
