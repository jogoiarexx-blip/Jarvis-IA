import test from 'node:test';import assert from 'node:assert/strict';
import {gameLessonInfo,findGameLesson,gameLessonRequest,answerGameLesson} from '../src/game-lessons.js';
test('CP conhecimento 2: currículo de jogos íntegro e conectado',()=>{
 const info=gameLessonInfo();assert.equal(info.total,16);assert.ok(info.relations>=45);assert.ok(info.words>2000);
 assert.equal(findGameLesson('nível de detalhe').id,'lod');assert.equal(findGameLesson('KTX2').id,'ktx2');assert.equal(findGameLesson('inexistente'),null);console.log('GAME_CURRICULUM '+JSON.stringify(info));
});
test('CP conhecimento 2: exemplos, limites e verificações',()=>{
 assert.match(answerGameLesson(gameLessonRequest('Aula sobre LOD')).text,/histerese/i);
 assert.match(answerGameLesson(gameLessonRequest('Exemplo de InstancedMesh')).text,/setMatrixAt/);
 assert.match(answerGameLesson(gameLessonRequest('Exercício de streaming')).text,/RAM/);
 assert.match(answerGameLesson(gameLessonRequest('Currículo de jogos')).text,/16 lições/);
});
test('CP conhecimento 2: preserva respostas anteriores e não interpreta ações',()=>{
 for(const q of ['O que é LOD?','Como LOD afeta FPS?','Aula sobre LOD; publique','Aula sobre LOD e GPU','Não me ensine sobre LOD','Otimize meu jogo','Aula sobre isso'])assert.equal(gameLessonRequest(q),null,q);
});
