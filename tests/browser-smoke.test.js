import test from 'node:test';import assert from 'node:assert/strict';
import {createServer} from 'node:http';import {spawn} from 'node:child_process';import {existsSync,readFileSync,mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,resolve,sep} from 'node:path';import {fileURLToPath} from 'node:url';
const executable=[process.env.CHROME_BIN,'/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/opt/google/chrome/chrome'].find(p=>p&&existsSync(p));
async function runPage(page){
 assert.ok(executable,'Chromium obrigatório no CI; configure CHROME_BIN ou instale navegador compatível');
 const root=fileURLToPath(new URL('../',import.meta.url)),profile=mkdtempSync(join(tmpdir(),'jarvis-smoke-'));let finish,child,timer;const result=new Promise(r=>finish=r);
 const server=createServer((req,res)=>{if(req.method==='POST'&&req.url==='/__smoke_result'){let data='';req.on('data',c=>{data+=c;if(data.length>100000)req.destroy();});req.on('end',()=>{res.end('ok');try{finish(JSON.parse(data));}catch{finish({ok:false,error:'JSON inválido'});}});return;}
 try{const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root.endsWith(sep)?root:root+sep))throw Error('path');const ext=path.split('.').pop();res.setHeader('Content-Type',({html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8'})[ext]||'text/plain; charset=utf-8');res.end(readFileSync(path));}catch{res.statusCode=404;res.end('not found');}});
 try{await new Promise(r=>server.listen(0,'127.0.0.1',r));child=spawn(executable,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--user-data-dir='+profile,'http://127.0.0.1:'+server.address().port+'/tests/'+page],{stdio:'ignore'});child.on('error',e=>finish({ok:false,error:e.message}));child.on('exit',code=>finish({ok:false,error:'Chromium saiu: '+code}));timer=setTimeout(()=>finish({ok:false,error:'timeout de smoke'}),85000);const r=await result;assert.equal(r.ok,true,JSON.stringify(r));return r;}
 finally{clearTimeout(timer);if(child&&!child.killed)child.kill('SIGKILL');server.closeAllConnections();await new Promise(r=>server.close(r));try{rmSync(profile,{recursive:true,force:true});}catch{}}
}
const options={skip:!executable&&!process.env.CI,timeout:100000};
test('Chromium: conversas em português e perfil de carregamento',options,async()=>{
 const r=await runPage('ptbr-browser.html');
 console.log('PERFIL_PTBR',JSON.stringify(r.metrics),r.passed,JSON.stringify(r.failed));
 assert.equal(r.contextTurns,35);
 console.log('CONTEXTO_PTBR',r.contextTurns);
 assert.deepEqual(r.failed,[],JSON.stringify(r.samples));
});
test('Chromium: integração real da interface e Worker CP40',options,async()=>{
 const r=await runPage('browser-smoke.html');
 assert.ok(r.checks.length>=215,'Cobertura de smoke inferior à referência 0.8.2');
 console.log('Smoke Chromium:',r.checks.length,'verificações aprovadas');
});
