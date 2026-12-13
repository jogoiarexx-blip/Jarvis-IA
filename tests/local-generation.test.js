import test from 'node:test';import assert from 'node:assert/strict';
import {MODEL_ID,generationRequest,buildMessages,formatGenerated,createGenerator} from '../src/local-generation.js';
import {createLocalSession} from '../src/local-generation-session.js';
test('CP6 explicit mode and bounded messages, never adds tools or persistent memory',()=>{
 assert.equal(generationRequest('O que é LOD?'),null);
 assert.deepEqual(generationRequest('Jarvis, gerar resposta: olá'),{prompt:'olá'});
 assert.throws(()=>buildMessages(''));assert.throws(()=>buildMessages('x'.repeat(1001)));
 assert.throws(()=>buildMessages('oi',[{}, {}, {}]));
 assert.equal(buildMessages('oi').length,2);assert.match(formatGenerated('<script>'),/não verificada/);
});
test('CP6 adapter invokes actual completion interface, using injected runtime only in test',async()=>{
 let loaded=0,request;const g=createGenerator({loadRuntime:async()=>({prebuiltAppConfig:{model_list:[{model_id:MODEL_ID}]},CreateMLCEngine:async id=>{loaded++;assert.equal(id,MODEL_ID);return {chat:{completions:{create:async r=>{request=r;return {choices:[{message:{content:'texto novo'}}]};}}}};}})});
 await assert.rejects(g.generate('oi'));await g.load();assert.equal(await g.generate('oi'),'texto novo');assert.equal(loaded,1);assert.equal(request.max_tokens,192);assert.equal(request.tools,undefined);
 const unavailable=createGenerator({checkGPU:async()=>false,loadRuntime:()=>{throw Error('não deveria carregar');}});await assert.rejects(unavailable.load(),/WebGPU/);
});
test('CP6 session preserves two explicit turns, clears on switch and cancels worker',async()=>{
 let fake,requests=[],terminated=0;
 const session=createLocalSession({makeWorker:()=>fake={postMessage(m){requests.push(m);if(m.type==='load')queueMicrotask(()=>fake.onmessage({data:{id:m.id,type:'ready'}}));else if(m.prompt!=='pending')queueMicrotask(()=>fake.onmessage({data:{id:m.id,type:'result',text:'resposta'}}));},terminate(){terminated++;}}});
 assert.equal(session.state,'idle');await assert.rejects(session.generate('oi'));
 await session.load();for(const p of ['a','b','c','d'])await session.generate(p);
 assert.deepEqual(requests.at(-1).history.map(t=>t.prompt),['b','c']);
 session.resetContext();await session.generate('e');assert.equal(requests.at(-1).history.length,0);
 const p=session.generate('pending');session.dispose('Cancelado');await assert.rejects(p,/Cancelado/);assert.equal(terminated,1);assert.equal(session.state,'idle');
});
