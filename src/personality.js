export function profile(p={}){return {name:typeof p?.name==='string'?p.name.trim().slice(0,60):'',tone:['formal','technical','friendly','jarvis','concise'].includes(p?.tone)?p.tone:'formal'};}
export function styleReply(answer,p,{previous=''}={}){
 const v=profile(p);if(v.tone==='concise')return answer;
 const prior=String(previous),name=v.name;
 if(v.tone==='jarvis'){const lead=name?name+', ':'';return lead&&!prior.startsWith(lead)?lead+answer:answer;}
 const prefix={formal:'Resposta',technical:'Resultado da análise',friendly:'Vamos lá'}[v.tone]+(name?', '+name:'')+':\n';
 // Preserve the entire factual response, including sources and limitations.
 return prior.startsWith(prefix)?answer:prefix+answer;
}
export function voiceState(s){return s==='Escutando...'?'listening':s==='Falando...'?'speaking':s==='Solicitando microfone...'?'waiting':'idle';}
