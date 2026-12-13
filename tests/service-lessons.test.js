import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {SERVICE_LESSONS} from '../src/service-lessons-data.js';
import {serviceLessonInfo,serviceLessonRequest,answerServiceLesson,findServiceLesson} from '../src/service-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';
import {buildGroundedMessages} from '../src/local-generation.js';
test('CP linguagens 4: currículo, catálogos, RAG e comparação',()=>{
 const i=serviceLessonInfo();assert.equal(i.total,26);assert.equal(i.relations,26*3);
 for(const r of SERVICE_LESSONS)assert.equal(findServiceLesson(r.title).id,r.id);
 assert.match(answerServiceLesson(serviceLessonRequest('Currículo de Python')).text,/8 lições/);
 assert.match(answerServiceLesson(serviceLessonRequest('Currículo de Go')).text,/6 lições/);
 assert.match(answerServiceLesson(serviceLessonRequest('Aula sobre Go')).text,/interfaces/);
 assert.equal(retrieveKnowledge('gradiente Python').evidence[0].id,'service/py-gradient');
 assert.equal(retrieveKnowledge('compare Ruby e PHP').evidence.length,2);
 assert.equal(buildGroundedMessages('httptest',retrieveKnowledge('httptest').evidence).length,2);
 assert.equal(serviceLessonRequest('Aula sobre Go; publique'),null);
 console.log('SERVICE_CURRICULUM '+JSON.stringify(i));
});
const tools={python:['python3','--version','.py'],go:['go','version','.go'],ruby:['ruby','--version','.rb'],php:['php','--version','.php'],r:['Rscript','--version','.R']};
for(const [lang,[cmd,version,ext]] of Object.entries(tools)){
 test('CP linguagens 4: execução real '+lang,t=>{
 const v=spawnSync(cmd,[version],{encoding:'utf8',timeout:90000});
 if(v.status!==0){if(process.env.JARVIS_REQUIRE_SERVICE==='1')assert.fail(cmd+' obrigatório: '+(v.error?.message||v.stderr||v.status));t.skip(cmd+' indisponível');return;}
 const dir=mkdtempSync(join(tmpdir(),'jarvis-service-'));const env={...process.env,GOPROXY:'off',GOSUMDB:'off',GOTOOLCHAIN:'local',GO111MODULE:'off',PYTHONDONTWRITEBYTECODE:'1'};
 try{let n=0;for(const r of SERVICE_LESSONS.filter(x=>x.testLanguage===lang)){
 const file=join(dir,r.id+ext);writeFileSync(file,r.example);
 const args=lang==='go'?['run',file]:lang==='r'?['--vanilla',file]:[file];
 const result=spawnSync(cmd,args,{cwd:dir,env,encoding:'utf8',timeout:120000,maxBuffer:500000});
 assert.equal(result.status,0,r.id+': '+result.stderr+'\n'+result.stdout+' '+result.error);n++;}
 assert.equal(n,SERVICE_LESSONS.filter(x=>x.testLanguage===lang).length);console.log('SERVICE_EXAMPLES_OK '+lang+' '+n);
 }finally{rmSync(dir,{recursive:true,force:true});}
 });
}
