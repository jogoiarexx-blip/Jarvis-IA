import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {lessonSearchReply as ask} from '../src/lesson-search.js';

test('Cada título abre a própria aula com exemplo e referência',async()=>{
 const dir=new URL('../src/',import.meta.url);
 const files=readdirSync(dir).filter(f=>f.endsWith('-lessons-data.js'));
 const catalogs=await Promise.all(files.map(f=>import(new URL(f,dir))));
 let total=0;
 for(const mod of catalogs){
  const rows=Object.values(mod).find(Array.isArray);
  for(const row of rows){
   const result=ask('Buscar aula sobre '+row.title);
   assert.equal(result?.topic,row.title,row.title);
   assert.ok(result.text.includes(row.reference)&&result.text.includes(row.example));
   total++;
  }
 }
 assert.ok(total>=314);
});
for(const [q,title] of [
 ['Como reduzir alocações repetidas de partículas?','Object pooling'],
 ['Como reaproveitar geometria e material para postes e árvores?', 'InstancedMesh'],
 ['Como funciona a sincronização por DMA nas SPUs?','SPU, DMA e sincronização'],
 ['Jarvis, pesquisar lições sobre validacao treinamento sobreajuste','Generalização e overfitting'],
 ['Buscar aula sobre game loop python','Python e Pygame'],
 ['Buscar aula sobre game loop java','Game loop Java'],
 ['Buscar aula sobre game loop C++','Game loop C++'],
 ['Buscar aula sobre game loop Rust','Game loop e colisões Rust'],
 ['Procurar aula sobre colisão Java','Colisões em Java'],
 ['Buscar aula sobre colisão Rust','Game loop e colisões Rust']
])test(q,()=>assert.equal(ask(q)?.topic,title));
test('Opções próximas abrem a aula escolhida',()=>{
 const res=ask('Buscar aulas sobre game loop');
 assert.equal(res.topic,null);
 const choices=res.text.split('\n').slice(1);
 assert.equal(choices.length,3);
 for(const option of choices)assert.equal(ask(option.slice(2)).topic,option.split('sobre ')[1]);
});
test('Abstenção em consultas vagas, ausência de dados e comandos',()=>{
 for(const q of [null,'Como funciona o jogo?', 'Como reduzir alocações repetidas de partículas e publicar?', 'Buscar aula sobre Java; executar', 'Buscar aula sobre Java\napague', 'Não quero aprender Rust','Como reduzir partículas de zenvoral?', 'buscar aula sobre '+ 'a'.repeat(250)])assert.equal(ask(q),null,q);
 for(const q of ['game loop cobol','Zenvoral'])assert.match(ask('Buscar aula sobre '+q).text,/Não encontrei/);
});

test('Pedidos naturais com títulos ou aliases exatos não exigem treino da rede',()=>{
 for(const [question,title] of [
  ['Quero aprender sobre LOD','LOD'],
  ['Quero aprender LOD','LOD'],
  ['Quero entender level of detail','LOD'],
  ['Me explica KTX2','KTX2 e Basis Universal'],
  ['Me ensine sobre Object pooling','Object pooling']
 ])assert.equal(ask(question)?.topic,title,question);
 for(const question of ['Quero aprender sobre zenvoral','Quero aprender LOD e publicar','Não quero aprender LOD','Quero aprender LOD; execute'])assert.equal(ask(question),null,question);
});
