import test from 'node:test';
import assert from 'node:assert/strict';
import {lessonPath,searchLessons} from '../src/lesson-search.js';
import {lessonSteps as ask} from '../src/lesson-steps.js';

for(const [question,concepts] of [
 ['Como reduzir draw calls passo a passo?',/Profiling de jogos → Draw calls → InstancedMesh/],
 ['Jarvis, explique em etapas como transformar meu jogo Java em .exe?',/javac → Empacotamento JAR → jpackage/],
 ['Como evitar o sobreajuste na minha rede neural em etapas?',/Treinamento e dados → Generalização e overfitting → Avaliação/],
 ['Me explica passo a passo como entender ownership em Rust',/Ownership em Rust → Borrowing e referências Rust → Lifetimes/],
 ['Explique em etapas do javac ao jpackage',/Empacotamento JAR/],
 ['Como ir do javac ao jpackage passo a passo?',/Empacotamento JAR/],
 ['Passo a passo de LOD até KTX2',/LOD → Streaming de mundo aberto → KTX2/]
])test(question,()=>{
 const result=ask(question);
 assert.match(result.topic,concepts);
 assert.match(result.text,/Como conferir/);
 assert.equal(result.text.match(/https:\/\//g).length,3);
});

test('Verifica todas as ligações e não mistura IDs locais',()=>{
 const find=q=>searchLessons(q)[0].lesson;
 const path=lessonPath(find('LOD'),find('KTX2'));
 assert.ok(path.length<=4);
 for(const [i,x] of path.slice(1).entries())assert.ok(x.related.includes(path[i].id)||path[i].related.includes(x.id));
 const a=find('colisão'),b=find('colisão Java');
 assert.equal(a.id,b.id);
 assert.equal(lessonPath(a,b),null);
 assert.equal(lessonPath(a,{...a}),null);
 assert.equal(lessonPath(a,a),null);
});
test('Pede esclarecimento onde faltam aulas ou relações',()=>{
 assert.match(ask('Passo a passo de game loop até LOD').text,/Qual aula/);
 assert.match(ask('Em etapas de Zenvoral até Java').text,/Não encontrei a aula/);
 assert.match(ask('Em etapas de LOD até ownership').text,/Não encontrei uma ligação/);
 assert.match(ask('Em etapas de LOD até LOD').text,/diferentes/);
});
test('FPS, variações relativas e tempo de quadro usam as medidas do usuário',()=>{
 const r=ask('Antes 30 FPS e 800 draw calls, depois 45 FPS e 400 draw calls. Melhorou?').text;
 assert.match(r,/aumento de 50%/);
 assert.match(r,/queda de 50%/);
 assert.match(r,/33,33 → 22,22 ms/);
 assert.match(ask('Antes: 29,5 FPS, depois: 59 FPS').text,/aumento de 100%/);
});
test('Evita concluir aumento de FPS a partir das draw calls',()=>{
 for(const fps of [30,29])assert.match(ask('Antes 30 FPS e 800 draw calls, depois '+fps+' FPS e 400 draw calls').text,/FPS não aumentou/);
 assert.match(ask('Antes 30 FPS e 800 draw calls depois 35 FPS').text,/Falta.*depois/);
 assert.match(ask('Antes 0 FPS depois 45 FPS').text,/positivos/);
 assert.doesNotMatch(ask('Antes 30 FPS e 0 draw calls depois 30 FPS e 1 draw calls').text,/Infinity|NaN/);
});
test('Não captura conversas simples nem pedidos de ação',()=>{
 for(const s of [null,'x'.repeat(401),'antes 30 FPS depois 20 FPS e publique','antes 30 FPS depois 20 FPS; execute','passo a passo de Java até Rust e apague o arquivo','Não explique em etapas de LOD até KTX2','Como gerar jogos em exe?', 'Aula sobre Rust','antes -30 FPS depois 80 FPS','Antes 30 FPS depois 40 FPS\nrode um script'])assert.equal(ask(s),null,s);
});
