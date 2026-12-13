import test from 'node:test';import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {prepareDevelopment,exportDevelopment,diagnoseBuildLog,forgeDevelopmentReview,recommendBuild} from '../src/development-engine.js';
import {checkReview} from '../src/gameforge-exchange.js';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {spawnSync} from 'node:child_process';
const input={gdd:'# Aurora\n- Jogo 2D de coleta.\n- Sem multiplayer.\n- Música e campanha a avaliar.',title:'Aurora',platform:'windows',existingWeb:false,genre:'coleta',priority:'leveza',difficulty:2,seed:42};
test('CP6 planejamento explicável, destinos e revisão',()=>{
 const p=prepareDevelopment(input);assert.equal(p.recommendation.target,'native');assert.equal(p.plan.spec.goal,8);assert.ok(p.recommendation.gaps.some(x=>x.id==='network'&&x.refs[0].flags.length));
 assert.equal(prepareDevelopment({...input,genre:'corrida'}).recommendation.target,'java');
 assert.equal(prepareDevelopment({...input,platform:'arm'}).plan,null);
 assert.equal(prepareDevelopment({...input,existingWeb:true}).recommendation.target,'web-desktop');
 assert.throws(()=>exportDevelopment(input,p,false));assert.throws(()=>exportDevelopment({...input,title:'Outro'},p,true));assert.throws(()=>prepareDevelopment({...input,title:'";bad'}));
 const r=exportDevelopment(input,p,true);assert.equal(r.filename,'jarvis-native-game.zip');assert.ok(r.blob.size>1000);
});
test('CP6 diagnóstico de logs sem ações ou aprovação fictícia',()=>{
 const log='main.cpp(50): error C2664: cannot convert LPSTR to LPCWSTR\nerror: cannot find symbol\nerror C2664 repeated\nTOKEN=private-data';
 const d=diagnoseBuildLog(log);assert.equal(d.findings.length,2);assert.equal(d.findings[0].line,1);assert.match(d.findings[0].proposal,/MAKEINTRESOURCEW/);assert.ok(!JSON.stringify(d).includes('private-data'));assert.equal(diagnoseBuildLog('Build finished').findings.length,0);assert.throws(()=>diagnoseBuildLog('x'.repeat(100001)));
});
test('CP6 intercâmbio GameForge já existente, hash e revisão obsoleta',async()=>{
 const p={assetProjectId:'project-test-123',name:'Aurora',gdd:input.gdd,instruction:'',files:{'game.js':'const x=1;','style.css':'body{}'}};
 const raw=JSON.stringify({format:'gameforge-project',version:1,project:p});
 const review=await forgeDevelopmentReview(raw,prepareDevelopment(input),diagnoseBuildLog('error C2664'));
 assert.equal(review.policy,'REVIEW_ONLY');assert.ok(review.tasks.every(t=>t.status==='planejado'));assert.equal((await checkReview(JSON.stringify(review),p,webcrypto)).project.sha256,review.project.sha256);
 await assert.rejects(()=>checkReview(JSON.stringify(review),{...p,gdd:'alterado'},webcrypto));assert.ok(!JSON.stringify(review).includes('MAKEINTRESOURCEW'));
});
test('CP6 GDD -> projeto -> compilação e smoke reais em Linux',t=>{
 if(process.platform==='win32'||spawnSync('cmake',['--version']).status!==0){if(process.env.JARVIS_REQUIRE_CPP==='1')assert.fail('CMake Linux obrigatório');t.skip('CMake indisponível');return;}
 const root=mkdtempSync(join(tmpdir(),'jarvis-dev-'));
 const run=(cmd,args)=>{const r=spawnSync(cmd,args,{cwd:root,encoding:'utf8',timeout:30000});assert.equal(r.status,0,r.stderr+' '+r.stdout);return r.stdout;};
 try{const r=exportDevelopment(input,prepareDevelopment(input),true);for(const [p,s] of Object.entries(r.project.files)){const f=join(root,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,s);}
 run('cmake',['-S','.','-B','build','-DCMAKE_BUILD_TYPE=Release']);run('cmake',['--build','build']);assert.match(run('ctest',['--test-dir','build','--output-on-failure']),/100% tests passed/);assert.match(run(join(root,'build/JarvisNative'),['--smoke']),/NATIVE_GAME_SMOKE_OK/);console.log('DEVELOPMENT_GDD_BUILD_OK');
 }finally{rmSync(root,{recursive:true,force:true});}
});
