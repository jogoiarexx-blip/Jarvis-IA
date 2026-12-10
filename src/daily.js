export function dailyIntent(s){
 let t=s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[!?.,;:]/g,' ').replace(/\b(hj|oq|q|eh|hrs)\b/g,x=>({hj:'hoje',oq:'o que',q:'que',eh:'e',hrs:'horas'}[x])).replace(/\s+/g,' ').trim();
 t=t.replace(/^jarvis\s+/,'');const greeting=/^(bom dia|boa tarde|boa noite|ola|oi)(?:\s|$)/.test(t);
 t=t.replace(/^(bom dia|boa tarde|boa noite|ola|oi)(?:\s+|$)/,'').replace(/^jarvis(?:\s+|$)/,'').replace(/\s+jarvis$/,'').trim();
 if(!t&&greeting)return 'greeting';
 if(/^(?:que dia (?:e|estamos)(?: hoje)?|qual (?:e )?(?:a )?data(?: de hoje)?|qual (?:e )?o dia(?: de hoje)?|que dia da semana (?:e|estamos)(?: hoje)?|hoje e que dia|que dia hoje)$/.test(t))return 'date';
 if(/^(?:que horas (?:sao|e)(?: agora)?|qual (?:e )?o horario(?: agora)?|que horas agora|me diga as horas)$/.test(t))return 'time';
 if(/^(?:o que (?:temos que fazer|temos para fazer|temos|vamos fazer|precisamos fazer|fazer) hoje|quais (?:sao )?(?:as |minhas )?tarefas(?: de hoje)?|minha agenda(?: de hoje)?)$/.test(t))return 'agenda';
 if(/^(?:como esta o tempo|qual a previsao do tempo|esta chovendo|vai chover|qual a temperatura)(?: hoje| agora)?$/.test(t))return 'weather';
 return null;
}
export function dailyReply(kind,{now=new Date(),name='',tasks=[],weather=''}={}){
 const date=now.toLocaleDateString('pt-BR'),weekday=now.toLocaleDateString('pt-BR',{weekday:'long'}),hour=now.getHours(),hello=hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite';
 const dateText='Hoje é '+weekday+', '+date+'.';
 const agenda=tasks.length?'Tarefas registradas:\n'+tasks.map((t,i)=>(i+1)+'. '+t).join('\n'):'Ainda não temos tarefas registradas. O que vamos fazer hoje?';
 if(kind==='date')return dateText;
 if(kind==='time')return 'Agora são '+now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.';
 return kind==='agenda'?agenda:kind==='weather'?(weather||'Não consegui consultar o clima. Configure sua cidade nas preferências.'):hello+(name?', '+name:'')+'! '+dateText+' '+(weather||'Clima não consultado.')+'\n'+agenda;
}
export async function localWeather(city,transport=fetch){if(!city.trim())return '';const g=await transport('https://geocoding-api.open-meteo.com/v1/search?count=5&language=pt&name='+encodeURIComponent(city),{signal:AbortSignal.timeout(5000)});if(!g.ok)throw Error('Clima indisponível');const places=(await g.json()).results||[],p=places.find(x=>x.country_code==='BR')||places[0];if(!p)throw Error('Cidade não encontrada');const f=await transport('https://api.open-meteo.com/v1/forecast?current=temperature_2m,weather_code&timezone=auto&latitude='+p.latitude+'&longitude='+p.longitude,{signal:AbortSignal.timeout(5000)});if(!f.ok)throw Error('Clima indisponível');const c=(await f.json()).current;if(!Number.isFinite(c?.temperature_2m)||!Number.isFinite(c?.weather_code))throw Error('Clima indisponível');const k=c.weather_code,description=k===0?'céu limpo':k<=3?'nublado ou parcialmente nublado':k>=51&&k<=67||k>=80&&k<=82?'chuva ou garoa':k>=95?'trovoadas':'condição meteorológica código '+k;return 'Em '+p.name+', '+(p.admin1||p.country)+', '+description+', '+c.temperature_2m+' °C (Open-Meteo).';}
