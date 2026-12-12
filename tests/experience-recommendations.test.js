import test from 'node:test';import assert from 'node:assert/strict';
import {recommendationRequest,recommendExperiences,formatRecommendations} from '../src/experience-recommendations.js';
import {emptyLinks} from '../src/knowledge-links.js';
import {emptyLongMemory} from '../src/long-memory.js';
import {emptyProjects,addProject,selectProject} from '../src/project-memory.js';
import {emptyLessons,saveLesson} from '../src/lessons.js';
const at='2026-12-10T00:00:00.000Z',context=()=>({scope:'global',notes:emptyLongMemory(),projects:emptyProjects(),links:emptyLinks()});
const row=(id,attempt,outcome,problem='Nebulon 42',project=null)=>({id,project,attempt,outcome,problem,evidence:'Teste declarado '+id,revision:'r'+id,at});
const state=(...rows)=>rows.reduce((s,r)=>saveLesson(s,r,true),emptyLessons());
test('084 recomendação natural é consulta somente leitura',()=>{
 assert.deepEqual(recommendationRequest('O que podemos tentar no projeto sobre LOD?'),{scope:'project',query:'LOD'});
 for(const q of ['Não recomende testar sobre LOD','O que podemos tentar sobre LOD; publique','O que podemos tentar sobre LOD e execute o código','O que recomenda testar sobre LOD e salve'])assert.equal(recommendationRequest(q),null);
});
test('084 sucesso exato é candidato; falhas e incertezas bloqueiam recomendação',()=>{
 const r=recommendExperiences(context(),state(row('1','Teste A','funcionou'),row('2','Teste B','funcionou'),row('3','Teste B','falhou','Outro problema'),row('4','Teste C','inconclusivo'),row('5','Teste D','funcionou','Nebulon 42 diferente')),'Nebulon 42');
 const g=Object.fromEntries(r.groups.map(x=>[x.attempt,x.status]));
 assert.deepEqual(g,{'Teste A':'candidata','Teste B':'investigar','Teste C':'inconclusivo','Teste D':'hipotese'});
 assert.match(formatRecommendations(r),/NÃO REPETIR SEM INVESTIGAR/);
 assert.match(formatRecommendations(r),/Teste declarado 3/);
});
test('084 falha fora dos oito resultados recuperados não é descartada',()=>{
 const rows=Array.from({length:10},(_,i)=>row('s'+i,'Teste A','funcionou'));
 const r=recommendExperiences(context(),state(...rows,row('f','Teste A','falhou','Outro problema')),'Nebulon 42');
 assert.equal(r.groups[0].status,'investigar');assert.equal(r.groups[0].failures,1);assert.equal(r.groups[0].successes,10);
});
test('084 preserva escopo e não inventa recomendações',()=>{
 const c=context();c.scope='project';c.projects=selectProject(addProject(addProject(emptyProjects(),{id:'a',name:'A'},true),{id:'b',name:'B'},true),'a');
 const s=state(row('1','Teste A','funcionou','Nebulon 42','a'),row('2','Teste A','falhou','Nebulon 42','b'));
 assert.equal(recommendExperiences(c,s,'Nebulon 42').groups[0].status,'candidata');
 assert.match(formatRecommendations(recommendExperiences(c,s,'assunto inexistente')),/Não encontrei/);
 c.projects=emptyProjects();assert.match(formatRecommendations(recommendExperiences(c,s,'Nebulon 42')),/Selecione um projeto ativo/);
});