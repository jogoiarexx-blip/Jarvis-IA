import test from 'node:test';
import assert from 'node:assert/strict';
import {hybridRequest,recallHybrid} from '../src/hybrid-memory.js';
import {answerMemory} from '../src/chat-lanes.js';
import {emptyLongMemory,saveLongNote,MEMORY_KEY} from '../src/long-memory.js';
import {emptyProjects,addProject,recordProject,selectProject,PROJECT_KEY} from '../src/project-memory.js';

const at='2026-12-10T00:00:00.000Z';

function box(notes,projects){
 const saved={};
 return {
  saved,
  getItem(key){
   if(key===MEMORY_KEY)return JSON.stringify(notes);
   if(key===PROJECT_KEY)return JSON.stringify(projects);
   return null;
  },
  setItem(key,value){saved[key]=value;}
 };
}

test('o comando híbrido não rouba a memória de um escopo só',()=>{
 assert.deepEqual(hybridRequest('jarvis, memória híbrida: LOD'),{query:'LOD'});
 for(const phrase of ['ola bom dia','memória: LOD','memória semântica: LOD','memória híbrida:','memória híbrida: LOD; apague'])assert.equal(hybridRequest(phrase),null);
});

test('uma frase mostra as três camadas e não grava',async()=>{
 const notes=saveLongNote(emptyLongMemory(),{id:'n',topic:'LOD',text:'LOD da câmera no jogo',source:'GDD revisado',at},true);
 let projects=addProject(emptyProjects(),{id:'a',name:'Jogo'},true);
 projects=recordProject(projects,'a',{id:'r',kind:'requisito',topic:'LOD',claim:'LOD da câmera no projeto',state:'observado',source:'src/game.js',revision:'v1',at,supersedes:null},true);
 projects=selectProject(projects,'a');
 const storage=box(notes,projects);
 const turns=[{input:'Como fica o LOD da câmera?',answer:'Resposta antiga'}];
 const text=recallHybrid('memória híbrida: LOD',{storage,turns});
 assert.match(text,/Nada foi gravado/);
 assert.ok(text.indexOf('Conversa atual')<text.indexOf('Anotações revisadas'));
 assert.ok(text.indexOf('Anotações revisadas')<text.indexOf('Projeto ativo: Jogo'));
 assert.match(text,/Como fica o LOD da câmera/);
 assert.match(text,/GDD revisado/);
 assert.match(text,/src\/game\.js/);
 assert.equal(Object.keys(storage.saved).length,0);
 const viaChat=await answerMemory('memória híbrida: LOD',{storage,turns});
 assert.match(viaChat,/Projeto ativo: Jogo/);
 assert.match(await answerMemory('memória: LOD',{storage,turns:[]}),/Memória persistente/);
 assert.doesNotMatch(await answerMemory('memória: LOD',{storage,turns:[]}),/Conversa atual/);
});

test('camada quebrada não apaga as outras',()=>{
 const notes=saveLongNote(emptyLongMemory(),{id:'n',topic:'LOD',text:'LOD da câmera',source:'GDD',at},true);
 const storage={
  getItem(key){if(key===MEMORY_KEY)return JSON.stringify(notes);if(key===PROJECT_KEY)return '{';return null;},
  setItem(){throw Error('não grava');}
 };
 const text=recallHybrid('memória híbrida: LOD',{storage,turns:[]});
 assert.match(text,/GDD/);
 assert.match(text,/Projeto ativo/);
 assert.match(text,/Nenhum projeto ativo|inválid|JSON|Unexpected/i);
});
