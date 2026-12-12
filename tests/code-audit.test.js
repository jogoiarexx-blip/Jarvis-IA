import test from 'node:test';import assert from 'node:assert/strict';
import {language,maskSource,analyzeCode,auditProject,validateProject,triageProject} from '../src/code-audit.js';
test('linguagem e comentários/strings ignorados',()=>{assert.equal(language('src/main.ts'),'TypeScript');const r=analyzeCode('a.js','// eval(x)\nconst s="eval(x)";\neval(input);');assert.deepEqual(r.findings.filter(f=>f.id==='dynamic-code').map(f=>f.line),[3]);});
test('dependências e ciclos',()=>{const r=auditProject([{path:'src/a.js',text:"import x from './b.js';\nimport y from './missing.js';"},{path:'src/b.js',text:"import './a.js';"},{path:'package.json',text:'{"dependencies":{"three":"1"}}'}]);assert.equal(r.edges.length,2);assert.equal(r.unresolved.length,1);assert.equal(r.cycles.length,1);assert.deepEqual(r.declared,['three']);});
test('heurísticas de games',()=>{const r=analyzeCode('game.js','function animate(){\n const v=new THREE.Vector3();\n textureLoader.load(url);\n console.log(v);\n}');for(const id of ['frame-allocation','frame-texture','frame-log'])assert.ok(r.findings.some(f=>f.id===id));});
test('delimitadores e JSON inválido',()=>{assert.ok(analyzeCode('x.js','function x(){').findings.some(f=>f.id==='delimiter'));assert.ok(analyzeCode('package.json','{').findings.some(f=>f.id==='invalid-json'));});
test('não executa fontes',()=>{assert.equal(analyzeCode('x.js','throw new Error("não executar");').lines,1);});
test('limites e caminhos',()=>{assert.throws(()=>validateProject([{path:'../x.js',text:''}]));assert.throws(()=>validateProject([{path:'x.js',text:''},{path:'x.js',text:''}]));assert.throws(()=>maskSource('x'.repeat(200001),'JavaScript'));});

test('triagem prioriza menção exata e vizinho de dependência sem inventar causa',()=>{
 const input=[{path:'main.js',text:"import './render.js';"},{path:'render.js',text:'function animate(){\n textureLoader.load(url);\n}'},{path:'other.js',text:'const x=1;'},{path:'notmain.js',text:'const y=2;'}];
 const r=triageProject(input,{symptom:'desempenho',problem:'Erro em main.js:22'});
 assert.equal(r.candidates[0].path,'main.js');assert.ok(r.candidates.find(x=>x.path==='render.js').reasons.some(x=>x.kind==='dependência de arquivo mencionado'));assert.deepEqual(r.unranked,['notmain.js','other.js']);assert.match(r.warning,/não probabilidade/);
});
test('triagem não inventa candidato sem evidência e distingue dependência ausente',()=>{
 const input=[{path:'main.js',text:"import './missing.js';"},{path:'other.js',text:'const x=1;'}];
 assert.equal(triageProject(input,{symptom:'rede',problem:'sem conexão'}).candidates.length,0);
 const r=triageProject(input,{symptom:'inicialização',problem:'não abre'});assert.equal(r.candidates[0].path,'main.js');assert.equal(r.unresolved.length,1);assert.match(r.warning,/fora da amostra/);
 assert.throws(()=>triageProject(input,{symptom:'outro',problem:'erro'}));
});
