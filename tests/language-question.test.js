import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLanguageQuestion,answerLanguageQuestion} from '../src/language-question.js';
const parse=s=>parseLanguageQuestion(s);
test('novas formas preservam assunto e finalidade',()=>{
 const cases=[
 ['Qual a utilidade de LOD?','lod','purpose'],
 ['queria entender frustum culling','culling','definition'],
 ['Como eu aplico InstancedMesh?','instancing','practice'],
 ['Que cuidados devo ter com atlas de texturas?','atlas','limits'],
 ['Onde eu encontro documentação de WebGL?','webgl','sources'],
 ['qual a definição de mipmapping','mipmap','definition'],
 ['de que maneira posso usar object pooling','pool','practice']
 ];
 for(const [q,id,mode] of cases){const p=parse(q);assert.ok(p,q);assert.equal(p.parts[0].note.id,id,q);assert.equal(p.parts[0].mode,mode,q);}
});
test('perguntas compostas mantêm modos e referentes explícitos',()=>{
 const p=parse('O que é LOD e quais os limites disso?');assert.deepEqual(p.parts.map(x=>[x.note.id,x.mode]),[['lod','definition'],['lod','limits']]);
 const q=parse('Como posso usar LOD? E quais os riscos de mipmaps?');assert.deepEqual(q.parts.map(x=>[x.note.id,x.mode]),[['lod','practice'],['mipmap','limits']]);
 const result=answerLanguageQuestion(q);assert.match(result.text,/Aplicação prática — LOD/);assert.match(result.text,/Limites e cuidados — Mipmaps/);assert.match(result.text,/biblioteca técnica local/);
});
test('erro de digitação único pede confirmação, nunca responde por suposição',()=>{
 const p=parse('O que significa mipmps?');assert.equal(p.parts[0].note.id,'mipmap');assert.equal(p.parts[0].corrected,true);
 const r=answerLanguageQuestion(p);assert.match(r.text,/Você quis dizer Mipmaps/);assert.equal(r.topic,null);
 assert.equal(parse('O que é KTX3?'),null);assert.equal(parse('O que é GPX?'),null);
});
test('abstenção: comandos, negação, referência solta, assunto desconhecido e partes incompletas',()=>{
 for(const q of ['Qual a utilidade de LOD e publique o jogo?','Qual a utilidade de LOD; delete tudo','não me explique LOD','como eu uso isso','me ajuda a entender um conceito inexistente','O que é LOD e quais os limites de coisa inventada?','O que significa mipmps e como posso usar isso?','Qual a utilidade de LOD e GPU?','tarefa: explique LOD','Qual a utilidade de LOD e faça backup','Qual a utilidade de LOD? E'])assert.equal(parse(q),null,q);
 assert.equal(parse('O que é LOD?'),null); // existing route
});
