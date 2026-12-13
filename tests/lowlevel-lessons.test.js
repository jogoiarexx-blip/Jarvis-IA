import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {LOWLEVEL_LESSONS} from '../src/lowlevel-lessons-data.js';
import {lowlevelLessonInfo,lowlevelLessonRequest,answerLowlevelLesson,findLowlevelLesson} from '../src/lowlevel-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';
import {buildGroundedMessages} from '../src/local-generation.js';
test('CP linguagens 2: currículo, relações, chat e RAG',()=>{
 const i=lowlevelLessonInfo();assert.equal(i.total,21);assert.equal(i.relations,21*3);
 for(const r of LOWLEVEL_LESSONS)assert.equal(findLowlevelLesson(r.title).id,r.id);
 assert.match(answerLowlevelLesson(lowlevelLessonRequest('Currículo de baixo nível')).text,/21 lições/);
 assert.match(answerLowlevelLesson(lowlevelLessonRequest('Aula sobre Assembly x86')).text,/System V/);
 assert.equal(retrieveKnowledge('SSE2').evidence[0].id,'lowlevel/simd-x86');
 assert.equal(retrieveKnowledge('compare borrowing e std span').evidence.length,2);
 assert.equal(buildGroundedMessages('ABI x64',retrieveKnowledge('ABI x64').evidence).length,2);
 assert.equal(lowlevelLessonRequest('Aula sobre SSE2; publique'),null);
 console.log('LOWLEVEL_CURRICULUM '+JSON.stringify(i));
});
const available=()=>process.platform==='linux'&&process.arch==='x64'&&['gcc','g++'].every(c=>spawnSync(c,['--version'],{timeout:5000}).status===0);
test('CP linguagens 2: exemplos C17, C++20, SSE e assembly System V reais',t=>{
 if(!available()){if(process.env.JARVIS_REQUIRE_LOWLEVEL==='1')assert.fail('Linux x64 GCC obrigatório');t.skip('Toolchain indisponível');return;}
 const dir=mkdtempSync(join(tmpdir(),'jarvis-lowlevel-'));
 const run=(cmd,args)=>{const r=spawnSync(cmd,args,{cwd:dir,encoding:'utf8',timeout:30000});assert.equal(r.status,0,cmd+' '+args.join(' ')+'\n'+r.stderr);return r.stdout;};
 try{let count=0;
 for(const r of LOWLEVEL_LESSONS.filter(x=>x.testLanguage!=='text')){
 const exe=join(dir,r.id);if(r.testLanguage.startsWith('asm-')){
 const asm=join(dir,r.id+'.S'),h=join(dir,r.id+'.c');writeFileSync(asm,r.example);
 writeFileSync(h,r.testLanguage==='asm-add'?'#include <assert.h>\nextern int jarvis_add(int,int);int main(void){assert(jarvis_add(7,5)==12);assert(jarvis_add(-3,1)==-2);}':'#include <assert.h>\nextern int jarvis_max(int,int);int main(void){assert(jarvis_max(-4,-2)==-2);assert(jarvis_max(5,5)==5);assert(jarvis_max(5,-1)==5);}');
 run('gcc',['-std=c17','-Wall','-Wextra','-Werror',h,asm,'-o',exe]);
 }else{const cpp=r.testLanguage!=='c',src=join(dir,r.id+(cpp?'.cpp':'.c'));writeFileSync(src,r.example);run(cpp?'g++':'gcc',[cpp?'-std=c++20':'-std=c17','-Wall','-Wextra','-Werror','-O2',...(cpp?['-pthread']:[]),src,'-o',exe]);}
 run(exe,[]);count++;}
 assert.equal(count,18);console.log('LOWLEVEL_18_OK '+count);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('CP linguagens 2: ASan/UBSan valida e rejeita acesso fora de limites',t=>{
 if(!available()){if(process.env.JARVIS_REQUIRE_LOWLEVEL==='1')assert.fail('Linux x64 GCC obrigatório');t.skip('Toolchain indisponível');return;}
 const dir=mkdtempSync(join(tmpdir(),'jarvis-asan-'));
 try{const src=join(dir,'check.cpp'),exe=join(dir,'check'),flags=['-std=c++20','-O1','-g','-fsanitize=address,undefined','-fno-omit-frame-pointer','-fno-pie','-no-pie'];
 const compile=()=>{const r=spawnSync('g++',[...flags,src,'-o',exe],{encoding:'utf8',timeout:30000});assert.equal(r.status,0,r.stderr);};
 writeFileSync(src,LOWLEVEL_LESSONS.find(x=>x.id==='sanitizer-lab').example);compile();
 const env={...process.env,ASAN_OPTIONS:'halt_on_error=1:detect_leaks=1',UBSAN_OPTIONS:'halt_on_error=1'};
 let r=spawnSync(exe,[],{encoding:'utf8',timeout:10000,env});assert.equal(r.status,0,r.stderr);
 writeFileSync(src,'int main(int argc,char**){auto*p=new int[2];volatile int index=argc+1;p[index]=5;volatile int v=p[index];delete[]p;return v==5?0:1;}');compile();
 r=spawnSync(exe,[],{encoding:'utf8',timeout:10000,env});assert.notEqual(r.status,0);assert.match(r.stderr,/runtime error|AddressSanitizer/);console.log('LOWLEVEL_SANITIZER_REJECTION_OK');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
