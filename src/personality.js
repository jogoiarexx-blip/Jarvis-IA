export function profile(p={}){return {name:typeof p?.name==='string'?p.name.trim().slice(0,60):'',tone:['formal','technical','friendly','jarvis'].includes(p?.tone)?p.tone:'formal'};}
export function styleReply(answer,p){const v=profile(p);if(v.tone==='jarvis')return (v.name?v.name+', ':'')+answer;const prefix={formal:'Resposta',technical:'Resultado da análise',friendly:'Vamos lá'}[v.tone];return prefix+(v.name?', '+v.name:'')+':\n'+answer;}
export function voiceState(s){return s==='Escutando...'?'listening':s==='Falando...'?'speaking':s==='Solicitando microfone...'?'waiting':'idle';}
