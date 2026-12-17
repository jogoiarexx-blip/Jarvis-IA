import test from 'node:test';
import assert from 'node:assert/strict';
import {zipGeneratedFiles} from '../src/java-game-generator.js';
import {readCorrectionZip,exportCorrectionZip} from '../src/correction-zip.js';
import {prepareCorrections,coordinateImports} from '../src/multifile-corrections.js';

const original='\ufeffexport const fps=60;\r\n';
const png=new Uint8Array([0,255,10,50]);
const sample=(source=original)=>zipGeneratedFiles({
 'src/game.js':source,'src/hud.js':'import {fps} from "./game.js";',
 'img/ação.png':png,'build/game.js':'old','empty/':''
});
const edits=[{kind:'replace',path:'src/game.js',before:'fps',after:'rate'},
 {kind:'create',path:'src/info.mjs',after:'export const version=1;'}];
test('CP23 preserva BOM, CRLF, binários, build, diretórios e originais',async()=>{
 const blob=sample(),{files}=await readCorrectionZip(blob);
 const plan=coordinateImports(prepareCorrections(files,edits),files);
 const {project,files:result}=await readCorrectionZip(await exportCorrectionZip(blob,plan,true));
 assert.equal(result.find(f=>f.path==='src/game.js').text,original.replace('fps','rate'));
 assert.match(result.find(f=>f.path==='src/hud.js').text,/rate as fps/);
 assert.equal(result.find(f=>f.path==='src/info.mjs').text,edits[1].after);
 assert.deepEqual(project.dirs,['empty/']);
 const entry=p=>project.files.find(f=>f.webkitRelativePath===p);
 assert.deepEqual(new Uint8Array(await entry('img/ação.png').arrayBuffer()),png);
 assert.equal(await entry('build/game.js').text(),'old');
 assert.deepEqual((await readCorrectionZip(blob)).files,files);
});
test('CP23 exige aprovação, revisão atual e contratos válidos',async()=>{
 const blob=sample(),{files}=await readCorrectionZip(blob);
 const blocked=prepareCorrections(files,edits),plan=coordinateImports(blocked,files);
 await assert.rejects(exportCorrectionZip(blob,blocked,true),/Bloqueios/);
 await assert.rejects(exportCorrectionZip(blob,plan,false),/Aprove/);
 await assert.rejects(exportCorrectionZip(sample(original+' '),plan,true),/Base mudou/);
 await assert.rejects(exportCorrectionZip(blob,plan,true,()=>{throw Error('Cancelado');}),/Cancelado/);
 plan.files[0].after='outro';
 await assert.rejects(exportCorrectionZip(blob,plan,true),/Plano alterado/);
});
test('CP23 rejeita base parcial, texto inválido e criação em build',async()=>{
 await assert.rejects(readCorrectionZip(sample(' '.repeat(100001))),/Reduza/);
 await assert.rejects(readCorrectionZip(sample(new Uint8Array([255]))));
 const blob=sample(),{files}=await readCorrectionZip(blob);
 const plan=prepareCorrections(files,[{...edits[1],path:'build/info.js'}]);
 await assert.rejects(exportCorrectionZip(blob,plan,true),/excluída/);
});
