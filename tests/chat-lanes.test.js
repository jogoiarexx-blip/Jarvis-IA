import test from 'node:test';
import assert from 'node:assert/strict';
import {answerCurriculum,answerMemory,fileLane,gameLane} from '../src/chat-lanes.js';

test('aula de programação continua no mesmo lugar',async()=>{
 const lesson=await answerCurriculum('aula sobre Funções puras');
 assert.equal(lesson.topic,'Funções puras');
 assert.match(lesson.text,/Aula: Funções puras/);
});

test('cumprimento não vira aula',async()=>{
 assert.equal(await answerCurriculum('ola bom dia'),null);
});

test('memória persistente vazia explica que não há anotação',async()=>{
 const storage={getItem:()=>null};
 const text=await answerMemory('memória: LOD',{storage,turns:[]});
 assert.match(text,/Nenhuma anotação persistente/);
});

test('memória da conversa lê só o que a pessoa escreveu',async()=>{
 const storage={getItem:()=>null};
 const text=await answerMemory('memória da conversa: LOD',{storage,turns:[{input:'O que é LOD?',answer:'Resposta histórica'}]});
 assert.match(text,/Memória de trabalho/);
 assert.match(text,/O que é LOD/);
});

test('memória semântica fica na frente da busca comum',async()=>{
 const storage={getItem:()=>null};
 const text=await answerMemory('memória semântica: recursos gráficos',{storage,turns:[]});
 assert.match(text,/Memória semântica persistente/);
});

test('criar protótipo abre o criador e não pega o mundo 3D',()=>{
 assert.deepEqual(gameLane('criar protótipo'),{module:'prototype-gdd',label:'Abrir criador de protótipos'});
 assert.deepEqual(gameLane('criar jogo a partir do gdd'),{module:'prototype-gdd',label:'Abrir criador de protótipos'});
 assert.deepEqual(gameLane('jarvis, gerar prototipo.'),{module:'prototype-gdd',label:'Abrir criador de protótipos'});
 assert.equal(gameLane('criar protótipo 3d'),null);
 assert.equal(gameLane('ola bom dia'),null);
 assert.equal(gameLane('tarefa: converter para webp'),null);
});

test('uma tarefa abre a ferramenta e uma sequência abre o plano',()=>{
 assert.deepEqual(fileLane('tarefa: converter para webp'),{module:'tool-command',label:'Abrir ferramenta',command:'converter para webp'});
 assert.deepEqual(fileLane('tarefa: extrair texto; depois converter'),{module:'flow-command',label:'Abrir plano',command:'extrair texto; depois converter'});
 assert.deepEqual(fileLane('plano: auditar o zip'),{module:'flow-command',label:'Abrir plano',command:'auditar o zip'});
 assert.equal(fileLane('ola bom dia'),null);
 assert.equal(fileLane('memória: LOD'),null);
});

test('cumprimento e pedido incompleto não consultam memória',async()=>{
 const storage={getItem:()=>null};
 assert.equal(await answerMemory('ola bom dia',{storage,turns:[]}),null);
 assert.equal(await answerMemory('memória:',{storage,turns:[]}),null);
 assert.equal(await answerMemory('memória híbrida:',{storage,turns:[]}),null);
});
