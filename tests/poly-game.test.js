import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {spawnSync} from 'node:child_process';
import {planPolyGame,generatePolyGame,zipPolyGame} from '../src/poly-game.js';
const base={title:'Arena Ágil',goal:4,difficulty:2,seed:42};
test('CP4: três geradores, parâmetros, aprovação e ZIP',async()=>{
 for(const language of ['rust','csharp','python']){const q={...base,language},p=planPolyGame(q),r=generatePolyGame(q,p,true);assert.ok(r.files['README.md']);assert.throws(()=>generatePolyGame(q,p,false));assert.throws(()=>generatePolyGame({...q,seed:43},p,true));assert.throws(()=>zipPolyGame({...r,files:{...r.files,'extra':'x'}}));const bytes=new Uint8Array(await zipPolyGame(r).arrayBuffer());assert.equal(new DataView(bytes.buffer).getUint32(0,true),0x04034b50);}
 assert.throws(()=>planPolyGame({...base,language:'__proto__'}));assert.throws(()=>planPolyGame({...base,language:'rust',goal:7}));assert.throws(()=>planPolyGame({...base,language:'python',title:'";bad'}));
});
for(const [lang,tool] of [['rust','cargo'],['csharp','dotnet'],['python','python3']]){
 test('CP4: geração, build e gameplay textual '+lang,t=>{
 const check=spawnSync(tool,['--version'],{encoding:'utf8',timeout:90000});if(check.status!==0){if(process.env.JARVIS_REQUIRE_POLY==='1')assert.fail(tool+' obrigatório');t.skip(tool+' ausente');return;}
 const root=mkdtempSync(join(tmpdir(),'jarvis-poly-'));
 try{for(const [i,spec] of [{...base},{...base,goal:6,difficulty:3,seed:4294967295}].entries()){
 const q={...spec,language:lang},r=generatePolyGame(q,planPolyGame(q),true),dir=join(root,String(i));for(const [name,content] of Object.entries(r.files)){const p=join(dir,name);mkdirSync(dirname(p),{recursive:true});writeFileSync(p,content);}
 const run=(cmd,args,input)=>{const o=spawnSync(cmd,args,{cwd:dir,input,encoding:'utf8',timeout:120000,maxBuffer:500000,env:{...process.env,DOTNET_CLI_TELEMETRY_OPTOUT:'1',DOTNET_NOLOGO:'1',CARGO_NET_OFFLINE:'true'}});assert.equal(o.status,0,cmd+' '+o.stderr+'\n'+o.stdout+' '+o.error);return o.stdout;};
 let exe,args;
 if(lang==='rust'){run('cargo',['generate-lockfile','--offline']);run('cargo',['test','--offline','--locked']);run('cargo',['build','--release','--offline','--locked']);exe=join(dir,'target','release','jarvis_grid'+(process.platform==='win32'?'.exe':''));args=[];}
 else if(lang==='csharp'){writeFileSync(join(dir,'NuGet.Config'),'<configuration><packageSources><clear/></packageSources></configuration>');run('dotnet',['restore','--configfile','NuGet.Config']);run('dotnet',['build','--no-restore','-c','Release']);exe='dotnet';args=[join(dir,'bin','Release','net8.0','JarvisGrid.dll')];}
 else{exe='python3';args=['game.py'];}
 assert.match(run(exe,[...args,'--smoke']),new RegExp('JARVIS_GAME_SMOKE_OK '+lang));
 const played=run(exe,args,'dddddd\nr\nswswsw\nq\n');assert.match(played,/STATUS=WON/);assert.match(played,/STATUS=LOST/);assert.match(played,/STATUS=PLAYING/);
 console.log('POLY_GAME_OK '+lang+' config='+i);
 }}finally{rmSync(root,{recursive:true,force:true});}
 });
}
