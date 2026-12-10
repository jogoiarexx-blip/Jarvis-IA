import test from 'node:test';import assert from 'node:assert/strict';import {dailyIntent,dailyReply,localWeather} from '../src/daily.js';
test('saudação natural',()=>assert.equal(dailyIntent('Bom dia, Jarvis!'),'greeting'));
test('agenda natural',()=>assert.equal(dailyIntent('oq temos que fazer hoje?'),'agenda'));
test('não inventa clima ou agenda',()=>{const s=dailyReply('greeting',{now:new Date(2026,11,10,9)});assert.match(s,/10\/12\/2026/);assert.match(s,/Clima não consultado/);assert.match(s,/não temos tarefas/);});
test('clima com fonte simulada',async()=>{let n=0;const s=await localWeather('Franca',async()=>({ok:true,json:async()=>++n===1?{results:[{name:'Franca',country_code:'BR',admin1:'SP',latitude:1,longitude:2}]}:{current:{temperature_2m:20,weather_code:61}}}));assert.match(s,/chuva/);});
