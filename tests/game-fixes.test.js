import test from 'node:test';
import assert from 'node:assert/strict';
import {auditGameFiles} from '../src/game-optimization.js';
import {planFixes,manualEdit,validateFixes,exportFixes} from '../src/game-fixes.js';
import {reviewFrames} from '../src/frame-review.js';
const js=(text,path='src/main.js')=>({path,text});
const zipEntries=async blob=>{
 const buf=Buffer.from(await blob.arrayBuffer()),files={};
 for(let i=0;buf.readUInt32LE(i)===0x04034b50;){
  const size=buf.readUInt32LE(i+18),n=buf.readUInt16LE(i+26);
  files[buf.toString('utf8',i+30,i+30+n)]=buf.toString('utf8',i+30+n,i+30+n+size);
  i+=30+n+size;
 }
 return files;
};
test('CP08 · nome de módulo, sufixo e seleção parcial no ZIP',async()=>{
 const path='Jogo/ação/início.mjs';
 const files=[js("import './motor.js?v=1';\nconsole.warning(Math.pi);",path),js('export const x=1','Jogo/ação/Motor.js')];
 const {edits}=planFixes(files);
 assert.equal(edits.length,3);
 const chosen=edits.filter(e=>e.before!=='warning');
 const reviewed=validateFixes(files,chosen);
 assert.deepEqual(await zipEntries(exportFixes(files,chosen,reviewed,true)),{[path]:'import "./Motor.js?v=1";\nconsole.warning(Math.PI);'});
 assert.match(files[0].text,/Math.pi/);
 assert.throws(()=>exportFixes(files,edits,reviewed,true),/alterada/);
 assert.throws(()=>exportFixes(files,chosen,reviewed,false),/Confirme/);
 assert.throws(()=>validateFixes(files,[edits[0],edits[0]]),/sobreposição/);
});
test('CP08 · argumentos com efeitos e trechos textuais ficam intactos',()=>{
 const files=[js(`// debugger; Math.pi
const x='Math.pi'; function tick(){console.log(atualizar());console.debug("foto");debugger;}
function start(){console.log(23)}`)];
 const p=planFixes(files,reviewFrames(files).findings);
 assert.equal(p.edits.length,2);
 const text=validateFixes(files,p.edits)['src/main.js'];
 assert.match(text,/console.log\(atualizar\(\)\);void 0;;/);
 assert.match(text,/console.log\(23\)/);
});
test('CP08 · distância só com a cadeia exata',()=>{
 const files=[js('const d=new THREE.Vector3().subVectors(a,b).length(); const x=new THREE.Vector3().subVectors(a(),b).length();')];
 const {edits}=planFixes(files);assert.equal(edits.length,1);
 assert.equal(edits[0].after,'a.distanceTo(b)');
});
test('CP08 · bloqueia código inválido e permite corrigir manualmente sem executar',()=>{
 const f=js('const = 3;'),valid='throw Error("Não executar");';
 assert.equal(planFixes([f]).edits.length,0);
 assert.throws(()=>validateFixes([f],[manualEdit(f,'const x = ;')]),/linha 1/);
 assert.equal(validateFixes([f],[manualEdit(f,valid)])[f.path],valid);
 assert.throws(()=>manualEdit(f,f.text),/Nenhuma/);
 assert.throws(()=>validateFixes([f],[]),/Selecione/);
});
test('CP08 · preserva BOM e CRLF, exclui o texto do relatório',async()=>{
 const old='\uFEFFconst nome="teste privado";\r\nconst p=Math.pi;\r\n';
 let files;
 const report=await auditGameFiles([new File([old],'início.js')],{onSources:s=>files=s});
 assert.equal(files[0].text,old);assert.ok(!JSON.stringify(report).includes('teste privado'));
 const change=manualEdit(files[0],'const nome="teste privado";\nconst p=Math.PI;\n');
 assert.equal(validateFixes(files,[change])['início.js'],old.replace('pi','PI'));
});
test('CP08 · edição nas bordas e validação de caminhos',()=>{
 const samples=['a','a\n','a\nb','a\nb\n','a\nc\nb','b','\na\n','a\n\nb\n'];
 for(const text of samples)for(const target of samples)if(text!==target){
  const f=js(text),change=manualEdit(f,target);
  assert.equal(validateFixes([f],[change])[f.path],target);
 }
 for(const path of ['../a.js','pasta/aux.js','a.html','/main.js','C:/a.js']){
  const f=js('debugger;',path);
  assert.throws(()=>validateFixes([f],[manualEdit(f,'const x=0;')]));
 }
});
test('CP08 · não rebaixa módulo para script ao aceitar uma edição',()=>{
 const f=js('export const x=1;');
 assert.throws(()=>validateFixes([f],[manualEdit(f,'with (x) { y(); }')]),/módulo/);
});
