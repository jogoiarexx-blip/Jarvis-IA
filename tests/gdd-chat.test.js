import test from 'node:test';import assert from 'node:assert/strict';
import {gameConversation,gddRequest} from '../src/gdd-chat.js';
import {prepareAttachment,executeAttachment} from '../src/chat-attachments.js';
const gdd='# Brinquedos vs Pesadelos\nGênero: sobrevivência\n## Gameplay\n'+('- Mecânicas de exploração e combate.\n'.repeat(1200));
const file=(raw=gdd)=>new File([raw],'BRINQUEDOS_VS_PESADELOS_GDD_COMPLETO_v1_0.md',{lastModified:123});
test('relato real: criação natural sem anexo, análise curta e pedido combinado',()=>{
 assert.equal(gameConversation('Vamos criar um jogo'),true);
 assert.equal(gameConversation('Não vamos criar um jogo'),false);
 assert.equal(gameConversation('Vamos criar um jogo e publique'),false);
 assert.equal(gddRequest('Analise').kind,'contextual-analysis');
 assert.deepEqual(gddRequest('Analise e crie o jogo'),{kind:'gdd',create:true,genre:null});
 for(const q of ['Não analise e crie o jogo','Analise e crie o jogo; publique','Analise e crie o jogo ou apague','Analise e crie o jogo depois publique'])assert.equal(gddRequest(q),null);
});
test('GDD longo: analise prepara relatório sem criar jogo',async()=>{
 const f=file();assert.ok(f.size>42000);const p=await prepareAttachment(f,'Analise');assert.equal(p.request.kind,'gdd');assert.equal(p.plan.prototype,null);
 await assert.rejects(()=>executeAttachment(f,'Analise',p));
 const r=await executeAttachment(f,'Analise',p,{approved:true});assert.equal(r.ok,true);assert.equal(r.outputs[0].report.title,'Brinquedos vs Pesadelos');assert.equal(r.outputs[0].report.truncated,true);assert.equal(r.outputs[0].report.scan.examined,1201);assert.match(r.summary,/1201 trechos examinados/);assert.ok(!r.outputs.some(x=>x.name==='index.html'));
});
test('pedido combinado gera relatório, protótipo limitado e GDD original com aprovação',async()=>{
 const f=file(),q='Analise e crie o jogo',p=await prepareAttachment(f,q);
 assert.equal(p.plan.prototype.spec.genre,'sobrevivência');assert.match(p.plan.reason,/Projeção limitada/);
 const r=await executeAttachment(f,q,p,{approved:true});assert.ok(r.ok);assert.ok(r.outputs.some(x=>x.name==='index.html'));assert.equal(await r.outputs.find(x=>x.name==='GDD-original.md').blob.text(),gdd);assert.match(r.summary,/não é o jogo completo/);
 const changed=file(gdd.replace('exploração','navegação'));await assert.rejects(()=>executeAttachment(changed,q,p,{approved:true}),/Plano/);
});
test('gênero não suportado não é inventado; escolha explícita desbloqueia template',async()=>{
 const f=file(gdd.replace('sobrevivência','plataforma 3D com combate')),q='Analise e crie o jogo',p=await prepareAttachment(f,q);
 assert.equal(p.plan.prototype,null);const r=await executeAttachment(f,q,p,{approved:true});assert.match(r.summary,/Criação não executada/);assert.ok(!r.outputs.some(x=>x.name==='index.html'));
 const explicit=await prepareAttachment(f,q+' como coleta');assert.equal(explicit.plan.prototype.spec.genre,'coleta');
});
test('análise genérica de arquivo não GDD mantém fluxo existente',async()=>{
 const f=new File(['const a=1;'],'code.js'),p=await prepareAttachment(f,'Analise');assert.equal(p.request.kind,'workflow');assert.equal(p.request.command,'analisar arquivo');
 await assert.rejects(()=>prepareAttachment(f,'Analise e crie o jogo'),/GDD/);
});

test('análise GDD exporta roadmap revisável sem gerar jogo ou exigir nova autorização',async()=>{
 const f=file(),p=await prepareAttachment(f,'Analise');
 assert.ok(p.plan.roadmap.checkpoints>=2);assert.equal(p.plan.roadmap.assigned,180);
 const result=await executeAttachment(f,'Analise',p,{approved:true}),roadmap=result.outputs.find(x=>x.name==='jarvis-gdd-roadmap.json').report;
 assert.equal(roadmap.omitted,1021);assert.ok(roadmap.checkpoints.every(x=>x.status==='proposto'));
 assert.match(await result.outputs.find(x=>x.name==='GDD-roadmap.txt').blob.text(),/ROADMAP PROPOSTO/);
 assert.ok(!result.outputs.some(x=>x.name==='index.html'));
});
