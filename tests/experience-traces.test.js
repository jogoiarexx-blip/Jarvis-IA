import test from 'node:test';
import assert from 'node:assert/strict';
import {applyChatTrace,listChatTraces,recallChatTrace} from '../src/experience-traces.js';

function memory(){const box={};return {getItem:key=>box[key]??null,setItem:(key,value)=>{box[key]=String(value);}};}

test('a primeira vez não inventa lembrança e a segunda lembra o caminho',()=>{
 const store=memory();
 assert.equal(applyChatTrace(store,'aula sobre funções puras','aula','Aula pronta'),'Aula pronta');
 const again=applyChatTrace(store,'aula sobre funções puras','aula','Aula pronta');
 assert.match(again,/foi para aula/);
 assert.match(again,/Nada foi executado/);
 assert.match(listChatTraces(store),/funções puras → aula/);
});

test('pedido parecido aponta o caminho anterior sem repetir cumprimento',()=>{
 const store=memory();
 applyChatTrace(store,'criar campanha longa','painel','Campanha preparada');
 const next=applyChatTrace(store,'gerar campanha longa','painel','Campanha preparada');
 assert.match(next,/foi para painel/);
 assert.equal(recallChatTrace(store,'ola bom dia'),null);
});

test('palavras comuns não juntam aulas diferentes',()=>{
 const store=memory();
 applyChatTrace(store,'aula sobre funções puras','aula','Aula de funções');
 assert.equal(recallChatTrace(store,'aula sobre ponteiros'),null);
});
