import test from 'node:test';import assert from 'node:assert/strict';
import {reviewEvidence} from '../src/evidence-review.js';
import {composeContextual} from '../src/response-composer.js';
import {reasonPath,reviewReasoningPath,parseReasoningSchool,answerReasoningSchool} from '../src/reasoning-school.js';
const fact=text=>({text,source:'Fato ensinado'});
test('contradições fora da seleção de busca são identificadas e não viram blocos de conhecimento',()=>{
 const opts={facts:[fact('LOD ativo')],memoryFacts:['GPU rápida','não: LOD ativo']},before=JSON.stringify(opts);
 const r=composeContextual('LOD',opts);assert.equal(r.review.status,'divergente');assert.equal(r.review.blockedFacts,1);assert.match(r.text,/não assumo qual afirmação/);assert.ok(!r.text.includes('Fato ensinado (não confirmado)'));assert.equal(JSON.stringify(opts),before);
 assert.equal(composeContextual('LOD',{facts:[fact('não LOD ativo')],memoryFacts:['LOD ativo']}).review.blockedFacts,1);
});
test('revisão não inventa contradições por assunto próximo nem trata regras como fatos',()=>{
 const a=reviewEvidence({facts:[fact('LOD ativo')],memoryFacts:['GPU lenta','não GPU lenta']});assert.equal(a.conflicts.length,0);
 const b=reviewEvidence({facts:[{text:'LOD ativo',source:'Regra ensinada'},fact('não LOD ativo')]});assert.equal(b.conflicts.length,0);
 assert.equal(reviewEvidence().status,'insuficiente');
 assert.equal(reviewEvidence({technical:[{score:101}]}).status,'referência local');
 assert.equal(reviewEvidence({documents:[{text:'LOD'}]}).status,'material relacionado');
});
test('divergências e estados dos projetos preservam escopo declarado',()=>{
 const r=reviewEvidence({project:{rows:[{conflict:true,record:{state:'observado'}},{record:{state:'planejado'}},{record:{state:'verificado pelo usuário'}}]}});
 assert.equal(r.status,'divergente');assert.equal(r.projectConflicts,1);assert.equal(r.projectUnconfirmed,1);
});
test('autocrítica verifica integridade e direção de relações antes da resposta',()=>{
 const p=reasonPath('instancing','fps');assert.equal(reviewReasoningPath(p,'instancing','fps'),true);
 assert.equal(reviewReasoningPath(p,'fps','instancing'),false);
 const altered=JSON.parse(JSON.stringify(p));altered.edges[0].claim='FPS garantido';assert.equal(reviewReasoningPath(altered,'instancing','fps'),false);
 const missing=JSON.parse(JSON.stringify(p));delete missing.edges[0].condition;assert.equal(reviewReasoningPath(missing,'instancing','fps'),false);
 const answer=answerReasoningSchool(parseReasoningSchool('Como InstancedMesh afeta FPS?'));assert.match(answer.text,/Condição:/);assert.match(answer.text,/Como verificar:/);
});
