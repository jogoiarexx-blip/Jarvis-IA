import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeProgrammingRequest as plan,programmingRequest} from '../src/programming-planner.js';
import {trackingDraft,describeScope} from '../src/programming-scope.js';
import {formatTaskDraft,parseTaskDraft,validatePlan} from '../src/dynamic-plan.js';
import {classifyChatToolCommand} from '../src/chat-tool-commands.js';

test('CP21 separa ações e preserva negativas, meta e critérios de validação',()=>{
 const p=plan('Otimizar FPS em Three.js para Android com meta de 60 FPS, melhorar texturas sem perder qualidade e depois testar no celular, sem publicar');
 assert.deepEqual(p.questions,[]);
 assert.deepEqual(p.restrictions,['L1-3','L1-5']);
 assert.equal(p.release,'excluída');
 assert.equal(p.targets[0].value,60);
 assert.equal(p.steps.filter(s=>s.id.startsWith('task-')).length,2);
 assert.ok(!p.steps.some(s=>s.id==='release'));
 assert.match(describeScope(p),/sem perder qualidade/);
});
test('CP21 não transforma medição inicial em meta e identifica limites opostos',()=>{
 const p=plan('Otimizar jogo WebGL no Android. Hoje roda a 24 FPS. Meta de 60 FPS');
 assert.deepEqual(p.targets.map(x=>x.value),[60]);
 assert.equal(p.conflicts.length,0);
 assert.equal(plan('mínimo de 60 FPS e no máximo 30 FPS').conflicts[0].subject,'metric-fps');
 assert.equal(plan('no mínimo 30 FPS, no máximo 60 FPS').conflicts.length,0);
 assert.equal(plan('meta de 16,67 ms').targets[0].value,16.67);
});
test('CP21 não escolhe linguagem nem publicação em conflito',()=>{
 const p=plan('Usar Rust e não usar Rust. Testar e publicar, mas não publicar');
 assert.ok(p.conflicts.some(c=>c.subject==='native-rust'));
 assert.ok(p.conflicts.some(c=>c.subject==='publish'));
 assert.ok(!p.steps.some(s=>s.title==='Usar Rust'||s.id==='release'));
 assert.ok(plan('Rust ou Java para Android').conflicts.some(c=>c.subject==='technology'));
 assert.equal(plan('Otimizar FPS; sem usar Rust').steps.some(s=>s.title.includes('Rust')),false);
});
test('CP21 mantém formato de tarefas, dependências e revisão',()=>{
 const p=plan('Corrigir o HUD | GPS no Android com Godot ao abrir o mapa; testar; publicar');
 const draft=trackingDraft(p),tasks=parseTaskDraft(formatTaskDraft(draft.tasks));
 assert.deepEqual(tasks,draft.tasks);
 assert.equal(tasks.at(-1).id,'release');
 assert.ok(validatePlan({version:1,goal:draft.goal,project:null,revision:'',tasks,events:[]}));
 assert.equal(p.policy,'REVIEW_ONLY');
 assert.throws(()=>trackingDraft(plan('Melhorar HUD;'.repeat(31))));
});
test('CP21 reconhece pedidos diretos e complementos explícitos',()=>{
 for(const q of ['Planeje o desenvolvimento de um jogo','Divida em etapas a implementação do HUD','Completar plano de programação: Android']){
  assert.equal(classifyChatToolCommand(q),'programming');
  assert.ok(programmingRequest(q).text);
 }
 assert.equal(programmingRequest('Completar plano de programação: Android').append,true);
 for(const q of ['Não planeje o desenvolvimento de um jogo','Proxima','Crie um jogo','Como planejar programação?'])assert.equal(programmingRequest(q),null);
});
test('CP21 conserva as duas versões em revisão sem incluir implementação contraditória',()=>{
 const p=plan('Usar Rust; não usar Rust; implementar HUD no Android');
 assert.ok(!p.phases.some(s=>s.id==='plan-native-rust'));
 const tracking=trackingDraft(p);
 for(const text of ['Usar Rust','não usar Rust'])assert.ok(tracking.tasks.some(t=>t.title==='Revisar · '+text));
 assert.ok(tracking.tasks.find(t=>t.id==='baseline').deps.length>=2);
});
test('CP21 desconsidera instruções citadas e preserva a meta quantitativa no acompanhamento',()=>{
 const p=plan('Otimizar FPS em Three.js para Android, meta de 60 FPS\n> publicar o jogo\n~~~\nUsar Rust\n~~~');
 assert.equal(p.excludedLines,4);
 assert.equal(p.release,'não solicitada');
 assert.ok(trackingDraft(p).tasks.some(t=>t.title.includes('60 FPS')));
 assert.ok(!p.subjects.some(t=>t.id==='native-rust'));
});
