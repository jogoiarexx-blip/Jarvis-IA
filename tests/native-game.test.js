import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {spawnSync} from 'node:child_process';
import {planNativeGame,generateNativeGame,zipNativeGame} from '../src/native-game-generator.js';
import {nativeLessonInfo,nativeLessonRequest,answerNativeLesson} from '../src/native-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';
import {buildGroundedMessages} from '../src/local-generation.js';
const spec={title:'Aurora Native',genre:'coleta',goal:8,difficulty:2,seed:42};
test('CP5 currículo nativo e RAG',()=>{const i=nativeLessonInfo();assert.equal(i.total,25);assert.equal(i.relations,75);assert.match(answerNativeLesson(nativeLessonRequest('O que é C++?')).text,/C\+\+20/);assert.match(answerNativeLesson(nativeLessonRequest('Aula sobre RAII')).text,/unique_ptr/);assert.equal(retrieveKnowledge('C++').evidence[0].id,'native/cpp');assert.equal(buildGroundedMessages('C++',retrieveKnowledge('C++').evidence).length,2);assert.equal(retrieveKnowledge('Java').evidence[0].id,'java/java');console.log('NATIVE_CURRICULUM '+JSON.stringify(i));});
test('CP5 plano, exportação e validação',async()=>{const p=planNativeGame(spec);assert.throws(()=>generateNativeGame(spec,p,false));assert.throws(()=>generateNativeGame({...spec,seed:43},p,true));assert.throws(()=>planNativeGame({...spec,title:'";x'}));const r=generateNativeGame(spec,p,true);assert.equal(Object.keys(r.files).length,7);const z=new DataView(await zipNativeGame(r).arrayBuffer());assert.equal(z.getUint32(0,true),0x04034b50);assert.equal(z.getUint16(z.byteLength-12,true),7);assert.throws(()=>zipNativeGame({...r,files:{...r.files,'evil.txt':'x'}}));});
test('CP5 compilação C++20 real e testes de lógica dos dois gêneros',t=>{
 const v=spawnSync('cmake',['--version'],{encoding:'utf8'});if(v.error||v.status!==0||process.platform==='win32'){if(process.env.JARVIS_REQUIRE_CPP==='1')assert.fail('CMake Linux obrigatório');t.skip('CMake Linux indisponível');return;}
 const root=mkdtempSync(join(tmpdir(),'jarvis-native-'));function run(cmd,args,cwd){const r=spawnSync(cmd,args,{cwd,encoding:'utf8',timeout:30000,maxBuffer:500000});assert.equal(r.status,0,cmd+': '+r.stderr+' '+r.stdout+' '+r.error);return r.stdout;}
 try{for(const genre of ['coleta','sobrevivencia']){const s={...spec,genre,goal:genre==='coleta'?8:20},r=generateNativeGame(s,planNativeGame(s),true),cwd=join(root,genre);for(const [p,txt] of Object.entries(r.files)){const f=join(cwd,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,txt);}
 run('cmake',['-S','.','-B','build','-DCMAKE_BUILD_TYPE=Release'],cwd);run('cmake',['--build','build'],cwd);assert.match(run('ctest',['--test-dir','build','--output-on-failure'],cwd),/100% tests passed/);assert.match(run(join(cwd,'build/JarvisNative'),['--smoke'],cwd),/NATIVE_GAME_SMOKE_OK/);console.log('NATIVE_REAL_BUILD_OK '+genre);
 }}finally{rmSync(root,{recursive:true,force:true});}
});
