import test from 'node:test';import assert from 'node:assert/strict';
import {analyzeGdd,draftGddPlan,formatGdd,formatGddDetailed,draftGddRoadmap,formatGddRoadmap,draftGddTracking} from '../src/gdd-understanding.js';
import {parseTaskDraft,makePlan,planStatus,recordPlanEvent} from '../src/dynamic-plan.js';
const example='# Jogo\n## Gameplay\n- Andar e correr\n- Não permitir salto\n## Economia\n- Dinheiro e inventário\n## Desempenho\n- Meta de 30 FPS em hardware fraco\n## Multiplayer\n- Opcional: cooperativo';
test('CP76 extrai requisitos com rastreabilidade e categorias',()=>{const r=analyzeGdd(example);assert.equal(r.title,'Jogo');assert.equal(r.rows[0].id,'GDD-L3');assert.ok(r.rows[0].categories.includes('gameplay'));assert.ok(r.coverage.find(c=>c.id==='tech').count);assert.ok(r.coverage.find(c=>c.id==='qa').status.includes('não localizado'));});
test('CP76 preserva negações e opcionais sem convertê-los em promessa',()=>{const r=analyzeGdd(example);assert.match(r.rows[1].text,/Não permitir/);assert.ok(r.rows[1].flags.includes('restrição ou negação a revisar'));assert.ok(r.rows.at(-1).flags.includes('opcional ou indefinido'));assert.ok(r.rows.every(x=>x.status==='a revisar'));});
test('CP76 ignora blocos de código e citações, sem herdar título pai como categoria',()=>{const r=analyzeGdd('# Mundo\n## Controles\n- Pular\n```js\n- multiplayer\n```\n> economia');assert.equal(r.rows.length,1);assert.deepEqual(r.rows[0].categories,['gameplay']);assert.ok(r.skipped>=4);});
test('CP76 relatório de cobertura parcial explícita',()=>{const r=analyzeGdd('- '+ 'x'.repeat(601)+'\n'+'- teste\n'.repeat(180));assert.equal(r.rows.length,180);assert.equal(r.total,181);assert.equal(r.truncated,true);assert.match(formatGdd(r),/Cobertura parcial/);});
test('CP76 rascunho compatível com planejamento, não persistido',()=>{const r=analyzeGdd(example,{revision:'v1'}),p=draftGddPlan(r,['GDD-L3','GDD-L6']);assert.equal(p.revision,'v1');assert.deepEqual(parseTaskDraft(p.draft),p.tasks);assert.equal(makePlan(p,true).events.length,0);assert.deepEqual(p.tasks.at(-1).deps,['GDD-L3','GDD-L6']);assert.equal(p.references[0].line,3);});
test('CP76 seleção explícita, referências únicas e válidas',()=>{const r=analyzeGdd(example);assert.throws(()=>draftGddPlan(r,[]));assert.throws(()=>draftGddPlan(r,['GDD-L3','GDD-L3']));assert.throws(()=>draftGddPlan(r,['x']));});
test('CP76 texto simples e títulos sem conteúdo não contam como requisito',()=>{const r=analyzeGdd('# Gameplay\n## Economia\n');assert.equal(r.rows.length,0);assert.ok(r.coverage.every(x=>x.count===0));assert.throws(()=>analyzeGdd(''));assert.throws(()=>analyzeGdd('x'.repeat(100001)));});
test('CP76 barras verticais em trechos não quebram formato CP69',()=>{const r=analyzeGdd('- A | B');const p=draftGddPlan(r,['GDD-L1']);assert.deepEqual(parseTaskDraft(p.draft),p.tasks);});

test('GDD longo examina temas e restrições após as primeiras 180 linhas',()=>{
 const source='# Jogo\n## Gameplay\n'+'- Andar e correr\n'.repeat(400)+'## Multiplayer\n- Não permitir modo online\n## Desempenho\n- Meta de 30 FPS\n## Economia\n- Inventário e dinheiro';
 const r=analyzeGdd(source);
 assert.equal(r.total,403);assert.equal(r.scan.examined,403);assert.equal(r.coverage.find(x=>x.id==='gameplay').count,400);assert.equal(r.coverage.find(x=>x.id==='network').count,1);assert.equal(r.scan.flagged,1);assert.ok(r.rows.some(x=>x.text==='Não permitir modo online'));assert.ok(r.rows.some(x=>x.text==='Inventário e dinheiro'));assert.ok(r.rows.length<=180);assert.ok(r.scan.sections.some(x=>x.section.includes('Economia')));assert.equal(r.truncated,true);
 assert.match(formatGdd(r),/Trechos examinados: 403/);
});
test('GDD amostra mantém ordem, IDs únicos e referências selecionáveis',()=>{
 const r=analyzeGdd('# Jogo\n'+Array.from({length:350},(_,i)=>'## Seção '+i+'\n- Combate '+i).join('\n'));
 assert.equal(r.scan.examined,350);assert.equal(r.scan.sections.length,120);assert.equal(r.scan.omittedSectionRows,230);assert.equal(r.coverage.find(x=>x.id==='gameplay').count,350);assert.ok(r.coverage.find(x=>x.id==='gameplay').refsTruncated);assert.equal(new Set(r.rows.map(x=>x.id)).size,r.rows.length);assert.ok(r.rows.every((x,i)=>i===0||x.line>r.rows[i-1].line));assert.ok(r.rows.at(-1).text.includes('349'));assert.equal(draftGddPlan(r,[r.rows.at(-1).id]).references[0].line,r.rows.at(-1).line);
});
test('GDD varredura não contabiliza código e citações tardias como requisitos',()=>{
 const r=analyzeGdd('- Gameplay\n'.repeat(200)+'\n```js\n- Multiplayer\n```\n> Economia\n## Testes\n- Opcional: teste controlado');
 assert.equal(r.scan.examined,201);assert.equal(r.coverage.find(x=>x.id==='network').count,0);assert.equal(r.coverage.find(x=>x.id==='progress').count,0);assert.equal(r.scan.flagged,1);
});

