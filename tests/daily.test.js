import test from 'node:test';import assert from 'node:assert/strict';import {dailyIntent,dailyReply,localWeather} from '../src/daily.js';
test('saudação natural',()=>assert.equal(dailyIntent('Bom dia, Jarvis!'),'greeting'));
test('agenda natural',()=>assert.equal(dailyIntent('oq temos que fazer hoje?'),'agenda'));
test('não inventa clima ou agenda',()=>{const s=dailyReply('greeting',{now:new Date(2026,11,10,9)});assert.match(s,/10\/12\/2026/);assert.match(s,/Clima não consultado/);assert.match(s,/não temos tarefas/);});
test('clima com fonte simulada',async()=>{let n=0;const s=await localWeather('Franca',async()=>({ok:true,json:async()=>++n===1?{results:[{name:'Franca',country_code:'BR',admin1:'SP',latitude:1,longitude:2}]}:{current:{temperature_2m:20,weather_code:61}}}));assert.match(s,/chuva/);});

test('regressão da pergunta real',()=>{for(const s of ['ola jarvis que dia é hj','que dia é hoje?','Jarvis, qual a data de hoje?','bom dia jarvis que dia eh hj'])assert.equal(dailyIntent(s),'date');assert.equal(dailyReply('date',{now:new Date(2026,11,10,9)}),'Hoje é quinta-feira, 10/12/2026.');});
test('hora e limites de intenção',()=>{assert.equal(dailyIntent('oi jarvis que horas são?'),'time');assert.equal(dailyIntent('aprenda que dia é hoje'),null);assert.equal(dailyIntent('ola jarvis explique código'),null);});

import {dailyPlan,dailyCombined} from '../src/daily.js';
test('consulta composta',()=>assert.deepEqual(dailyPlan('ola jarvis que dia é hj e que horas são?'),['date','time']));
test('continuidade limitada',()=>{assert.deepEqual(dailyPlan('e o clima?',['date']),['weather']);assert.deepEqual(dailyPlan('e o clima?'),[]);});
test('não captura pedidos desconhecidos',()=>assert.deepEqual(dailyPlan('que dia é hoje e apague arquivos'),[]));
test('resposta composta',()=>{const s=dailyCombined(['date','time'],{now:new Date(2026,11,10,9,30)});assert.match(s,/10\/12\/2026/);assert.match(s,/09:30/);});
