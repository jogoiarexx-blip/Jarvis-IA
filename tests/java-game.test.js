import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {spawnSync} from 'node:child_process';
import {planJavaGame,generateJavaGame,zipJavaGame} from '../src/java-game-generator.js';
const specs=[['exploracao',6],['sobrevivencia',20],['corrida',60],['plataforma',1]].map(([genre,goal])=>({title:'Aurora Java',genre,goal,difficulty:2,seed:42}));
test('CP Java 2: geração revisada, limites e ZIP offline',async()=>{
 const s=specs[0],p=planJavaGame(s);assert.throws(()=>generateJavaGame(s,p,false));assert.throws(()=>generateJavaGame({...s,seed:43},p,true));assert.throws(()=>planJavaGame({...s,title:'";bad'}));assert.throws(()=>planJavaGame({...s,genre:'3d'}));
 const r=generateJavaGame(s,p,true);assert.equal(Object.keys(r.files).length,8);assert.match(r.files['src/game/Config.java'],/EXPLORACAO/);assert.throws(()=>zipJavaGame({...r,files:{...r.files,'evil.txt':'x'}}));
 const z=new DataView(await zipJavaGame(r).arrayBuffer());assert.equal(z.getUint32(0,true),0x04034b50);assert.equal(z.getUint32(z.byteLength-22,true),0x06054b50);assert.equal(z.getUint16(z.byteLength-12,true),8);
});
test('CP Java 2: javac real, testes Java e smoke JAR em quatro gêneros',t=>{
 const v=spawnSync('javac',['-version'],{encoding:'utf8',timeout:30000});
 if(v.error||v.status!==0||!/^javac (?:2[1-9]|[3-9]\d)\b/.test(v.stdout.trim())){if(process.env.JARVIS_REQUIRE_JAVA==='1')assert.fail('JDK 21+ obrigatório no CI. javac -version retornou '+(v.error?.message||v.stderr||v.stdout||v.status));t.skip('JDK 21+ indisponível');return;}
 const root=mkdtempSync(join(tmpdir(),'jarvis-java-'));
 function run(cmd,args,cwd){const r=spawnSync(cmd,args,{cwd,encoding:'utf8',timeout:30000,maxBuffer:500000});assert.equal(r.status,0,cmd+': '+r.stderr+' '+r.error);return r.stdout;}
 try{for(const s of specs){
  const cwd=join(root,s.genre),r=generateJavaGame(s,planJavaGame(s),true);
  for(const [p,txt] of Object.entries(r.files)){const file=join(cwd,p);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,txt);}
  run('javac',['--release','21','-encoding','UTF-8','-d','out',...Object.keys(r.files).filter(p=>p.endsWith('.java'))],cwd);
  assert.match(run('java',['-Djava.awt.headless=true','-cp','out','game.GameTest'],cwd),/JAVA_GAME_TEST_OK/);
  run('jar',['--create','--file','game.jar','--main-class','game.Main','-C','out','game'],cwd);
  assert.match(run('java',['-Djava.awt.headless=true','-jar','game.jar','--smoke'],cwd),/JAVA_GAME_SMOKE_OK/);
  console.log('JAVA_REAL_BUILD_OK '+s.genre);
 }}finally{rmSync(root,{recursive:true,force:true});}
});

test('CP Java 3: exportação inclui script de build revisável e validação do runtime',()=>{const s=specs[0],r=generateJavaGame(s,planJavaGame(s),true),ps=r.files['build-windows.ps1'];assert.match(ps,/jpackage/);assert.match(ps,/WINDOWS_PORTABLE_LAUNCHER_OK/);assert.match(ps,/SHA256SUMS/);assert.match(ps,/installerInstallationTest='not-run'/);assert.match(r.files['src/game/Main.java'],/JARVIS_SMOKE_MARKER/);});