test('GDD TXT detalhado preserva referências, restrições e limites explícitos',()=>{
 const source='# Jogo\n## Gameplay\n'+'- Andar e correr\n'.repeat(400)+'## Multiplayer\n- Não permitir modo online';
 const r=analyzeGdd(source),report=formatGddDetailed(r),late=r.rows.at(-1);
 assert.match(report,/SEÇÕES EXAMINADAS/);assert.ok(report.includes(late.id+' | linha '+late.line));assert.match(report,/Não permitir modo online/);assert.match(report,/restrição ou negação a revisar/);assert.ok(report.includes('Trechos não exibidos: '+(r.total-r.rows.length)));assert.equal((report.match(/GDD-L\d+ \| linha /g)||[]).length,r.rows.length);assert.match(report,/Estado: a revisar/);
});

test('roadmap GDD agrupa a amostra sem duplicar referências e mantém dependências revisáveis',()=>{
 const r=analyzeGdd('# Jogo\n## Gameplay\n- Combate e dinheiro\n- Não permitir salto\n## Extra\n- xyz\n## Testes\n- Opcional: validar controle');
 const p=draftGddRoadmap(r),refs=p.checkpoints.flatMap(c=>c.references);
 assert.deepEqual(refs.map(x=>x.id).sort(),r.rows.map(x=>x.id).sort());
 assert.equal(p.checkpoints[0].theme,'review');assert.equal(p.checkpoints.at(-1).theme,'integration');
 assert.ok(p.checkpoints.some(c=>c.theme==='unclassified'));
 assert.ok(refs.find(x=>x.text.includes('dinheiro')).categories.includes('progress'));
 assert.ok(refs.find(x=>x.text.includes('Não permitir')).flags.length);
 for(const [i,c] of p.checkpoints.entries()){assert.ok(c.deps.every(d=>p.checkpoints.slice(0,i).some(x=>x.id===d)));assert.equal(c.status,'proposto');assert.ok(c.criteria.length);}
 assert.match(formatGddRoadmap(p),/prioridade proposta/);
});
test('roadmap GDD não confunde amostra com cobertura total e aceita relatório sem trechos',()=>{
 const r=analyzeGdd('- Combate\n'.repeat(400)),p=draftGddRoadmap(r);
 assert.equal(p.examined,400);assert.equal(p.assigned,r.rows.length);assert.equal(p.omitted,400-r.rows.length);assert.match(formatGddRoadmap(p),/não detalhados: 220/);
 assert.equal(draftGddRoadmap(analyzeGdd('# Jogo')).checkpoints.length,2);
});

test('roadmap conecta ao plano supervisionado, bloqueia dependências e registra falha e reteste',()=>{
 const r=analyzeGdd('# Jogo\n## Gameplay\n- Combate'),d=draftGddTracking(draftGddRoadmap(r));
 assert.deepEqual(parseTaskDraft(d.draft),d.tasks);
 assert.throws(()=>makePlan(d,false));
 let p=makePlan(d,true);const [first,next]=p.tasks;
 const event=(task,action,reason='Evidência declarada')=>({task,action,reason,at:'2026-01-01T00:00:00.000Z'});
 assert.throws(()=>recordPlanEvent(p,event(next.id,'iniciar'),true));
 assert.throws(()=>recordPlanEvent(p,event(first.id,'iniciar'),false));
 p=recordPlanEvent(p,event(first.id,'iniciar'),true);
 p=recordPlanEvent(p,event(first.id,'falhar','Teste falhou'),true);
 assert.equal(planStatus(p).failed,1);assert.equal(planStatus(p).rows[1].status,'bloqueada por falha');
 for(const action of ['tentar novamente','iniciar','concluir'])p=recordPlanEvent(p,event(first.id,action),true);
 assert.deepEqual(planStatus(p).ready,[next.id]);assert.equal(planStatus(p).completed,1);
 assert.equal(p.events.length,5);assert.equal(p.events[1].reason,'Teste falhou');
});
