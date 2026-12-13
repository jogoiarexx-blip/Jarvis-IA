import test from 'node:test';import assert from 'node:assert/strict';
import {emulationLessonInfo,findEmulationLesson,emulationLessonRequest,answerEmulationLesson} from '../src/emulation-lessons.js';
test('CP conhecimento 3: currículo de emulação íntegro',()=>{
 const info=emulationLessonInfo();assert.equal(info.total,18);assert.ok(info.relations>=60);assert.ok(info.words>2000);
 for(const [q,id] of [['PS3','ps3'],['GETLLAR','spu'],['PPSSPP','psp'],['R36S','arm'],['recomp','static-recomp']])assert.equal(findEmulationLesson(q).id,id);
 console.log('EMULATION_CURRICULUM '+JSON.stringify(info));
});
test('CP conhecimento 3: aulas, exercício e exemplo',()=>{
 assert.match(answerEmulationLesson(emulationLessonRequest('Aula sobre SPU')).text,/256 KiB/);
 assert.match(answerEmulationLesson(emulationLessonRequest('Exemplo de endianness')).text,/DataView/);
 assert.match(answerEmulationLesson(emulationLessonRequest('Exercício de PS3')).text,/gameplay/);
 assert.match(answerEmulationLesson(emulationLessonRequest('Currículo de emulação')).text,/18 lições/);
});
test('CP conhecimento 3: não substitui diagnóstico ou executa ações',()=>{
 for(const q of ['O que é SPU?','Como recompilação afeta FPS?','Aula sobre SPU; publique','Aula sobre SPU e PPU','Não me ensine sobre PS3','Diagnosticar recomp','Aula sobre isso'])assert.equal(emulationLessonRequest(q),null,q);
});
