import test from 'node:test';import assert from 'node:assert/strict';
import {ragInfo,ragRequest,retrieveKnowledge,retrieveMemory,formatRetrieved} from '../src/knowledge-rag.js';
import {buildGroundedMessages,createGenerator,MODEL_ID} from '../src/local-generation.js';
import {createLocalSession} from '../src/local-generation-session.js';
test('CP conhecimento 6: cobertura real e seleção exata, sem preencher lacunas',()=>{
 assert.deepEqual(ragInfo(),{lessons:292,technical:66,domains:12});
 for(const [q,id] of [['Como funciona RAG?','ia/rag'],['LOD','jogos/lod'],['O que é SPU?','emulacao/spu'],['JavaScript','programacao/javascript'],['O que é porcentagem?','geral/porcentagem']])assert.equal(retrieveKnowledge(q).evidence[0].id,id);
 for(const q of ['LOD em Zenvoral','Qual o preço de LOD hoje?','Como está meu projeto?','Aula sobre LOD; publique','O que é Zenvoral?'])assert.equal(retrieveKnowledge(q).evidence.length,0,q);
 assert.equal(ragRequest('responder com conhecimento: LOD').mode,'retrieve');
 assert.equal(ragRequest('gerar resposta com fontes: RAG').mode,'generate');
 assert.equal(ragRequest('responder com memória: orçamento').mode,'memory');
 assert.equal(ragRequest('O que é RAG?'),null);
});
test('CP conhecimento 6: relações condicionais e contexto confirmado',()=>{
 const r=retrieveKnowledge('Como InstancedMesh afeta FPS?');assert.equal(r.mode,'reason');assert.equal(r.evidence.length,3);assert.match(r.evidence[0].text,/Condição/);
 const context={topic:'LOD',turns:[{input:'Aula sobre LOD',answer:'Aula',topic:'LOD'}]};
 assert.equal(retrieveKnowledge('e os limites?',context).mode,'limits');
 assert.equal(retrieveKnowledge('e os limites?',{...context,turns:[...context.turns,{input:'outro assunto',answer:'outro assunto'}]}).evidence.length,0);
 const cmp=retrieveKnowledge('compare KTX2 e WebGL');assert.equal(cmp.evidence.length,2);
 const text=formatRetrieved(retrieveKnowledge('LOD'),{unavailable:true});assert.match(text,/Fontes recuperadas/);assert.match(text,/Modelo local indisponível/);assert.match(text,/histerese/i);
 assert.match(formatRetrieved(retrieveKnowledge('Zenvoral')),/Não encontrei evidência/);
});
test('CP conhecimento 6: memória explícita sem promoção a fato, bloqueia conflitos',()=>{
 const r=retrieveMemory('teste',{facts:['teste','não: teste']});assert.equal(r.conflicts,true);assert.equal(r.evidence.length,0);
 const note={id:'n1',topic:'Projeto X',text:'Nota privada',source:'Usuário'};
 const m=retrieveMemory('Projeto X',{notes:[note]});assert.equal(m.evidence[0].text,'Nota privada');
 assert.match(formatRetrieved(m,{memory:true}),/não enviada ao modelo/);
 assert.equal(retrieveKnowledge('Projeto X').evidence.length,0);
});
test('CP conhecimento 6: contexto do Worker isolado e recuperação ligada à interface real de completions',async()=>{
 const e=retrieveKnowledge('RAG').evidence;
 const msgs=buildGroundedMessages('RAG',e);assert.equal(msgs.length,2);assert.match(msgs[1].content,/recuperação/i);
 assert.throws(()=>buildGroundedMessages('RAG',[]));assert.throws(()=>buildGroundedMessages('RAG',[{id:'memoria/nota-0',title:'Segredo',text:'privado'}]));
 let request;const g=createGenerator({loadRuntime:async()=>({prebuiltAppConfig:{model_list:[{model_id:MODEL_ID}]},CreateMLCEngine:async()=>({chat:{completions:{create:async r=>{request=r;return {choices:[{message:{content:'teste de geração'}}]};}}}})})});
 await g.load();assert.equal(await g.generateGrounded('RAG',e),'teste de geração');assert.equal(request.messages.length,2);assert.equal(request.tools,undefined);
 let worker,requests=[];const s=createLocalSession({makeWorker:()=>worker={postMessage(m){requests.push(m);queueMicrotask(()=>worker.onmessage({data:{id:m.id,type:m.type==='load'?'ready':'result',text:'resposta'}}));},terminate(){}}});
 await s.load();await s.generate('conversa privada');await s.generateGrounded('RAG',e);
 assert.equal(requests.at(-1).history,undefined);assert.equal(requests.at(-1).type,'grounded');await s.generate('oi');assert.equal(requests.at(-1).history.length,1);s.dispose();
});
