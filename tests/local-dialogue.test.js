import test from 'node:test';
import assert from 'node:assert/strict';
import {basicDialogue,dialogueCorrection,dialogueFollowup,preferenceRequest,voiceCommand} from '../src/local-dialogue.js';
import {evaluateContext,trainContext} from '../src/context-neural.js';
import {responsePreference,setResponsePreference} from '../src/long-memory.js';
import {emptyArchive,saveConversation,validateArchive,exportConversation,importConversation} from '../src/chat-archive.js';
import {Conversation} from '../src/context.js';

test('perguntas básicas, escrita informal e cálculos',()=>{
 const cases=[
 ['Oi Jarves, oq e uma IA?',/Inteligência artificial/],
 ['vc sabe qnt e 13x6?',/78/],
 ['Oi, quanto dá 10,5 + 2,3?',/12,8/],
 ['calcule 24 dividido por zero',null],
 ['12/0',/dividir por zero/],
 ['Qual a capital do Brasil?',/Brasília/],
 ['O céu fica azul por quê?',/espalham/],
 ['Quem foi Santos Dumont?',/14-bis/],
 ['Qual é a diferença entre memória RAM e SSD?',/temporariamente/],
 ['Boa tarde, quem é você?',/Sou JARVIS/]
 ];
 for(const [input,expected] of cases){
 const answer=basicDialogue(input);
 if(expected)assert.match(answer?.text??'',expected,input);
 else assert.equal(answer,null,input);
 }
 assert.equal(basicDialogue('Não calcule 9x9'),null);
 assert.equal(basicDialogue('O que é uma IA? Quanto é 9x9?'),null);
});

test('rede resolve continuações apoiadas por conhecimento local e aceita correção explícita',async()=>{
 assert.match((await dialogueFollowup('E ela ajuda nos jogos?','placa de vídeo')).text,/GPU desenha cenários/);
 assert.match((await dialogueFollowup('Isso melhora o FPS?','LOD')).text,/objetos distantes/);
 assert.match((await dialogueFollowup('Explica de um jeito q eu entenda','LOD')).text,/árvore/);
 assert.equal((await dialogueCorrection('Não, quis dizer VRAM.')).topic,'VRAM');
 for(const [input,topic] of [
 ['E ela ajuda nos jogos?',null],['Não quero que faça isso','LOD'],['E ela ajuda nos jogos?; publique','placa de vídeo'],
 ['E isso melhora o FPS?','assunto inventado'],['Qual é a capital do Brasil?','placa de vídeo']
 ])assert.equal(await dialogueFollowup(input,topic),null,input);
});

test('comandos delimitados de voz e preferências revisáveis',()=>{
 assert.equal(voiceCommand('Jarves, n quero q fale agora'),'mute');
 assert.equal(voiceCommand('Agora fala isso'),'repeat');
 assert.equal(voiceCommand('O que quer dizer “para de falar”?'),null);
 assert.deepEqual(preferenceRequest('Lembre que prefiro respostas curtas.'),{kind:'save',value:'curtas'});
 assert.equal(preferenceRequest('Lembre que prefiro respostas curtas?'),null);
 const rows=new Map(),storage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
 setResponsePreference(storage,'curtas');
 setResponsePreference(storage,'detalhadas');
 assert.equal(responsePreference(storage),'detalhadas');
 setResponsePreference(storage,null);
 assert.equal(responsePreference(storage),null);
});

test('histórico longo, metadados de contexto e restauração isolada',()=>{
 const conversation=new Conversation(),at='2026-07-01T00:00:00.000Z';
 for(let i=0;i<45;i++)conversation.remember('Mensagem '+i,{kind:'tool'},'Resposta '+i);
 conversation.remember('Que é uma GPU?',{kind:'knowledge',goal:'placa de vídeo'},'Explicação');
 const record={id:'original',turns:conversation.transcript,topic:conversation.topic,at};
 const archive=saveConversation(emptyArchive(),record);
 assert.equal(archive.chats[0].turns.length,46);
 assert.equal(conversation.turns.length,30);
 const restored=importConversation(exportConversation(record),{id:'copia',at});
 assert.equal(restored.id,'copia');
 assert.equal(restored.turns[0].input,'Mensagem 0');
 assert.equal(restored.turns.at(-1).topic,'placa de vídeo');
 assert.throws(()=>importConversation('{"format":"jarvis-conversa","version":1,"conversation":{"turns":[null]}}',{id:'mal',at}));
 const copy=new Conversation();copy.restore(restored);
 assert.equal(copy.topic,'placa de vídeo');
 assert.equal(copy.transcript.length,46);
 copy.clear();
 assert.equal(copy.transcript.length,0);
 assert.equal(conversation.transcript.length,46);
 const legacy={version:1,active:'old',chats:[{id:'old',title:'Olá',topic:null,at,turns:[{input:'Olá',answer:'Oi'}]}]};
 assert.deepEqual(validateArchive(legacy),legacy);
});

const rows=[
 ['GPU','E ela faz diferença no desempenho?','continuação'],
 ['','E ela faz diferença no desempenho?','incerto'],
 ['LOD','Isso melhora o FPS?','continuação'],
 ['','Isso melhora o FPS?','incerto'],
 ['RAM','Pode simplificar?','continuação'],
 ['','Pode simplificar?','incerto'],
 ['IA','Me dá um exemplo?','continuação'],
 ['','Me dá um exemplo?','incerto'],
 ['VRAM','Explique melhor','continuação'],
 ['','Explique melhor','incerto'],
 ['LOD','Isso, hmm, não sei','incerto'],
 ['GPU','Mudando de assunto, áudio','novo assunto'],
 ['','O que é uma placa de vídeo?','novo assunto'],
 ['RAM','O que é LOD? O que é memória de vídeo?','incerto']
].map(([topic,message,label])=>({topic,message,label}));

test('generalização em paráfrases inéditas e pares com e sem contexto',()=>{
 const result=evaluateContext(trainContext(),rows);
 assert.ok(result.correct>=13,JSON.stringify(result.details.filter(x=>x.label!==x.expected)));
 console.log('Rede de contexto em paráfrases',result.correct+'/'+result.total);
});
