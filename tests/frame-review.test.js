import test from 'node:test';
import assert from 'node:assert/strict';
import {auditGameFiles} from '../src/game-optimization.js';
import {reviewFrames,compareFrames} from '../src/frame-review.js';
const scan=(text,path='main.js')=>reviewFrames([{path,text}]);
test('CP07 · callback longo, declaração posterior e escopo real',async()=>{
 const src='requestAnimationFrame(desenhar);\nfunction desenhar(){\n'+'\n'.repeat(60)+' for(const x of itens) new THREE.Vector3();\n}\nfunction preparar(){new THREE.Texture();}';
 const r=scan(src);
 assert.equal(r.total,1);
 assert.equal(r.findings[0].line,63);
 assert.ok(r.findings[0].direct&&r.findings[0].loop);
 const audit=await auditGameFiles([new File(['function animate(){}\nfunction iniciar(){new THREE.Vector3();}'],'main.js')]);
 assert.equal(audit.frames.total,0);
 assert.deepEqual(audit.recommendations,[]);
});
test('CP07 · não executa o programa nem confunde texto e comentários com chamadas',()=>{
 const r=scan('throw Error("não execute"); function tick(){/* setTimeout(f) */ const v="new THREE.Mesh()"; function outra(){setInterval(x,1)} }');
 assert.equal(r.scanned,1);assert.equal(r.total,0);
});
test('CP07 · ordena prioridades e preserva exemplos e testes',()=>{
 const r=scan(`renderer.setAnimationLoop(()=>{
  console.log(x); list.forEach(x=>new THREE.Color());
  addEventListener('resize', onResize);
  localStorage.setItem('id', x); document.querySelector('.hud');
  ctx.getImageData(x,y,1,1); setTimeout(f,100); new THREE.BoxGeometry();
  renderer.setSize(w,h); textureLoader.load('a');
 });`);
 assert.equal(r.total,10);assert.equal(r.findings[0].priority,1);
 assert.ok(r.findings.every(f=>f.direct&&f.example&&f.check&&f.column>0));
 assert.equal(r.findings.find(f=>f.id==='vector').loop,true);
});
test('CP07 · erro sintático tem posição e não produz comparação enganosa',()=>{
 const r=scan('const x=0;\nlet = ;');
 assert.equal(r.errors[0].line,2);
 assert.throws(()=>compareFrames(r,r));
 assert.equal(scan('let x: string','main.ts').scanned,0);
 assert.throws(()=>compareFrames(scan(''),scan('','outro.js')),/mesmos caminhos/);
});
test('CP07 · comparação não depende do número da linha',()=>{
 const r=scan('function tick(){setTimeout(fn,500);new THREE.Vector3()}');
 const b=scan('\n\nfunction tick(){new THREE.Vector3()}');
 assert.deepEqual(compareFrames(r,b).map(x=>[x.before,x.after]),[[1,0]]);
 assert.equal(compareFrames(b,r)[0].after,1);
 assert.equal(b.findings[0].direct,false);
});
test('CP07 · alerta truncado bloqueia comparação e preserva prioridades',()=>{
 const r=scan('function update(){'+'console.debug(x);'.repeat(150)+'setInterval(f,10)}');
 assert.equal(r.total,151);assert.equal(r.findings.length,100);assert.equal(r.findings[0].id,'timer');
 assert.throws(()=>compareFrames(r,r));
});
test('CP07 · distingue nome divergente, arquivo ausente e sufixo de versão',async()=>{
 const r=await auditGameFiles([new File(["import './motor.js';\nimport './ausente.mjs';\nimport './Motor.js?v=2';"],'main.js'),new File(['export const x=1;'],'Motor.js')]);
 assert.deepEqual(r.frames.imports.map(x=>[x.line,x.match]),[[1,'Motor.js'],[2,null]]);
});
