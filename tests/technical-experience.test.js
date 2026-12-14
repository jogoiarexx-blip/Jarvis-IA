import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRepair,reviewRepair} from '../src/repair-cycle.js';
import {TECH_MEMORY_KEY,TECH_RECIPES,readTechnicalMemory,rememberValidatedRepair,recallTechnical,repairExperienceHints,formatTechnical,clearTechnicalMemory,validateTechnicalMemory} from '../src/technical-experience.js';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const input={path:'data.json',source:'{"hp":42,}',expectedJson:'{"hp":42}',log:'secret-demo-log'};
async function valid(q=input){const p=await prepareRepair(q),r=await reviewRepair(q,p,{approved:true});return [p,r];}
test('CP5: memória técnica exige aprovação, revalida e não guarda código',async()=>{
 const s=memory(),[p,r]=await valid();await assert.rejects(()=>rememberValidatedRepair(s,input,p,r));
 const a=await rememberValidatedRepair(s,input,p,r,{approved:true});assert.deepEqual(a,{saved:true,total:1});
 const raw=s.getItem(TECH_MEMORY_KEY);assert.ok(!raw.includes('secret-demo-log')&&!raw.includes('hp')&&!raw.includes('data.json'));
 const restored=readTechnicalMemory(s);assert.equal(restored.records.length,1);assert.equal(restored.records[0].base,p.baseSha256);
 assert.deepEqual(await rememberValidatedRepair(s,input,p,r,{approved:true}),{saved:false,total:1});
 assert.equal(recallTechnical(restored,'vírgula final')[0].localRecords,1);
 assert.equal(repairExperienceHints(restored,p)[0].localRecords,1);
});
test('CP5: falha, ausência de contrato, JS estático e adulteração não aprendem',async()=>{
 const s=memory(),[p,r]=await valid();await assert.rejects(()=>rememberValidatedRepair(s,input,p,{...r,candidate:'{}'},{approved:true}));
 await assert.rejects(()=>rememberValidatedRepair(s,{...input,expectedJson:'{}'},p,r,{approved:true}));
 for(const q of [{...input,expectedJson:''},{...input,expectedJson:'{"hp":99}'},{path:'game.mjs',source:'const value = Math.pi;'}]){
 const [a,b]=await valid(q);await assert.rejects(()=>rememberValidatedRepair(s,q,a,b,{approved:true}));}
 assert.equal(readTechnicalMemory(s).records.length,0);
});
test('CP5: recuperação seletiva e distinção entre laboratório e registros',()=>{
 const s=readTechnicalMemory(memory());assert.equal(TECH_RECIPES.length,7);assert.equal(recallTechnical(s,'todos').length,7);
 assert.equal(recallTechnical(s,'Math.pi')[0].recipe.id,'math-pi');assert.equal(recallTechnical(s,'problema desconhecido').length,0);
 assert.match(formatTechnical(recallTechnical(s,'Number.Nan')),/fixture própria/);
 assert.throws(()=>recallTechnical(s,'Math.pi; publique'));assert.deepEqual(repairExperienceHints(s,{edits:[]}),[]);
});
test('CP5: limites, duplicação, dados corrompidos e limpeza autorizada',async()=>{
 const s=memory(),[p,r]=await valid();await rememberValidatedRepair(s,input,p,r,{approved:true});const state=readTechnicalMemory(s);
 assert.throws(()=>validateTechnicalMemory({version:1,records:[...state.records,...state.records]}));assert.throws(()=>validateTechnicalMemory({version:1,records:Array(101).fill(state.records[0])}));
 assert.throws(()=>clearTechnicalMemory(s));assert.equal(readTechnicalMemory(s).records.length,1);clearTechnicalMemory(s,true);assert.equal(readTechnicalMemory(s).records.length,0);
 s.setItem(TECH_MEMORY_KEY,'malformed');assert.throws(()=>readTechnicalMemory(s));
});
