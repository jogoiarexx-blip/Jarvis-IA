import {shift} from './time-card.js';
const topic='Cálculo de jornada';
const fold=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim().replace(/[?.!]+$/,'');
const label=min=>Math.floor(min/60)+'h'+String(min%60).padStart(2,'0');
const work=/\b(trabalh\w*|trampo|trampei|expediente|jornada|turno|entrei|bati o ponto|qts horas|quantas horas|qnt horas)\b/;
function parse(text){
 const q=fold(text);
 const days=q.match(/\b(\d{1,3})\s*dias?\b/);
 const none=/\b(?:sem (?:pausa|intervalo|almoco)|(?:n|nao) (?:parei|fiz (?:pausa|intervalo))|direto)\b/.test(q);
 const unit='(\\d{1,3})\\s*(horas?|hrs?|h|minutos?|mins?|m)\\b';
 const pause=q.match(new RegExp('\\b'+unit+'(?: de)? (?:pausa|intervalo|almoco|descanso)\\b'))||
 q.match(new RegExp('\\b(?:pausa|intervalo|almoco|descanso)(?: de| foi de| foi)? '+unit))||
 q.match(new RegExp('^(?:e (?:se )?(?:for |fosse )?|so |na verdade |com )?'+unit+'$'));
 const half=/\bmeia hora\b/.test(q);
 const minutes=none?0:half?30:pause?Number(pause[1])*(pause[2][0]==='h'?60:1):undefined;
 const clean=pause?q.replace(pause[0],' '):q;
 const times=[...clean.matchAll(/\b(\d{1,2})(?::(\d{2})|h(\d{2})?)\b/g)].map(m=>m[1].padStart(2,'0')+':'+(m[2]||m[3]||'00'));
 if(!times.length){
  const pair=clean.match(/\b(?:das? |de )(\d{1,2}) (?:as|ate as|a) (\d{1,2})\b/);
  if(pair)times.push(...pair.slice(1).map(n=>n.padStart(2,'0')+':00'));
 }
 return {times,days:days?Number(days[1]):undefined,minutes,conflict:none&&(pause||half),q};
}
function apply(state,part){
 const {times,minutes,days,conflict}=part;
 if(conflict||![0,2,4].includes(times.length)||times.length===4&&minutes!==undefined)throw Error('Passe dois horários e a duração da pausa, ou os quatro horários em ordem.');
 if(times.length){
  const row=times.length===2?[times[0],'','',times[1]]:times;
  const worked=shift(row);
  state.start=row[0];state.end=row[3];
  state.span=shift([state.start,'','',state.end]);
  state.pause=times.length===4?state.span-worked:undefined;
 }
 if(minutes!==undefined)state.pause=minutes;
 if(days!==undefined)state.days=days;
 if(state.days<1||state.days>366)throw Error('Informe de 1 a 366 dias com o mesmo turno.');
 if(state.pause>=state.span)throw Error('A pausa precisa ser menor que o turno. Confira os horários.');
}
export function workHours(input,turns){
 const p=parse(input),last=turns.at(-1);
 if(/\b(cartao|folha|planilha|espelho|registro|controle|salario|reais|adicional|direito|pagar|ganho|escala|banco de horas)\b/.test(p.q))return null;
 const start=work.test(p.q)&&p.times.length>0;
 const linked=last?.topic===topic&&(p.minutes!==undefined||p.days!==undefined||p.times.length>=2||/^(como calculou|como chegou nisso|pq|por que)$/.test(p.q));
 if(!start&&!linked)return null;
 if(/\b(?:nao|n|nunca) (?:trabalhei|trampei|entrei|bati|trabalho|vou trabalhar)\b/.test(p.q))return null;
 if(/\b(?:ou|talvez|aproximadamente)\b/.test(p.q)||/\b\d+\s*dias?\b.*\b\d+\s*dias?\b/.test(p.q))
  return {text:'Para calcular, informe um turno de cada vez e quantos dias seguem esse horário.'};
 const state={days:1};
 try{
  if(linked&&!start){
   const chain=[];
   for(const t of turns.slice(-12).reverse()){
    if(t.topic!==topic)break;
    const prev=parse(t.input);chain.unshift(prev);
    if(prev.times.length&&work.test(prev.q))break;
   }
   for(const prev of chain)apply(state,prev);
  }
  apply(state,p);
 }catch(e){return {text:e.message};}
 if(!state.start)return {text:'Repita os horários de entrada e saída para retomar o cálculo.'};
 const {start:begin,end,span,pause,days}=state;
 const info=begin+' → '+end+(end<begin?' do dia seguinte':'')+' = '+label(span)+' de permanência.';
 if(pause===undefined)return {topic,text:info+' Qual foi a duração do intervalo? Pode responder “30 min” ou “sem pausa”.'};
 const worked=span-pause;
 return {topic,text:info+'\n'+label(span)+' − '+label(pause)+' de pausa = '+label(worked)+' trabalhadas.'+
  (days>1?'\n'+days+' dias iguais × '+label(worked)+' = '+label(days*worked)+' no total.':'')+
  '\nCálculo de duração, sem adicional ou arredondamento.'};
}
