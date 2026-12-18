import test from 'node:test';
import assert from 'node:assert/strict';
import {practicalChat} from '../src/practical-chat.js';
function session(history=[]){
 return async input=>{
  const r=await practicalChat(input,history);
  if(r)history.push({input,topic:r.topic,answer:r.text});
  return r?.text||'';
 };
}
test('CP26 · dedução temporária encadeia premissas, sem confundir falta com negação',async()=>{
 const history=[],ask=session(history);
 const input='Se tenho chave e tenho energia então abro a porta. Se abro a porta, entro. Tenho chave. Entro?';
 assert.match(await ask(input),/confirma.*tenho energia/);
 assert.match(await session(structuredClone(history))('s'),/abro a porta → entro/);
 assert.match(await ask('não'),/Ainda não dá/);
 assert.equal(await session()('sim'),'');
 assert.match(await ask('Se chove, molho a roupa. Molho a roupa. Chove?'),/Ainda não dá/);
 assert.match(await ask('Se chove, molho a roupa. Chove. Não chove. Molho a roupa?'),/conflito/);
 assert.match(await ask('Se chove, não saio. Chove. Saio?'),/^Hipótese.*\nNão,/);
});
test('CP26 · calcula, esclarece, recalcula e isola turnos',async()=>{
 const ask=session();
 assert.match(await ask('trampei das 13:15 às 21:45 qts horas deu?'),/8h30.*intervalo/);
 assert.match(await ask('30 min'),/8h00 trabalhadas/);
 assert.match(await ask('e em 22 dias?'),/176h00/);
 assert.match(await ask('e se for 1h?'),/165h00/);
 assert.match(await ask('meu turno das 22h às 6h com 45 min de pausa'),/7h15 trabalhadas/);
 assert.match(await ask('entrei 22:00, 01:00, 02:00 e saí 06:00'),/7h00 trabalhadas/);
 assert.match(await ask('Trabalhei das 8 às 17 sem intervalo'),/9h00 trabalhadas/);
 assert.equal(await session()('30 min'),'');
 assert.match(await ask('trabalhei das 8h às 9h com 75 min de pausa'),/menor que o turno/);
 assert.match(await ask('trabalhei das 27h às 9h'),/inválido/);
 assert.match(await ask('crie cartão de ponto das 8h às 17h'),/Cartão de ponto/);
});
test('CP26 · compara caminhos direcionados e retoma o alvo',async()=>{
 const ask=session();
 const answer=await ask('pq LOD e KTX2 ajudam no FPS?');
 assert.match(answer,/LOD → GPU → FPS/);
 assert.match(answer,/VRAM → FPS/);
 assert.match(await ask('e instancing?'),/Draw calls → CPU → FPS/);
 assert.match(await ask('como eu testo isso?'),/Meça tempo de CPU/);
 assert.equal(await session()('pq fps ajuda no LOD?'),'');
 assert.match(await ask('pq lod e embedding ajudam no fps?'),/Não encontrei uma ligação/);
 assert.equal(await session()('publique o jogo e aumente o FPS com LOD'),'');
});
test('CP26 · respeita negações, incerteza e condições bloqueadas',async()=>{
 const ask=session();
 assert.equal(await ask('não trabalhei das 8h às 17h'),'');
 assert.match(await ask('trabalhei das 8h às 17h ou 18h'),/um turno/);
 assert.doesNotMatch(await ask('Se tenho chave e tenho energia, entro. Não tenho chave. Entro?'),/Você confirma/);
});
