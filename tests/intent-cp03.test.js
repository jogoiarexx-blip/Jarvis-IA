import test from 'node:test';
import assert from 'node:assert/strict';
import {CP03_TRAIN,CHALLENGE,trainDeep,activationGate,evaluateDeep,validateDeepBundle,safeDeepPrediction} from '../src/intent-deep.js';
import {TRAIN,HOLDOUT,LEGACY_HOLDOUT} from '../src/intent-v2-data.js';
import {words} from '../src/intent-v2.js';
import {SCHOOL_TEST,SCHOOL_FINAL} from '../src/intent-school-data.js';
import {ROUND3_TEST} from '../src/intent-school-round3-data.js';
import {CALIBRATION,EVALUATION} from '../src/confidence-data.js';
import {ENSEMBLE_EVALUATION} from '../src/ensemble-data.js';
import {planAdaptive,trainAdaptive} from '../src/adaptive-learning.js';

const other=[SCHOOL_TEST,SCHOOL_FINAL,ROUND3_TEST,EVALUATION,ENSEMBLE_EVALUATION];
const classic=trainDeep().state;
const result=trainDeep([],{version:2});
const model=result.state;
test('CP03 mantém 392 frases distintas e separadas das avaliações',()=>{
 const key=r=>words(r.text).join(' ');
 const seen=new Set([...TRAIN,...CP03_TRAIN].map(key));
 assert.equal(seen.size,392);
 assert.equal(result.trainCount,seen.size);
 for(const row of [HOLDOUT,LEGACY_HOLDOUT,CHALLENGE,CALIBRATION,...other].flat())assert.ok(!seen.has(key(row)),row.text);
 assert.throws(()=>trainDeep([CP03_TRAIN[0]],{version:2}));
 assert.throws(()=>trainDeep([],{version:3}));
});
test('CP03 melhora o desafio com os critérios anteriores',()=>{
 const a=activationGate(classic),b=activationGate(model);
 assert.equal(b.ok,true);
 assert.ok(b.challenge.correct>a.challenge.correct);
 assert.ok(b.challenge.wrongAccepted<a.challenge.wrongAccepted);
 for(const rows of [HOLDOUT,LEGACY_HOLDOUT,...other]){
  const before=evaluateDeep(classic,rows),after=evaluateDeep(model,rows);
  assert.ok(after.correct>=before.correct);
  assert.ok(after.wrongAccepted<=before.wrongAccepted);
 }
});
test('CP03 preserva modelos antigos e restrições de sugestão',()=>{
 for(const state of [classic,model]){
  const saved=JSON.stringify({enabled:false,model:state});
  assert.equal(JSON.stringify(validateDeepBundle(JSON.parse(saved))),saved);
  for(const q of ['publique o pacote','não transforme em png','execute meu projeto','converta em png ou jpeg'])assert.equal(safeDeepPrediction(state,q).label,null);
 }
 assert.ok(validateDeepBundle({enabled:true,model}).enabled);
});
test('CP03 mantém currículo na aprendizagem adaptativa e separa validação',()=>{
 const base={enabled:false,model};
 const fixes=[{text:'catalogue os recursos do mapa oeste',label:'inventory'}];
 const validation=[{text:'liste os itens do cenário leste',label:'inventory'},{text:'qual o cardápio da cantina',label:'unknown'},{text:'copie as letras da foto da parede',label:'text'},{text:'inspecione dimensões da gravação local',label:'analyze'}];
 assert.throws(()=>planAdaptive(base,fixes,[...validation,CP03_TRAIN[0]]));
 const {candidate}=trainAdaptive(planAdaptive(base,fixes,validation),true);
 assert.equal(candidate.version,2);
 assert.deepEqual(candidate.examples,fixes);
});
