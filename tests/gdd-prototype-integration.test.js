import test from 'node:test';import assert from 'node:assert/strict';
import vm from 'node:vm';
import {planPrototype,generatePrototype} from '../src/prototype-generator.js';
import {prepareAttachment,executeAttachment} from '../src/chat-attachments.js';
const gdd=genre=>'Título: Teste\nGênero: '+genre+'\nFases: 1\nObjetivo: 6\nDificuldade: 2\nSemente: 42';
const config=[{kind:'health',parameter:150},{kind:'inventory',parameter:2},{kind:'cooldown',parameter:800},{kind:'lod',parameter:50}];
// Evaluate only trusted generated code, not any executable content from the GDD.
// Stop before browser boot and exercise the exact embedded constructors and engine.
function embedded(genre,components=config){
 const source=gdd(genre),p=planPrototype(source,{components}),r=generatePrototype(source,p,{approved:true,components});
 const end=r.script.lastIndexOf('\n(function bootGame');assert.ok(end>0);
 const g=vm.runInNewContext(r.script.slice(0,end)+'\ncreateGame(spec,runtimeComponents);');return {g,p,r};
}
test('GDD protótipo usa vida máxima real e dano por colisão',()=>{
 const {g,p}=embedded('coleta');
 assert.equal(g.state.hp,150);assert.equal(g.state.hitDamage,50);
 g.state.objects=[{kind:'enemy',x:g.state.player.x,y:g.state.player.y,r:12,vx:0}];
 // Enemy clamps to x>=110, so place player at x=150.
 g.state.player.x=150;g.state.objects[0].x=150;
 g.step(.01);assert.equal(g.state.hp,100);g.step(.01);assert.equal(g.state.hp,100);
 assert.ok(p.integration.integrated.some(x=>x.kind==='health'));
});
test('GDD inventário limita coleta e exige depósito para progresso',()=>{
 const {g,p}=embedded('coleta');
 const s=g.state;s.objects=Array.from({length:3},()=>({kind:'gem',x:150,y:180,r:8}));s.player.x=150;
 g.step(.01);assert.equal(s.carried,2);assert.equal(s.objects.length,1);assert.equal(s.progress,0);
 s.player.x=64;g.step(.01,{fire:true});assert.equal(s.carried,0);assert.equal(s.progress,2);assert.equal(s.score,20);
 assert.ok(p.integration.separate.some(x=>x.kind==='cooldown'));
});
test('GDD sobrevivência usa intervalo de recarga e preserva incompatíveis separados',()=>{
 const {g,p}=embedded('sobrevivência');
 g.state.spawn=100;g.state.objects=[{kind:'enemy',x:600,y:180,r:11}];
 g.step(.01,{fire:true});assert.equal(g.state.cooldownMs,800);
 for(let i=0;i<7;i++)g.step(.1,{fire:true});assert.ok(g.state.cooldownMs<=101&&g.state.cooldownMs>=99);
 g.step(.1,{fire:true});assert.equal(g.state.cooldownMs,800);
 assert.ok(p.integration.separate.some(x=>x.kind==='inventory'));
});
test('GDD plano de integração não aceita mudança de parâmetro e mantém protótipo antigo',()=>{
 const raw=gdd('coleta'),p=planPrototype(raw,{components:config});
 assert.throws(()=>generatePrototype(raw,p,{approved:true,components:[{kind:'health',parameter:151}]}));
 assert.equal(embedded('coleta',[]).g.state.lives,3);
 assert.equal(embedded('coleta',[]).g.state.hp,undefined);
});
test('GDD anexo entrega HTML com classes embutidas e manifesto de integração',async()=>{
 const f=new File([gdd('coleta')+'\nVida máxima: 150\nInventário: 2 itens\nLOD: 50 metros'],'GDD.md',{lastModified:123}),q='Analise e crie o jogo';
 const p=await prepareAttachment(f,q);assert.equal(p.plan.prototype.integration.integrated.length,2);
 const r=await executeAttachment(f,q,p,{approved:true});
 const html=await r.outputs.find(x=>x.name==='index.html').blob.text();
 assert.match(html,/class RuntimeHealth/);assert.match(html,/class RuntimeInventory/);assert.match(r.summary,/Sistemas ativos: health, inventory/);
 assert.equal(r.outputs.find(x=>x.name==='jarvis-prototype.json').report.plan.integration.separate[0].kind,'lod');
});