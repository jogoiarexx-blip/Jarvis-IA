import test from 'node:test';
import assert from 'node:assert/strict';
import {parseVideoChat,requestVideoDownload} from '../src/video-download.js';
const url='https://www.youtube.com/watch?v=abcdefghijk';
test('entende link e formato na mesma mensagem',()=>{
 assert.deepEqual(parseVideoChat(`Jarvis, baixe em MP3 ${url}`),{url,format:'mp3',pending:null});
 assert.equal(parseVideoChat(`baixar ${url} em mp4`).format,'mp4');
});
test('pede formato após link e aceita resposta seguinte',()=>{
 const first=parseVideoChat(url);assert.match(first.message,/MP3/);
 assert.deepEqual(parseVideoChat('MP4',first.pending),{url,format:'mp4',pending:null});
});
test('pede link após solicitação e rejeita links e formatos ambíguos',()=>{
 const first=parseVideoChat('baixar do youtube em mp3');assert.match(first.message,/link/);
 assert.equal(parseVideoChat(url,first.pending).format,'mp3');
 assert.match(parseVideoChat(`baixar mp3 e mp4 ${url}`).message,/um formato/);
 assert.equal(parseVideoChat('como funciona mp3?'),null);
 assert.equal(parseVideoChat('https://youtube.com.evil.test/watch?v=abcdefghijk'),null);
});
test('encaminha pedido local e informa falhas',async()=>{
 let sent;const fetcher=async (path,opts)=>{sent={path,...opts};return {ok:true,json:async()=>({message:'Concluído'})};};
 assert.equal(await requestVideoDownload(url,'mp3',{origin:'http://127.0.0.1:8765',fetcher}),'Concluído');
 assert.deepEqual(JSON.parse(sent.body),{url,format:'mp3'});
 await assert.rejects(requestVideoDownload(url,'mp4',{origin:'https://example.com',fetcher}),/não foi configurado/);
 await assert.rejects(requestVideoDownload(url,'mp4',{origin:'http://127.0.0.1:8765',fetcher:async()=>({ok:false,json:async()=>({message:'Erro do YouTube'})})}),/Erro do YouTube/);
});

test('servidor online envia arquivo ao navegador',async()=>{
 let saved,headers;const blob=new Blob(['audio']);
 const result=await requestVideoDownload(url,'mp3',{origin:'https://jogoiarexx-blip.github.io',settings:{url:'https://api.example',token:'segredo'},fetcher:async (endpoint,options)=>{assert.equal(endpoint,'https://api.example/api/download');headers=options.headers;return {ok:true,blob:async()=>blob};},saveFile:(file,name)=>{saved={file,name};}});
 assert.equal(headers.Authorization,'Bearer segredo');assert.equal(saved.name,'jarvis-video.mp3');assert.equal(saved.file,blob);assert.match(result,/navegador/);
 await assert.rejects(requestVideoDownload(url,'mp3',{origin:'https://example.com',settings:{url:'http://api.example',token:'segredo'}}),/HTTPS/);
});
