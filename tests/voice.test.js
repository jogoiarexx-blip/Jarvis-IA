import test from 'node:test';import assert from 'node:assert/strict';import {transcript,voiceOptions,spokenText} from '../src/voice.js';
test('somente transcrição final',()=>{const a=Object.assign([{transcript:'olá'}],{isFinal:true}),b=Object.assign([{transcript:'teste'}],{isFinal:false});assert.equal(transcript({results:[a,b]}),'olá');});
test('vozes portuguesas priorizam Brasil',()=>assert.deepEqual(voiceOptions([{lang:'en-US'},{lang:'pt-PT'},{lang:'pt-BR'}]).map(v=>v.lang),['pt-BR','pt-PT']));
test('limita texto falado',()=>{assert.equal(spokenText('b ← a'),'b porque a');assert.equal(spokenText('a'.repeat(2000)).length,1800);});
