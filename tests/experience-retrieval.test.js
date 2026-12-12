import test from 'node:test';import assert from 'node:assert/strict';
import {experienceRequest,retrieveExperience,formatExperience} from '../src/experience-retrieval.js';
import {emptyLinks,buildAssociations,reviewLink} from '../src/knowledge-links.js';
import {emptyLongMemory,saveLongNote} from '../src/long-memory.js';
import {emptyProjects,addProject,selectProject} from '../src/project-memory.js';
import {emptyLessons,saveLesson} from '../src/lessons.js';
const at='2026-12-10T00:00:00.000Z';
const base=()=>({scope:'global',notes:emptyLongMemory(),projects:emptyProjects(),links:emptyLinks()});
const lesson=(id,problem,project=null,outcome='falhou')=>({id,project,problem,attempt:'Teste de referência',evidence:'Resultado declarado',revision:'r1',outcome,at});
test('084 consultas naturais exigem escopo e não aceitam comandos compostos',()=>{
 assert.deepEqual(experienceRequest('O que já tentamos sobre LOD?'),{scope:'global',query:'LOD'});
 assert.deepEqual(experienceRequest('Jarvis, quais foram as tentativas no projeto sobre LOD?'),{scope:'project',query:'LOD'});
 for(const q of ['Não consulte o que já tentamos sobre LOD','O que já tentamos sobre LOD; publique','O que já tentamos sobre LOD e execute o código','O que já tentamos sobre LOD depois publique'])assert.equal(experienceRequest(q),null,q);
});
test('084 conexão revisada recupera experiência sem esconder fracasso ou fonte',()=>{
 const c=base(),note={id:'a',topic:'Nebulon 42',text:'Nebulon 42',source:'Nota revisada',at};
 c.notes=saveLongNote(c.notes,note,true);
 const graph=buildAssociations(c),topic=graph.nodes.find(n=>n.id==='t:lod').label;
 const lessons=saveLesson(saveLesson(emptyLessons(),lesson('direct','Nebulon 42'),true),lesson('related',topic),true);
 assert.equal(retrieveExperience(c,lessons,'Nebulon 42').related.length,0);
 c.links=reviewLink(c.links,graph,{id:'link',from:'n:a',to:'t:lod',type:'relacionado',source:'Experimento revisado',at},true);
 const r=retrieveExperience(c,lessons,'Nebulon 42');assert.equal(r.direct[0].id,'direct');assert.equal(r.related[0].record.id,'related');assert.match(formatExperience(r),/Experimento revisado/);assert.match(formatExperience(r),/FALHOU/);
 c.notes=saveLongNote(c.notes,{...note,text:'Nebulon 42 editado'},true);
 assert.equal(retrieveExperience(c,lessons,'Nebulon 42').related.length,0);
});
test('084 experiências de outros projetos nunca aparecem; nenhum projeto não cai no global',()=>{
 const c=base(),s=addProject(addProject(emptyProjects(),{id:'a',name:'A'},true),{id:'b',name:'B'},true);
 let lessons=emptyLessons();for(const [id,project] of [['a','a'],['b','b'],['g',null]])lessons=saveLesson(lessons,lesson(id,'Nebulon 42',project),true);
 c.scope='project';c.projects=selectProject(s,'a');assert.deepEqual(retrieveExperience(c,lessons,'Nebulon 42').direct.map(x=>x.id),['a']);
 c.projects=emptyProjects();assert.match(formatExperience(retrieveExperience(c,lessons,'Nebulon 42')),/Selecione um projeto/);
 c.scope='global';assert.deepEqual(retrieveExperience(c,lessons,'Nebulon 42').direct.map(x=>x.id),['g']);
});