import test from 'node:test';import assert from 'node:assert/strict';
import {planGddComponents,generateGddComponents} from '../src/gdd-components.js';
import {prepareAttachment,executeAttachment} from '../src/chat-attachments.js';
const raw='# Jogo\n## Mecânicas\n'+('- Andar e correr\n'.repeat(400))+'## Sistemas\n- Vida máxima do jogador: 150\n- Inventário: capacidade de 24 itens\n- Tempo de recarga: 800 ms\n- Pool de objetos: 64 objetos\n- Distância base do LOD: 50 metros\n- Limite de transições: 1000 transições';
const load=async g=>(await import('data:text/javascript;base64,'+Buffer.from(g.code).toString('base64')))[g.name];
test('GDD extrai seis parâmetros explícitos mesmo depois da amostra inicial',()=>{
 const p=planGddComponents(raw);assert.equal(p.components.length,6);assert.deepEqual(Object.fromEntries(p.components.map(x=>[x.kind,x.parameter])),{health:150,inventory:24,cooldown:800,pool:64,lod:50,state:1000});assert.ok(p.components.every(x=>x.refs[0].line>400));assert.equal(p.unresolved.length,0);
});
test('GDD não inventa valores, rejeita conflitos, contexto opcional e limites inválidos',()=>{
 const p=planGddComponents('# Jogo\n## Sistemas\n- Vida máxima: 150\n- Vida máxima: 80\n- Inventário: 0 itens\n- Não usar LOD\n- O jogador tem uma recarga.\n## Opcional\n- Pool de objetos: 64 objetos');
 assert.equal(p.components.length,0);assert.deepEqual(p.unresolved.map(x=>x.kind),['health','inventory','pool']);
 assert.equal(planGddComponents('- Vida máxima: 100\n- Vida máxima: 100').components[0].count,2);
});
test('GDD gera código funcional confiável somente após aprovação e com plano intacto',async()=>{
 const p=planGddComponents(raw);assert.throws(()=>generateGddComponents(raw,'GDD.md',p));assert.throws(()=>generateGddComponents(raw.replace('150','151'),'GDD.md',p,{approved:true}));
 const r=generateGddComponents(raw,'GDD.md',p,{approved:true});assert.equal(r.generated.length,6);
 const models=Object.fromEntries(await Promise.all(r.generated.map(async g=>[g.kind,await load(g)])));
 const hp=new models.health();assert.equal(hp.max,150);assert.equal(hp.damage(40),110);
 const bag=new models.inventory();assert.equal(bag.add('item',24),true);assert.equal(bag.add('item'),false);
 const cooldown=new models.cooldown();cooldown.start();assert.equal(cooldown.remaining,800);assert.equal(cooldown.tick(800),true);
 const pool=new models.pool(()=>({}));assert.equal(pool.available,64);
 const lod=new models.lod();assert.equal(lod.update(60),1);
 const state=new models.state('idle',[['idle','run']]);assert.equal(state.transition('run'),true);
 assert.ok(r.manifest.components.every(x=>x.syntax.ok&&x.refs.length));
});
test('GDD com gênero não suportado ainda permite exportar componentes independentes',async()=>{
 const f=new File([raw+'\nGênero: plataforma 3D'],'GDD.md',{lastModified:123}),q='Gere componentes do GDD';
 const p=await prepareAttachment(f,q);assert.equal(p.plan.prototype,null);assert.equal(p.plan.componentPlan.components.length,6);
 const r=await executeAttachment(f,q,p,{approved:true});assert.equal(r.outputs.filter(x=>x.name.endsWith('.mjs')).length,6);assert.ok(r.outputs.some(x=>x.name==='jarvis-gdd-components.json'));assert.ok(!r.outputs.some(x=>x.name==='index.html'));assert.match(r.summary,/Não integrados ao jogo/);
});