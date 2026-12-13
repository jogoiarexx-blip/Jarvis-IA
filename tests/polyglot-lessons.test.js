import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {POLYGLOT_LESSONS} from '../src/polyglot-lessons-data.js';
import {polyglotLessonInfo,polyglotLessonRequest,answerPolyglotLesson,findPolyglotLesson} from '../src/polyglot-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';import {buildGroundedMessages} from '../src/local-generation.js';
test('CP linguagens 6: currículo e recuperação por título',()=>{
 const i=polyglotLessonInfo();assert.equal(i.total,24);assert.equal(i.relations,24*3);
 for(const r of POLYGLOT_LESSONS){assert.equal(findPolyglotLesson(r.title).id,r.id);assert.equal(retrieveKnowledge(r.title).evidence[0]?.id,'polyglot/'+r.id,r.title);}
 assert.match(answerPolyglotLesson(polyglotLessonRequest('Currículo de shaders')).text,/4 lições/);
 assert.equal(retrieveKnowledge('compare Haskell e Rust').evidence.length,2);
 assert.equal(buildGroundedMessages('WGSL',retrieveKnowledge('WGSL').evidence).length,2);
 assert.equal(polyglotLessonRequest('Aula sobre GLSL; publique'),null);
 console.log('POLYGLOT_CURRICULUM '+JSON.stringify(i));
});
const tools={haskell:['ghc','--version','.hs'],elixir:['elixir','--version','.exs'],fortran:['gfortran','--version','.f90'],cobol:['cobc','--version','.cob'],pascal:['fpc','-iV','.pas'],glsl:['glslangValidator','--version','.frag'],hlsl:['glslangValidator','--version','.frag.hlsl']};
for(const [lang,[cmd,version,ext]] of Object.entries(tools)){
 test('CP linguagens 6: toolchain '+lang,t=>{
 const v=spawnSync(cmd,[version],{encoding:'utf8',timeout:60000});if(v.status!==0){if(process.env.JARVIS_REQUIRE_POLYGLOT==='1')assert.fail(cmd+' obrigatório: '+(v.error?.message||v.stderr||v.status));t.skip(cmd+' indisponível');return;}
 const dir=mkdtempSync(join(tmpdir(),'jarvis-polyglot-'));
 const run=(c,args)=>{const r=spawnSync(c,args,{cwd:dir,encoding:'utf8',timeout:90000,maxBuffer:500000,env:{...process.env,ERL_FLAGS:'+S 2:2'}});assert.equal(r.status,0,c+' '+args.join(' ')+'\n'+r.stderr+'\n'+r.stdout+' '+r.error);return r.stdout;};
 try{let n=0;for(const r of POLYGLOT_LESSONS.filter(x=>x.testLanguage===lang)){
 const f=join(dir,r.id+ext),exe=join(dir,r.id),spv=exe+'.spv';writeFileSync(f,r.example);
 if(lang==='haskell'){run(cmd,['-fforce-recomp','-Wall','-o',exe,f]);run(exe,[]);}
 else if(lang==='elixir')run(cmd,[f]);
 else if(lang==='fortran'){run(cmd,['-std=f2008','-fcheck=all','-o',exe,f]);run(exe,[]);}
 else if(lang==='cobol'){run(cmd,['-free','-x','-o',exe,f]);run(exe,[]);}
 else if(lang==='pascal'){run(cmd,['-o'+exe,f]);run(exe,[]);}
 else {run(cmd,['-V',...(lang==='hlsl'?['-D','-e','main']:[]),'-S','frag','-o',spv,f]);assert.equal(readFileSync(spv).readUInt32LE(0),0x07230203);run('spirv-val',[spv]);}
 n++;}
 assert.equal(n,POLYGLOT_LESSONS.filter(x=>x.testLanguage===lang).length);console.log('POLYGLOT_EXAMPLES_OK '+lang+' '+n);
 }finally{rmSync(dir,{recursive:true,force:true});}
 });
}
