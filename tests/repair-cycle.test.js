import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRepair,reviewRepair,exportRepair} from '../src/repair-cycle.js';
import {runRepairLab} from '../scripts/repair-lab.mjs';
const req={path:'data.json',source:'{"hp":42,"items":[1,2,],}',expectedJson:'{"items":[1,2],"hp":42}'};
test('CP3: regressão JSON real, contrato estrutural, revisão e exportação',async()=>{
 const p=await prepareRepair(req);assert.equal(p.edits.length,2);await assert.rejects(()=>reviewRepair(req,p));const r=await reviewRepair(req,p,{approved:true});
 assert.equal(r.report.functional,'contrato JSON aprovado');assert.equal(r.report.rollbackVerified,true);assert.equal(r.report.attempts.length,1);assert.deepEqual(JSON.parse(r.candidate),JSON.parse(req.expectedJson));
 const x=await exportRepair(req,p,r,{approved:true});assert.equal(x.original,req.source);assert.equal(x.candidate,r.candidate);
 await assert.rejects(()=>exportRepair(req,p,{...r,candidate:'{}'},{approved:true}));await assert.rejects(()=>reviewRepair({...req,expectedJson:'{}'},p,{approved:true}));
});
test('CP3: contrato divergente descarta a candidata, sem tentativa repetida',async()=>{
 const q={...req,expectedJson:'{"hp":43}'},p=await prepareRepair(q),r=await reviewRepair(q,p,{approved:true});
 assert.equal(r.candidate,null);assert.equal(r.report.functional,'contrato JSON reprovado');assert.equal(r.report.attempts.length,1);assert.match(r.report.status,/original preservado/);
 await assert.rejects(()=>exportRepair(q,p,r,{approved:true}));
});
test('CP3: JS enviado não executado, aprovação somente estática e log separado',async()=>{
 const q={path:'game.mjs',source:'const value = Math.pi;\nthrow Error("NUNCA EXECUTAR");',log:'error C2664: incompatible type'},p=await prepareRepair(q),r=await reviewRepair(q,p,{approved:true});
 assert.equal(r.report.functional,'não executado');assert.match(r.report.status,/teste funcional pendente/);assert.match(r.candidate,/Math.PI/);assert.equal(p.diagnostics.findings[0].id,'MSVC-C2664');
 await assert.rejects(()=>prepareRepair({...q,expectedJson:'42'}));const a=new AbortController();a.abort();await assert.rejects(()=>reviewRepair(q,p,{approved:true,signal:a.signal}));
});
test('CP3: sem candidata não especula e arquivo protegido é rejeitado',async()=>{
 const q={path:'game.mjs',source:'const value = 42;'},p=await prepareRepair(q),r=await reviewRepair(q,p,{approved:true});assert.equal(r.candidate,null);assert.equal(r.report.attempts.length,0);
 await assert.rejects(()=>prepareRepair({path:'package.json',source:'{"a":1,}'}));
});
test('CP3: laboratório real reproduz, corrige e restaura 7 falhas fixas',async()=>{
 const r=await runRepairLab();assert.equal(r.cases.length,7);for(const c of r.cases){assert.notEqual(c.beforeExit,0);assert.equal(c.afterExit,0);assert.equal(c.restoredExit,c.beforeExit);assert.equal(c.attempts,1);}console.log('REPAIR_LAB_OK '+r.cases.length);
});
