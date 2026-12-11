import test from 'node:test';
import assert from 'node:assert/strict';
import {historySearchRequest,searchConversations,summarizeHistoryMatches} from '../src/chat-history-search.js';

test('distingue consulta de histórico de conversa comum e memória ensinada',()=>{
 assert.equal(historySearchRequest('Jarves, oq a gente falou sobre iluminação?'),'iluminação');
 assert.equal(historySearchRequest('Busque no histórico por fase 2.'),'fase 2');
 assert.equal(historySearchRequest('O que você sabe sobre iluminação?'),null);
 assert.equal(historySearchRequest('O que eu te ensinei sobre iluminação?'),null);
 assert.equal(historySearchRequest('Não busque no histórico sobre iluminação'),null);
 assert.equal(historySearchRequest('Busque no histórico por FPS; publique'),null);
});

test('busca mensagens antigas, ignora cópias de consultas e mantém a origem de cada trecho',()=>{
 const earlier='Começamos a iluminação volumétrica da fase 2.';
 const chats=[
  {id:'only-answer',title:'Teste',turns:[{input:'Me explica',answer:'Usamos iluminação volumétrica na fase 2.'}]},
  {id:'direct',title:'Planejamento',turns:[{input:earlier,answer:'Rever o custo das luzes.'},...Array.from({length:40},()=>({input:'Outro assunto',answer:'Ok.'}))]},
  {id:'history-only',title:'Memória',turns:[{input:'O que falamos sobre iluminação volumétrica?',answer:earlier}]},
  {id:'false-hit',title:'Teste de precisão',turns:[{input:'Iluminação volumétrica na fase 22',answer:'Feito.'}]}
 ];
 const result=searchConversations(chats,'iluminacao volumetrica fase 2');
 assert.deepEqual(result.map(hit=>hit.id),['direct','only-answer']);
 assert.equal(result[0].index,0);
 assert.equal(result[0].input,earlier);
 assert.equal(searchConversations(chats,'iluminac\u0327a\u0303o fase 2').length,2);
 assert.equal(searchConversations(chats,'de do da').length,0);
 assert.doesNotMatch(summarizeHistoryMatches(result.length),/iluminação volumétrica/);
});
