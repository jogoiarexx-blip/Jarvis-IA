import test from 'node:test';import assert from 'node:assert/strict';import {profile,styleReply,voiceState} from '../src/personality.js';
test('perfil validado',()=>assert.deepEqual(profile({name:' Ana ',tone:'invalid'}),{name:'Ana',tone:'formal'}));
test('estilo preserva resposta',()=>assert.ok(styleReply('fato original',{tone:'technical'}).endsWith('fato original')));
test('estado de voz real',()=>{assert.equal(voiceState('Escutando...'),'listening');assert.equal(voiceState('Falando...'),'speaking');assert.equal(voiceState('erro'),'idle');});
