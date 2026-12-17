import test from 'node:test';
import assert from 'node:assert/strict';
import {practicalChat} from '../src/practical-chat.js';
import {emptyArchive,saveConversation,validateArchive} from '../src/chat-archive.js';

function chat(turns=[]){
 return async input=>{
  const r=await practicalChat(input,turns);
  if(r)turns.push({input,topic:r.topic,answer:r.text});
  return r?.text;
 };
}
test('CP25 · troca de domínio e retomada por sinônimo depois de restaurar o histórico',async()=>{
 const turns=[],ask=chat(turns);
 await ask('Como montar uma barraca na trilha?');
 await ask('Como equilibrar missões no meu jogo?');
 assert.match(await ask('Volte ao refúgio'),/Abrigo temporário/);
 const archive=saveConversation(emptyArchive(),{id:'t25',topic:'retomada',at:new Date().toISOString(),turns});
 const restored=chat(validateArchive(JSON.parse(JSON.stringify(archive))).chats[0].turns);
 assert.match(await restored('Continua'),/tirantes/);
 assert.match(await restored('próxima'),/Cobertura de lona/);
 assert.match(await restored('oq vc falou sobre as quests?'),/Missões/);
 assert.match(await restored('me dê um exemplo'),/saldo/);
});
test('CP25 · recuperação do cartão e do horário original, sem nova ação automática',async()=>{
 const ask=chat();
 await ask('cartão de ponto fevereiro 2028 das 22h às 06h');
 await ask('como montar um abrigo na mata?');
 assert.match(await ask('O que você disse sobre meu expediente?'),/22:00/);
 assert.match(await ask('e março?'),/03\/2028/);
 assert.equal(await ask('Retomar meu jogo'),undefined);
});
test('CP25 · termos sem evidência, referências e isolamento',async()=>{
 const ask=chat([{input:'origem',answer:'água via https://example.com/jabuti'}]);
 assert.match(await ask('oq vc disse sobre jabuti?'),/Não localizei/);
 const old={input:'missões',answer:'segredo'};
 const history=[old,...Array.from({length:30},()=>({input:'abc',answer:'outra coisa'}))];
 assert.match(await chat(history)('o que você disse sobre quests?'),/Não localizei/);
 assert.match(await chat()('o que você disse sobre quests?'),/Ainda não/);
});
test('CP25 · diagnóstico do abrigo, recuperação e prioridade em tempestade',async()=>{
 const ask=chat();
 assert.match(await ask('Minha barraca está molhada por dentro'),/Condensação/);
 assert.match(await ask('passo a passo'),/ventilação opostas/);
 assert.match(await ask('E se a vareta quebrar?'),/luva/);
 assert.match(await ask('Como remendar a tela rasgada?'),/adesivo/);
 assert.match(await ask('Como fixar os tirantes?'),/estruturais/);
 assert.match(await ask('E a comida?'),/animais/);
 const r=await ask('Estou perdido na mata com raios e chuva, como montar minha barraca?');
 assert.match(r,/193/);
 assert.match(r,/trovão/);
 assert.doesNotMatch(r,/monte as varetas/);
 assert.equal(await ask('crie um jogo de plataforma'),undefined);
});
test('CP25 · preserva retomada técnica e pesquisa no histórico salvo',async()=>{
 const ask=chat([{input:'O que é LOD?',topic:'LOD',answer:'Nível de detalhe'}]);
 assert.equal(await ask('Vamos voltar ao assunto anterior'),undefined);
 assert.equal(await ask('Volte ao LOD'),undefined);
 assert.equal(await ask('O que conversamos sobre iluminação?'),undefined);
});
