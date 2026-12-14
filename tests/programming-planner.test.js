import test from 'node:test';import assert from 'node:assert/strict';
import {analyzeProgrammingRequest as analyze,exportProgrammingDraft,programmingRequest} from '../src/programming-planner.js';
test('planner: traceable multiple requirements, constraints and unclassified text',()=>{
 const p=analyze('Otimizar FPS para 30 FPS na GTX 1050;\nPreservar texturas e materiais\nCorrigir bots e missões\nSem publicar na main\nZenvoral');
 assert.equal(p.policy,'REVIEW_ONLY');assert.equal(p.clauses.length,5);assert.equal(p.clauses[0].metrics[0].mention,'30 fps');
 assert.equal(p.clauses[1].status,'revisar');assert.equal(p.clauses[3].status,'revisar');assert.equal(p.unclassified.length,1);
 assert.ok(p.subjects.every(s=>s.status==='não iniciado'));assert.ok(p.phases.some(x=>x.id==='publish-review'));assert.ok(p.subjects.some(x=>x.id==='gameplay'));
});
test('planner: conflicting scopes and alternative technology never auto-select',()=>{
 const p=analyze('Usar Rust; não usar Rust; talvez C++ ou Java\nWindows x64 ou ARM');
 assert.ok(p.conflicts.some(c=>c.subject==='native-rust'));assert.ok(p.conflicts.some(c=>c.subject==='technology'));assert.ok(p.clauses.at(-1).flags.includes('condição ou alternativa a esclarecer'));
 assert.ok(p.subjects.some(s=>s.id==='platform-arm'));
});
test('planner: code and quoted lines excluded, no hidden command execution',()=>{
 const p=analyze('Melhorar HUD\n'+String.fromCharCode(96).repeat(3)+'js\npublicar main\n'+String.fromCharCode(96).repeat(3)+'\n> publicar main');
 assert.equal(p.excludedLines,4);assert.equal(p.clauses.length,1);assert.ok(!p.subjects.some(s=>s.id==='publish'));
 assert.throws(()=>analyze('x\n~~~\npublicar'));
});
test('planner: deterministic dependencies and approval bound to original request',()=>{
 const q='Corrigir bugs; testar FPS; publicar main',p=analyze(q),seen=new Set();
 for(const phase of p.phases){assert.ok(phase.dependsOn.every(id=>seen.has(id)));seen.add(phase.id);}
 assert.equal(exportProgrammingDraft(q,p,true).analysis.policy,'REVIEW_ONLY');
 assert.throws(()=>exportProgrammingDraft(q,p,false));assert.throws(()=>exportProgrammingDraft(q+'; criar jogo',p,true));
 assert.throws(()=>exportProgrammingDraft(q,{...p,policy:'EXECUTE'},true));
 assert.deepEqual(analyze(q),p);
});
test('planner: rejects invalid and oversized requests; explicit chat routing',()=>{
 assert.throws(()=>analyze(' '));assert.throws(()=>analyze('x'.repeat(12001)));assert.throws(()=>analyze(Array(121).fill('HUD').join('\n')));
 assert.equal(programmingRequest('Crie um jogo'),null);assert.equal(programmingRequest('Planejar programação').text,'');
 assert.equal(programmingRequest('Planejar programação: Melhorar HUD; sem publicar').text,'Melhorar HUD; sem publicar');
 assert.equal(programmingRequest('Não planejar programação'),null);
});
