import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {REASONING_EDGES} from '../src/reasoning-school-data.js';
import {reasonPath,parseReasoningSchool,answerReasoningSchool} from '../src/reasoning-school.js';
import {listTechnical} from '../src/technical-library.js';
const report=JSON.parse(readFileSync(new URL('../reports/reasoning-school-checks.json',import.meta.url),'utf8'));
test('relações ensinadas referenciam conceitos existentes, condições e testes',()=>{
 const ids=new Set(listTechnical().map(n=>n.id)),pairs=new Set();
 assert.equal(REASONING_EDGES.length,24);
 for(const e of REASONING_EDGES){assert.ok(ids.has(e.from)&&ids.has(e.to)&&e.from!==e.to);assert.ok(e.claim&&e.condition&&e.check&&e.source);const key=e.from+'>'+e.to;assert.ok(!pairs.has(key));pairs.add(key);}
});
test('reproduz os 16 casos de raciocínio, rejeição e caminhos ordenados',()=>{
 for(const row of report.rows){
  const a=answerReasoningSchool(parseReasoningSchool(row.question)),actual=a?a.segments.flatMap((s,i)=>s.path?.ids.slice(i?1:0)||[]):null;
  assert.deepEqual(actual,row.expected,row.question);
  if(a){assert.match(a.text,/Condição:/);assert.match(a.text,/Como verificar:/);assert.match(a.text,/não prova de causalidade transitiva/);}
 }
});
test('não inverte caminhos, respeita profundidade e mostra lacunas',()=>{
 assert.equal(reasonPath('fps','lod'),null);assert.equal(reasonPath('pool','fps',{maxDepth:2}),null);assert.throws(()=>reasonPath('pool','fps',{maxDepth:4}));
 const a=answerReasoningSchool(parseReasoningSchool('Qual a relação entre KTX2, VRAM e Git?'));
 assert.equal(a.segments.length,2);assert.equal(a.segments[1].path,null);assert.match(a.text,/Não encontrei cadeia direcionada/);
});