import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';import {join} from 'node:path';import {tmpdir} from 'node:os';
import {prepareDesktop,ELECTRON_VERSION} from '../scripts/prepare-web-desktop.mjs';
import policy from '../desktop/web/desktop-policy.cjs';
test('CP4 desktop: paths locais e bloqueio de URL externa',()=>{
 const root=join(tmpdir(),'game');
 assert.equal(policy.resolveAsset(root,'jarvis-game://game/assets/a.js'),join(root,'assets','a.js'));
 assert.equal(policy.resolveAsset(root,'jarvis-game://game/'),join(root,'index.html'));
 for(const u of ['https://example.com/a','jarvis-game://other/a','jarvis-game://game/%2e%2e%2fsecret','jarvis-game://game/%5c..%5csecret','jarvis-game://game/C:%5ca','jarvis-game://game/.git/config'])assert.equal(policy.resolveAsset(root,u),null,u);
 assert.equal(policy.validId('carga-pesada'),true);assert.equal(policy.validId('../bad'),false);
});
test('CP4 desktop: copia apenas build web e preserva bytes',()=>{
 const root=mkdtempSync(join(tmpdir(),'jarvis-web-'));try{const src=join(root,'web'),dst=join(root,'app');mkdirSync(src);mkdirSync(join(src,'assets'));writeFileSync(join(src,'index.html'),'<canvas></canvas>');writeFileSync(join(src,'assets','x.bin'),Buffer.from([0,1,255]));
 const r=prepareDesktop(src,'my-game',dst);assert.equal(r.files,2);assert.equal(r.engine,'Electron '+ELECTRON_VERSION);assert.deepEqual(readFileSync(join(dst,'game/assets/x.bin')),Buffer.from([0,1,255]));
 const main=readFileSync(join(dst,'main.cjs'),'utf8');assert.match(main,/nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true/);assert.match(main,/setWindowOpenHandler/);assert.throws(()=>prepareDesktop(src,'my-game',dst));assert.throws(()=>prepareDesktop(src,'my-game',join(src,'bad')));
 writeFileSync(join(src,'evil.exe'),'x');assert.throws(()=>prepareDesktop(src,'my-game',join(root,'app2')),/Arquivo não web/);
 }finally{rmSync(root,{recursive:true,force:true});}
});
