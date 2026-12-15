import test from 'node:test';
import assert from 'node:assert/strict';
import {planFeature,exportFeature} from '../src/game-feature.js';
import {zipGeneratedFiles} from '../src/java-game-generator.js';
import {openGameZip} from '../src/game-zip.js';
const path='jogo/ação/index.html';
const page='<html><head></head><body>Jogo</body></html>';
const files=(extra={})=>openGameZip(zipGeneratedFiles({[path]:page,'img.png':new Uint8Array([255,10]),...extra}));
test('CP10 · plano, revisão e dois arquivos criados junto à página',async()=>{
 const project=await files();
 const plan=await planFeature(project,path,{fps:true,timer:true,full:true});
 assert.equal(plan.test.length,3);
 await assert.rejects(()=>exportFeature(project,plan,false),/aprove/);
 const result=await openGameZip(await exportFeature(project,plan,true));
 assert.equal(result.files.length,4);
 assert.equal(await project.files[0].text(),page);
 assert.match(await result.files[0].text(),/jarvis-painel.js/);
 assert.equal(result.files[2].webkitRelativePath,'jogo/ação/jarvis-painel.js');
 assert.deepEqual(await result.files[1].arrayBuffer(),await project.files[1].arrayBuffer());
 await assert.rejects(()=>planFeature(result,path,{fps:true}),/referencia/);
 plan.changes[plan.js]='outro';
 await assert.rejects(()=>exportFeature(project,plan,true),/alterada/);
});
test('CP10 · evita sobrescrever fontes e recusa integração ambígua',async()=>{
 const project=await files();
 await assert.rejects(()=>planFeature(project,path,{}),/recurso/);
 async function attempt(extra){return planFeature(await files(extra),path,{full:true});}
 await assert.rejects(()=>attempt({'jogo/ação/Jarvis-painel.js':'meu código'}),/existe/);
 await assert.rejects(()=>attempt({[path]:page+page}),/fechamentos/);
 await assert.rejects(()=>attempt({[path]:'<base href="/">'+page}),/base/);
});
