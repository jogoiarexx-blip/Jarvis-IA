import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {RUST_LESSONS} from '../src/rust-lessons-data.js';
import {rustLessonInfo,rustLessonRequest,answerRustLesson,findRustLesson} from '../src/rust-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';
import {buildGroundedMessages} from '../src/local-generation.js';
test('Rust: currículo, aliases, RAG e limites',()=>{
 const i=rustLessonInfo();assert.equal(i.total,24);assert.equal(i.relations,72);
 for(const r of RUST_LESSONS)assert.equal(findRustLesson(r.title).id,r.id);
 assert.match(answerRustLesson(rustLessonRequest('Currículo de Rust')).text,/24 lições/);
 assert.match(answerRustLesson(rustLessonRequest('Aula sobre Rust')).text,/24 lições/);
 assert.match(answerRustLesson(rustLessonRequest('Aula sobre ownership')).text,/proprietário/);
 assert.equal(retrieveKnowledge('Rust EXE').evidence[0].id,'rust/cross-rust');
 assert.equal(retrieveKnowledge('compare ownership e RAII').evidence.length,2);
 assert.equal(buildGroundedMessages('lifetimes',retrieveKnowledge('lifetimes').evidence).length,2);
 assert.equal(rustLessonRequest('Aula sobre Rust; publique'),null);
 console.log('RUST_CURRICULUM '+JSON.stringify(i));
});
test('Rust: compila e executa cada exemplo completo, mais teste de harness',t=>{
 const v=spawnSync('rustc',['--version'],{encoding:'utf8',timeout:5000});
 if(v.status!==0){if(process.env.JARVIS_REQUIRE_RUST==='1')assert.fail('rustc obrigatório');t.skip('rustc indisponível');return;}
 const root=mkdtempSync(join(tmpdir(),'jarvis-rust-'));
 const run=(cmd,args)=>{const r=spawnSync(cmd,args,{cwd:root,encoding:'utf8',timeout:30000});assert.equal(r.status,0,cmd+' '+args.join(' ')+'\n'+r.stderr);return r.stdout;};
 try{
 let n=0;for(const lesson of RUST_LESSONS.filter(r=>r.example.includes('fn main()'))){const source=join(root,lesson.id+'.rs'),exe=join(root,lesson.id+(process.platform==='win32'?'.exe':''));writeFileSync(source,lesson.example);run('rustc',['--edition=2021','--crate-name','example',source,'-o',exe]);run(exe,[]);n++;}
 assert.equal(n,20);
 const source=join(root,'harness.rs'),exe=join(root,'harness'+(process.platform==='win32'?'.exe':''));
 writeFileSync(source,RUST_LESSONS.find(r=>r.id==='tests-rust').example);run('rustc',['--edition=2021','--test',source,'-o',exe]);assert.match(run(exe,[]),/1 passed/);
 console.log('RUST_EXAMPLES_OK '+n);
 }finally{rmSync(root,{recursive:true,force:true});}
});
test('Rust: compilação rejeita uso após move e empréstimos mutáveis conflitantes',t=>{
 const v=spawnSync('rustc',['--version'],{encoding:'utf8'});if(v.status!==0){if(process.env.JARVIS_REQUIRE_RUST==='1')assert.fail('rustc obrigatório');t.skip('rustc indisponível');return;}
 const dir=mkdtempSync(join(tmpdir(),'jarvis-rust-reject-'));
 try{for(const [src,code] of [['fn main(){let a=String::from("x");let _b=a;println!("{}",a);}','E0382'],['fn main(){let mut n=0;let a=&mut n;let b=&mut n;*a+=1;*b+=1;}','E0499']]){
 const file=join(dir,'fail.rs');writeFileSync(file,src);const r=spawnSync('rustc',['--edition=2021',file,'-o',join(dir,'fail')],{encoding:'utf8',timeout:30000});assert.notEqual(r.status,0);assert.match(r.stderr,new RegExp(code));}
 }finally{rmSync(dir,{recursive:true,force:true});}
});
