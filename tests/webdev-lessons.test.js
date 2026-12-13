import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {WEBDEV_LESSONS} from '../src/webdev-lessons-data.js';
import {webdevLessonInfo,webdevLessonRequest,answerWebdevLesson,findWebdevLesson} from '../src/webdev-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';import {buildGroundedMessages} from '../src/local-generation.js';
test('CP linguagens 5: currículo, aliases e RAG',()=>{
 const i=webdevLessonInfo();assert.equal(i.total,26);assert.equal(i.relations,26*3);
 for(const r of WEBDEV_LESSONS){assert.equal(findWebdevLesson(r.title).id,r.id);assert.equal(retrieveKnowledge(r.title).evidence[0].id,'webdev/'+r.id);}
 assert.match(answerWebdevLesson(webdevLessonRequest('Currículo de TypeScript')).text,/4 lições/);
 assert.match(answerWebdevLesson(webdevLessonRequest('Aula sobre Lua')).text,/tabelas/i);
 assert.equal(retrieveKnowledge('histerese LOD').evidence[0].id,'webdev/three-stream');
 assert.equal(retrieveKnowledge('compare Dart e Kotlin').evidence.length,2);
 assert.equal(buildGroundedMessages('metatable Lua',retrieveKnowledge('metatable Lua').evidence).length,2);
 assert.equal(webdevLessonRequest('Aula sobre Lua; publique'),null);
 console.log('WEBDEV_CURRICULUM '+JSON.stringify(i));
});
const tool={js:[process.execPath,'--version','.mjs'],ts:['tsc','--version','.ts'],lua:['lua5.4','-v','.lua'],dart:['dart','--version','.dart'],sql:['python3','--version','.sql']};
for(const [lang,[cmd,version,ext]] of Object.entries(tool)){
 test('CP linguagens 5: execução real '+lang,t=>{
 const check=spawnSync(cmd,[version],{encoding:'utf8',timeout:90000});
 if(check.status!==0){if(process.env.JARVIS_REQUIRE_WEBDEV==='1')assert.fail(cmd+' obrigatório: '+(check.error?.message||check.stderr||check.status));t.skip(cmd+' indisponível');return;}
 const dir=mkdtempSync(join(tmpdir(),'jarvis-webdev-'));
 const run=(c,args)=>{const r=spawnSync(c,args,{cwd:dir,encoding:'utf8',timeout:90000,maxBuffer:500000});assert.equal(r.status,0,c+' '+args.join(' ')+'\n'+r.stderr+'\n'+r.stdout+' '+r.error);return r.stdout;};
 try{let n=0;for(const r of WEBDEV_LESSONS.filter(x=>x.testLanguage===lang)){
 const file=join(dir,r.id+ext);writeFileSync(file,r.example);
 if(lang==='ts'){run(cmd,['--strict','--target','ES2022','--module','commonjs','--outDir',dir,file]);run(process.execPath,[join(dir,r.id+'.js')]);}
 else if(lang==='sql'){
 const expected={ 'sql-schema':[[42]],'sql-query':[[1,5],[2,4]],'sql-tx':[[20]]}[r.id];
 const statements=r.example.trim().split(';').map(s=>s.trim()).filter(Boolean);
 const harness='import sqlite3,json,sys\nc=sqlite3.connect(":memory:",isolation_level=None)\nparts=json.loads(sys.argv[1])\nfor s in parts[:-1]: c.execute(s)\nassert [list(row) for row in c.execute(parts[-1]).fetchall()]==json.loads(sys.argv[2])\n';
 run(cmd,['-c',harness,JSON.stringify(statements),JSON.stringify(expected)]);
 }else run(cmd,[...(lang==='dart'?['run']:[]),file]);n++;
 }assert.equal(n,WEBDEV_LESSONS.filter(x=>x.testLanguage===lang).length);
 console.log('WEBDEV_EXAMPLES_OK '+lang+' '+n);
 }finally{rmSync(dir,{recursive:true,force:true});}
 });
}
