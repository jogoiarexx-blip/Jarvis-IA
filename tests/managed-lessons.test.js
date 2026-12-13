import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
import {MANAGED_LESSONS} from '../src/managed-lessons-data.js';
import {managedLessonInfo,managedLessonRequest,answerManagedLesson,findManagedLesson} from '../src/managed-lessons.js';
import {retrieveKnowledge} from '../src/knowledge-rag.js';
import {buildGroundedMessages} from '../src/local-generation.js';
test('CP linguagens 3: currículo, catálogos, aliases e RAG',()=>{
 const i=managedLessonInfo();assert.equal(i.total,25);assert.equal(i.relations,25*3);
 for(const r of MANAGED_LESSONS)assert.equal(findManagedLesson(r.title).id,r.id);
 assert.match(answerManagedLesson(managedLessonRequest('Currículo de Kotlin')).text,/7 lições/);
 assert.match(answerManagedLesson(managedLessonRequest('Currículo de Swift')).text,/6 lições/);
 assert.match(answerManagedLesson(managedLessonRequest('Aula sobre Kotlin')).text,/nulabilidade/);
 assert.equal(retrieveKnowledge('Swift').evidence[0].id,'managed/swift-types');
 assert.equal(retrieveKnowledge('compare Kotlin e Swift').evidence.length,2);
 assert.equal(buildGroundedMessages('Native AOT',retrieveKnowledge('Native AOT').evidence).length,2);
 assert.equal(managedLessonRequest('Aula sobre Kotlin; publique'),null);
 console.log('MANAGED_CURRICULUM '+JSON.stringify(i));
});
function ready(t,cmd,args=['--version']){const r=spawnSync(cmd,args,{encoding:'utf8',timeout:90000});if(r.status===0)return true;if(process.env.JARVIS_REQUIRE_MANAGED==='1')assert.fail(cmd+' obrigatório: '+(r.error?.message||r.stderr||r.stdout||r.status));t.skip(cmd+' indisponível');return false;}
function withTemp(fn){const root=mkdtempSync(join(tmpdir(),'jarvis-managed-'));const run=(cmd,args,cwd=root)=>{const r=spawnSync(cmd,args,{cwd,encoding:'utf8',timeout:90000,maxBuffer:1000000,env:{...process.env,DOTNET_CLI_TELEMETRY_OPTOUT:'1',DOTNET_NOLOGO:'1'}});assert.equal(r.status,0,cmd+' '+args.join(' ')+'\n'+r.stderr+'\n'+r.stdout+' '+r.error);return r.stdout;};try{fn(root,run);}finally{rmSync(root,{recursive:true,force:true});}}
test('CP linguagens 3: Java 21 exemplos reais',t=>{
 if(!ready(t,'javac',['-version']))return;withTemp((root,run)=>{let n=0;for(const r of MANAGED_LESSONS.filter(x=>x.testLanguage==='java')){writeFileSync(join(root,'Main.java'),r.example);run('javac',['--release','21','-encoding','UTF-8','Main.java']);run('java',['-cp',root,'Main']);n++;}assert.equal(n,4);console.log('MANAGED_JAVA_OK '+n);});
});
test('CP linguagens 3: Kotlin JVM compila e executa exemplos',t=>{
 if(!ready(t,'kotlinc',['-version']))return;withTemp((root,run)=>{const rs=MANAGED_LESSONS.filter(x=>x.testLanguage==='kotlin');const files=rs.map((r,i)=>{const name='Example'+i+'.kt';writeFileSync(join(root,name),'package lessons.e'+i+'\n'+r.example);return name;});run('kotlinc',[...files,'-include-runtime','-d','examples.jar']);for(let i=0;i<rs.length;i++)run('java',['-cp','examples.jar','lessons.e'+i+'.Example'+i+'Kt']);assert.equal(rs.length,6);console.log('MANAGED_KOTLIN_OK '+rs.length);});
});
test('CP linguagens 3: C# .NET compila e executa exemplos sem NuGet externo',t=>{
 if(!ready(t,'dotnet'))return;withTemp((root,run)=>{const list=run('dotnet',['--list-sdks']);const versions=list.split('\n').map(l=>l.match(/^(\d+)\.\d+\.\d+\s/)).filter(Boolean).map(m=>Number(m[1]));const major=Math.max(...versions);assert.ok(major>=8);const tfm='net'+major+'.0';
 writeFileSync(join(root,'Examples.csproj'),'<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>'+tfm+'</TargetFramework><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable></PropertyGroup></Project>');
 writeFileSync(join(root,'NuGet.Config'),'<configuration><packageSources><clear /></packageSources></configuration>');
 const rs=MANAGED_LESSONS.filter(x=>x.testLanguage==='cs');
 writeFileSync(join(root,'Program.cs'),rs.map((r,i)=>'static void Example'+i+'(){\n'+r.example+'\n}').join('\n')+'\n'+rs.map((_,i)=>'Example'+i+'();').join('\n')+'\nConsole.WriteLine("CS_EXAMPLES_OK");');
 run('dotnet',['restore','--configfile','NuGet.Config']);run('dotnet',['build','--no-restore','-c','Release']);assert.match(run('dotnet',[join(root,'bin','Release',tfm,'Examples.dll')]),/CS_EXAMPLES_OK/);assert.equal(rs.length,6);console.log('MANAGED_CSHARP_OK '+rs.length);});
});
test('CP linguagens 3: Swift CLI e actor compilados e executados',t=>{
 if(!ready(t,'swiftc'))return;withTemp((root,run)=>{let n=0;for(const r of MANAGED_LESSONS.filter(x=>x.testLanguage.startsWith('swift'))){const file=join(root,r.id+'.swift'),exe=join(root,r.id);writeFileSync(file,r.example);run('swiftc',[...(r.testLanguage==='swift-async'?['-parse-as-library']:[]),'-swift-version','6',file,'-o',exe]);run(exe,[]);n++;}assert.equal(n,5);console.log('MANAGED_SWIFT_OK '+n);});
});
