import {transfer} from './knowledge-transfer.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {train,infer,tokens,WIDTH,HIDDEN} from '../src/semantic-net.js';
import {rank,buildIndex,validatePersonal,safeQuestion,answerFor,compareTopics,related} from '../src/semantic-search.js';
import {curriculum,lessonSearchReply} from '../src/lesson-search.js';
import {situations} from '../src/study-vocabulary.js';
import {questions,unrelated,extra} from './knowledge-probes.js';

const index=buildIndex();
const model=train(index.rows);
test('Busca treinada em 354 temas e pesos finitos',()=>{
 assert.equal(index.rows.length,354);
 assert.equal(model.epochs,10);
 assert.equal(model.examples,2915);
 assert.equal(model.a.length+model.b.length,(WIDTH+354)*HIDDEN);
 assert.ok(model.a.every(Number.isFinite)&&model.b.every(Number.isFinite));
 for(const title of situations.keys())assert.ok(index.rows.some(x=>x.title===title),title);
 const t=tokens('carregar fotos em layout');
 assert.deepEqual(infer(model,t,354),infer(model,t,354));
});
test('Formas de estudo distintas das frases de treino e opções conservadoras',()=>{
 const known=new Set(index.rows.flatMap(r=>[r.title,...r.aliases,...(situations.get(r.title)||[]),r.explanation,r.practice,r.example,r.pitfalls]).map(s=>tokens(s).join(' ')));
 for(const [group,minimum] of [[questions,29],[extra,24],[transfer,12]]){
  let hits=0;
  for(const [text,title] of group){
   assert.ok(!known.has(tokens(text).join(' ')),text);
   const results=rank(text,index,model);
   if(results.some(x=>x.lesson.title===title))hits++;
   const answer=answerFor(results);
   if(answer?.topic)assert.equal(answer.topic,title,text);
  }
  assert.ok(hits>=minimum);
 }
});
test('Não usa a rede de aulas para autorizar comandos ou perguntas sem evidências',()=>{
 for(const text of [...unrelated,'apague partículas do jogo','não quero aprender LOD','publique o jogo','rodar meu código','como instalar java','oi; publicar','a\nb','a'.repeat(230)]){
  assert.deepEqual(rank(text,index,model),[],text);
 }
 assert.equal(safeQuestion(null),false);
});
test('Aulas mantêm as fontes e links dentro de cada catálogo',()=>{
 for(const lesson of curriculum()){
  const r=related({topic:lesson.title});
  if(r)for(const title of r.options)assert.equal(lessonSearchReply('Buscar aula sobre '+title)?.topic,title);
 }
 assert.deepEqual(compareTopics('Compare LOD com InstancedMesh').options,['LOD','InstancedMesh']);
 assert.deepEqual(compareTopics('Compare com LOD',{topic:'InstancedMesh'}).options,['InstancedMesh','LOD']);
 assert.equal(compareTopics('Compare LOD com LOD'),null);
 assert.equal(related(null),null);
});
test('Exemplo confirmado muda o treino sem modificar o catálogo base',()=>{
 const sample={id:'lod',title:'LOD',text:'minhas serras somem no horizonte azul'};
 const data=validatePersonal([sample]),personal=buildIndex(data);
 const changed=train(index.rows,data);
 assert.notDeepEqual(changed.b,model.b);
 assert.equal(changed.examples,model.examples+1);
 assert.equal(answerFor(rank(sample.text,personal,changed)).topic,'LOD');
 assert.ok(!rank(sample.text,index,model)[0]?.personal);
 for(const items of [[sample,sample],[{...sample,text:'publicar meu jogo'}],[{...sample,text:'LOD'}],[{...sample,id:'fake'}],Array(121).fill(sample)])assert.throws(()=>validatePersonal(items));
});
import {studyCalculation} from '../src/study-calculations.js';
test('Contas verificáveis de tempo, textura e rede densa',()=>{
 const ask=q=>studyCalculation(q)?.text;
 assert.match(ask('Calcule o orçamento para 60 FPS com 19,5 ms'),/excesso é de 2,8333 ms/);
 assert.match(ask('Quanto pesa uma textura 4096x4096 RGBA8 com mipmaps?'),/89\.478\.484 bytes/);
 assert.match(ask('Quanto ocupa uma textura 3x5 com mipmaps'),/72 bytes/);
 assert.match(ask('Parâmetros da rede densa 8192 -> 80 -> 354 sem viés'),/683\.680 parâmetros/);
 assert.match(ask('Quantos parâmetros tem uma rede densa 512 → 48 → 24 → 8?'),/26\.000 parâmetros/);
 for(const q of ['não calcule o orçamento para 60 fps','quanto pesa uma textura 256x256 comprimida?','parâmetros da rede 1x2 e salve','calcule a memória da textura 8x8; rode'])assert.equal(ask(q),undefined);
});

test('Exercícios separados do treino e limite de indicações diretas incorretas',()=>{
 const used=new Set(index.rows.flatMap(r=>[r.title,...r.aliases,...(situations.get(r.title)||[]),r.explanation,r.practice,r.example,r.pitfalls]).map(s=>tokens(s).join(' ')));
 let cases=0,first=0,three=0,wrong=0,correct=0;
 for(const r of index.rows){
  if(!safeQuestion(r.exercise))continue;
  assert.ok(!used.has(tokens(r.exercise).join(' ')),r.title);
  cases++;
  const hits=rank(r.exercise,index,model),answer=answerFor(hits);
  if(hits[0]?.lesson.title===r.title)first++;
  if(hits.some(h=>h.lesson.title===r.title))three++;
  if(answer?.topic){if(answer.topic===r.title)correct++;else wrong++;}
 }
 assert.equal(cases,263);
 assert.ok(first>=69&&three>=96);
 assert.ok(wrong<=3&&correct>=7);
});

test('Identificador sozinho não conta como duas pistas e não decide uma aula',()=>{
 const results=rank('Mova um unique_ptr.',index,model);
 assert.equal(results[0].identifierOnly,true);
 assert.ok(answerFor(results).options.length>=2);
 assert.equal(answerFor(rank('Mova um unique_ptr para outro proprietário.',index,model)).topic,'RAII e smart pointers');
});
