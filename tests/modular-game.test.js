import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,dirname} from 'node:path';import {spawnSync} from 'node:child_process';
import {MODULES,planModularGame,generateModularGame,zipModularGame} from '../src/modular-game.js';
const base={title:'Arena Modular',modules:['quest','effects','lod'],hp:100,cooldown:500,goal:3};
test('composição modular: dependências, ordem, aprovação e limites',()=>{
 const p=planModularGame(base);assert.deepEqual(p.modules.map(x=>x.id),['combat','inventory','quest','effects','lod']);assert.deepEqual(p.modules.filter(x=>x.automatic).map(x=>x.id),['combat','inventory']);
 assert.throws(()=>generateModularGame(base,p,false));assert.throws(()=>generateModularGame({...base,goal:8},p,true));assert.throws(()=>planModularGame({...base,modules:['../x']}));assert.throws(()=>planModularGame({...base,title:'<script>'}));assert.throws(()=>planModularGame({...base,hp:0}));
 const r=generateModularGame(base,p,true);assert.ok(r.files['systems/quest.mjs']);assert.ok(r.files['components/health.mjs']);assert.throws(()=>zipModularGame({...r,files:{...r.files,'evil.js':'bad'}}));
});
test('composição modular: ZIP determinístico',async()=>{const p=planModularGame(base),r=generateModularGame(base,p,true),a=new Uint8Array(await zipModularGame(r).arrayBuffer()),b=new Uint8Array(await zipModularGame(r).arrayBuffer());assert.deepEqual(a,b);assert.equal(new DataView(a.buffer).getUint32(0,true),0x04034b50);assert.equal(new DataView(a.buffer).getUint16(a.length-12,true),Object.keys(r.files).length);});
test('composição modular: 32 combinações e dois limites de configuração gerados e executados',()=>{
 const dir=mkdtempSync(join(tmpdir(),'jarvis-modular-'));let count=0;
 try{for(let mask=0;mask<34;mask++){const req={...base,...(mask===32?{hp:1,cooldown:100,goal:1}:mask===33?{hp:1000,cooldown:2000,goal:8}:{}),modules:MODULES.filter((_,i)=>mask>=32||mask&(1<<i)).map(m=>m.id)},p=planModularGame(req),r=generateModularGame(req,p,true),root=join(dir,String(mask));for(const [name,code] of Object.entries(r.files)){const f=join(root,name);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,code);}
 const run=spawnSync(process.execPath,['--test','tests/game.test.mjs'],{cwd:root,encoding:'utf8',timeout:15000,maxBuffer:500000});assert.equal(run.status,0,'combinação '+mask+'\n'+run.stdout+'\n'+run.stderr+' '+run.error);count++;}
 assert.equal(count,34);console.log('MODULAR_COMBINATIONS_OK 32; EDGE_CONFIGS_OK 2');
 }finally{rmSync(dir,{recursive:true,force:true});}
});
