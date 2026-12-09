import test from 'node:test';import assert from 'node:assert/strict';
import {TRAIN,HOLDOUT} from '../src/intent-data.js';
import {trainIntent,evaluateIntent,predictIntent,guardedIntent,emptyState,addExample,validateIntentState,PARAMETERS} from '../src/intent-neural.js';
const trained=trainIntent();
test('rede real, pesos finitos e corpus separado',()=>{assert.equal(trained.state.weights.length,PARAMETERS);assert.ok(trained.loss<.3);assert.ok(!HOLDOUT.some(x=>TRAIN.some(y=>x.text===y.text)));assert.ok(evaluateIntent(trained.state).topCorrect>=20);});
test('negações e destino obrigatório não são inferidos',()=>{assert.equal(guardedIntent('não converta para pdf',trained.state).method,'blocked');assert.equal(guardedIntent('converter para rar',trained.state).intent.kind,'clarify');assert.equal(guardedIntent('converter para pdf',trained.state).method,'symbolic');});
test('sugestão neural e rejeição sem vocabulário',()=>{assert.equal(guardedIntent('quero mudar o formato para png',trained.state).intent.kind,'convert');assert.equal(predictIntent(trained.state,'zzzx qqq jjj').label,null);assert.equal(predictIntent(emptyState(),'converter').label,null);});
test('correções e pesos validados',()=>{assert.equal(addExample([],'inspecione o mapa da cidade','audit').length,1);assert.throws(()=>addExample([],HOLDOUT[0].text,'convert'));assert.throws(()=>validateIntentState({version:1,examples:[],weights:[0]}));});
