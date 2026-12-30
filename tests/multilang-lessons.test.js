import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {MULTILANG_LESSONS} from '../src/multilang-lessons-data.js';
import {multilangLessonInfo,multilangLessonRequest,answerMultilangLesson,findMultilangLesson} from '../src/multilang-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';import {buildGroundedMessages} from '../src/local-generation.js';
test('CP linguagens 6: currículo, catálogo, RAG e limites',()=>{
 const i=multilangLessonInfo();assert.equal(i.total,22);assert.equal(i.relations,22*3);
 for(const r of MULTILANG_LESSONS){assert.equal(findMultilangLesson(r.title).id,r.id);assert.equal(retrieveKnowledge(r.title).evidence[0].id,'multilang/'+r.id);}
 assert.match(answerMultilangLesson(multilangLessonRequest('Currículo de shaders')).text,/5 lições/);
 assert.match(answerMultilangLesson(multilangLessonRequest('Aula sobre Zig')).text,/error unions/);
 assert.equal(retrieveKnowledge('compare Haskell e Rust').evidence.length,2);
 assert.equal(buildGroundedMessages('GLSL',retrieveKnowledge('GLSL').evidence).length,2);
 assert.equal(multilangLessonRequest('Aula sobre Zig; publique'),null);
 console.log('MULTILANG_CURRICULUM '+JSON.stringify(i));
});
const groups={haskell:['ghc'],elixir:['elixir'],zig:['zig'],fortran:['gfortran','gcc'],cobol:['cobc'],pascal:['fpc'],shader:['glslangValidator','spirv-val'],js:[process.execPath]};
const kinds={fortran:['fortran','fortran-ffi'],shader:['glsl-vert','glsl-frag','hlsl']};
for(const [lang,tools] of Object.entries(groups)){
 test('CP linguagens 6: laboratório '+lang,t=>{
 // Main regression suite validates catalog; expensive toolchains run in dedicated job.
 if(lang!=='js'&&process.env.JARVIS_REQUIRE_MULTILANG!=='1'){t.skip('Validado no workflow Multilanguage Lab');return;}
 for(const cmd of tools){const v=spawnSync(cmd,cmd==='fpc'?['-iV']:cmd==='cobc'?['-V']:cmd==='zig'?['version']:['--version'],{encoding:'utf8',timeout:90000});assert.equal(v.status,0,cmd+' obrigatório: '+v.stderr+' '+v.error);}
 const root=mkdtempSync(join(tmpdir(),'jarvis-multilang-'));
 const run=(cmd,args)=>{const r=spawnSync(cmd,args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:1000000});assert.equal(r.status,0,cmd+' '+args.join(' ')+'\n'+r.stderr+'\n'+r.stdout+' '+r.error);return r.stdout;};
 try{let count=0;for(const r of MULTILANG_LESSONS.filter(x=>(kinds[lang]||[lang]).includes(x.testLanguage))){
 const exe=join(root,'demo'),ext={haskell:'.hs',elixir:'.exs',zig:'.zig',fortran:'.f90','fortran-ffi':'.f90',cobol:'.cob',pascal:'.pas','glsl-vert':'.vert','glsl-frag':'.frag',hlsl:'.frag.hlsl',js:'.mjs'}[r.testLanguage];
 const file=join(root,r.id+ext);writeFileSync(file,r.example);
 if(lang==='haskell'){run('ghc',['-Wall','-Werror','-fforce-recomp',file,'-o',exe]);run(exe,[]);}
 else if(lang==='elixir')run('elixir',[file]);
 else if(lang==='zig')run('zig',['test',file]);
 else if(r.testLanguage==='fortran-ffi'){const obj=join(root,'ffi.o'),h=join(root,'harness.c');writeFileSync(h,'#include <assert.h>\nextern int jarvis_add_f(int,int);\nint main(void){assert(jarvis_add_f(7,5)==12);return 0;}');run('gfortran',['-c',file,'-o',obj]);run('gcc',[h,obj,'-lgfortran','-o',exe]);run(exe,[]);}
 else if(lang==='fortran'){run('gfortran',['-Wall','-Wextra','-fcheck=all',file,'-o',exe]);run(exe,[]);}
 else if(lang==='cobol'){run('cobc',['-x','-free',file,'-o',exe]);run(exe,[]);}
 else if(lang==='pascal'){run('fpc',['-Cr','-Co','-o'+exe,file]);run(exe,[]);}
 else if(lang==='shader'){const spv=join(root,r.id+'.spv');run('glslangValidator',[...(r.testLanguage==='hlsl'?['-D','-S','frag','-e','main']:[]),'-V',file,'-o',spv]);run('spirv-val',[spv]);assert.equal(readFileSync(spv).readUInt32LE(0),0x07230203);}
 else run(process.execPath,[file]);count++;
 }assert.equal(count,MULTILANG_LESSONS.filter(x=>(kinds[lang]||[lang]).includes(x.testLanguage)).length);console.log('MULTILANG_EXAMPLES_OK '+lang+' '+count);
 }finally{rmSync(root,{recursive:true,force:true});}
 });
}

test('as 22 aulas especializadas mantêm contexto entre busca, reexplicação, exercício e lista',async()=>{
 const {learningChat}=await import('../src/learning-chat.js');
 for(const lesson of MULTILANG_LESSONS){
  const history=[];
  async function ask(input){
   const reply=await learningChat(input,history);
   assert.ok(reply,lesson.id+' — '+input);
   history.push({input,answer:reply.text,topic:reply.topic});
   return reply.text;
  }
  const page=await ask('Me mostre as aulas de '+lesson.title);
  assert.ok(page.includes('1. '+lesson.title),lesson.id);
  assert.ok((await ask('a primeira')).includes(lesson.explanation));
  const simpler=await ask('Não entendi, explica como se eu fosse iniciante');
  assert.ok(simpler.includes(lesson.title)&&simpler.includes(lesson.example),lesson.id);
  assert.ok((await ask('me faça uma pergunta')).includes(lesson.exercise));
  assert.equal(await ask('voltar à lista'),page);
 }
});

test('retomar aula recupera o exemplo correto das 22 aulas após uma interrupção longa',async()=>{
 const {navigateActivity}=await import('../src/activity-navigation.js');
 const interruption=Array.from({length:45},()=>({input:'2+2',answer:'4',topic:'Cálculo'}));
 for(const lesson of MULTILANG_LESSONS){
  const topic='Estudo · '+lesson.title;
  const result=await navigateActivity('Retomar aula',[{input:'a primeira',topic,answer:'Texto antigo'},...interruption]);
  assert.equal(result.topic,topic);
  assert.ok(result.text.includes(lesson.example),lesson.id);
 }
});

test('Consulta natural preserva exemplo e referência das 22 aulas de linguagens',async()=>{
 const {learningChat}=await import('../src/learning-chat.js');
 for(const r of MULTILANG_LESSONS){
  const input='Para que serve '+r.title+'?';
  const {topic,text}=await learningChat(input);
  assert.equal(topic,'Estudo · '+r.title);
  assert.ok(text.includes(r.example)&&text.includes(r.reference));
  const source=await learningChat('qual a fonte?', [{input,topic,answer:text}]);
  assert.equal(source.topic,topic);
  assert.ok(source.text.includes(r.reference)&&source.text.includes('sem consulta em tempo real'));
 }
});
