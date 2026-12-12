import test from 'node:test';import assert from 'node:assert/strict';
import {hypotheses,investigate,priorExperiences,investigationRequest,formatInvestigation,patchInvestigationContext} from '../src/investigation.js';
const base={symptom:'desempenho',problem:'queda fps'};
test('CP67 hipóteses e testes distintos, sem resultado inventado',()=>{const r=investigate(base);assert.equal(r.rows.length,3);assert.ok(r.rows.every(h=>h.state==='sem evidência conclusiva'&&h.unresolved===2));assert.equal(new Set(hypotheses('desempenho').flatMap(h=>h.tests.map(t=>t.id))).size,6);});
test('CP67 exige evidência para resultado declarado',()=>{assert.throws(()=>investigate({...base,observations:{'gpu-res':{status:'apoia',evidence:''}}}));const r=investigate({...base,observations:{'gpu-res':{status:'apoia',evidence:'20 ms para 12 ms'}}});assert.equal(r.rows[0].state,'apoio preliminar');assert.equal(r.rows[0].unresolved,1);});
test('CP67 mantém evidência contraditória e inconclusiva',()=>{const r=investigate({...base,observations:{'gpu-res':{status:'apoia',evidence:'ganho'},'gpu-time':{status:'enfraquece',evidence:'CPU domina'},'cpu-time':{status:'inconclusivo',evidence:'medição instável'}}});assert.equal(r.rows[0].state,'evidência mista');assert.equal(r.rows[1].unresolved,2);assert.match(formatInvestigation(r),/não causas comprovadas/);});
test('CP67 valida categoria e teste',()=>{assert.throws(()=>investigate({...base,symptom:'outro'}));assert.throws(()=>investigate({...base,observations:{'net-log':{status:'apoia',evidence:'x'}}}));assert.throws(()=>investigate({...base,observations:{'gpu-res':{status:'certeza',evidence:'x'}}}));});
test('CP67 escopo e revisão de experiências anteriores',()=>{const row={id:'a',project:null,problem:'queda fps',attempt:'LOD',evidence:'teste',revision:'r1',outcome:'falhou',at:'2026-12-10T00:00:00Z'};const storage={getItem:k=>k==='jarvis-lessons-v1'?JSON.stringify({version:1,entries:[row,{...row,id:'b',project:'p1'}]}):k==='jarvis-project-memory-v1'?JSON.stringify({version:1,active:'p1',projects:[{id:'p1',name:'Jogo',description:'',repository:'',records:[]}]}):null};assert.equal(priorExperiences(storage,'geral','queda fps','r2').length,1);assert.equal(priorExperiences(storage,'projeto','queda fps','r1')[0].sameRevision,true);assert.equal(priorExperiences(storage,'geral','queda fps','r2')[0].sameRevision,false);});
test('CP67 comando explícito e categorias',()=>{assert.deepEqual(investigationRequest('investigar do projeto: graficos: tela verde'),{scope:'projeto',symptom:'gráficos',problem:'tela verde'});assert.equal(investigationRequest('corrija o bug'),null);});
test('CP67 hipótese não se torna causa por contagem',()=>{const r=investigate({...base,observations:{'gpu-res':{status:'apoia',evidence:'a'},'gpu-time':{status:'apoia',evidence:'b'}}});assert.equal(r.rows[0].state,'apoio preliminar');assert.match(r.warning,/não causas comprovadas/);});

test('contexto de patch preserva escopo e revisão sem afirmar causalidade',()=>{
 const report={...investigate({...base,revision:'r5'}),prior:[]},before=JSON.stringify(report);
 const context=patchInvestigationContext(report,'projeto','jogo-a','game.js');
 assert.equal(context.project,'jogo-a');assert.equal(context.revision,'r5');assert.equal(context.problem,'queda fps');assert.equal(context.fileName,'game.js');assert.ok(context.hypotheses.every(h=>h.state==='sem evidência conclusiva'));assert.match(context.warning,/não comprova/);assert.equal(JSON.stringify(report),before);
});
test('contexto de patch recusa escopo inconsistente e arquivo incompatível',()=>{
 const report={...investigate(base),prior:[]};
 for(const args of [['geral','jogo-a','game.js'],['projeto',null,'game.js'],['geral',null,'../game.js'],['geral',null,'game.exe']])assert.throws(()=>patchInvestigationContext(report,...args));
 assert.throws(()=>patchInvestigationContext(null,'geral',null,'game.js'));
});
