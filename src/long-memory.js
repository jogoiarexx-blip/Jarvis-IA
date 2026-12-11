// CP61: explicitly reviewed long-term notes; ephemeral working memory is the current chat.
import {keywords} from './chat-conversation.js';
export const MEMORY_KEY='jarvis-long-memory-v1';
export const MAX_NOTES=100,MAX_CHARS=90000;
const norm=s=>s.normalize('NFC').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g,' ');
const bounded=(s,n)=>{if(typeof s!=='string'||!s.trim()||s.length>n||s.includes('\0'))throw Error('Campo vazio ou inválido');return s.trim();};
export const emptyLongMemory=()=>({version:1,notes:[]});
export function validateLongMemory(state){
 if(!state||state.version!==1||!Array.isArray(state.notes)||state.notes.length>MAX_NOTES)throw Error('Memória inválida ou limite de notas atingido');
 const ids=new Set(),keys=new Set();let chars=0;
 const notes=state.notes.map(n=>{
 if(!n||typeof n.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(n.id)||ids.has(n.id)||typeof n.at!=='string'||n.at.length>32||!Number.isFinite(Date.parse(n.at)))throw Error('Identificador ou data inválidos');
 const topic=bounded(n.topic,100),text=bounded(n.text,1200),source=bounded(n.source,180),key=norm(topic)+'\0'+norm(text);
 if(keys.has(key))throw Error('Nota repetida');keys.add(key);ids.add(n.id);chars+=topic.length+text.length+source.length;
 if(chars>MAX_CHARS)throw Error('Limite de 90 mil caracteres');
 return {id:n.id,topic,text,source,at:n.at};
 });return {version:1,notes};
}
export function readLongMemory(storage){const raw=storage.getItem(MEMORY_KEY);return raw===null?emptyLongMemory():validateLongMemory(JSON.parse(raw));}
export function saveLongNote(state,n,approved=false){
 if(approved!==true)throw Error('Revisão e autorização necessárias');
 state=validateLongMemory(state);return validateLongMemory({version:1,notes:[...state.notes.filter(x=>x.id!==n.id),n]});
}
export function removeLongNote(state,id,approved=false){
 if(approved!==true)throw Error('Autorização necessária');state=validateLongMemory(state);return validateLongMemory({version:1,notes:state.notes.filter(n=>n.id!==id)});
}
function queryTerms(query){if(typeof query!=='string'||!query.trim()||query.length>500)throw Error('Consulta de 1 a 500 caracteres');return keywords(query);}
function relevance(q,title,body){const a=new Set(keywords(title)),b=new Set(keywords(body)),matched=q.filter(x=>a.has(x)||b.has(x));return {matched,score:matched.length?matched.length/q.length+.25*q.filter(x=>a.has(x)).length/q.length:0};}
export function recallLong(state,query,{limit=5}={}){
 state=validateLongMemory(state);const q=queryTerms(query);if(!Number.isInteger(limit)||limit<1||limit>10)throw Error('Limite inválido');if(!q.length)return [];
 return state.notes.map(note=>({note,...relevance(q,note.topic,note.text)})).filter(x=>x.score>=.5).sort((a,b)=>b.score-a.score||b.note.at.localeCompare(a.note.at)||a.note.id.localeCompare(b.note.id)).slice(0,limit);
}
export function recallWorking(turns,query,{limit=4}={}){
 const q=queryTerms(query);if(!Array.isArray(turns)||!Number.isInteger(limit)||limit<1||limit>10)throw Error('Consulta de sessão inválida');if(!q.length)return [];
 // Query only prior user messages: assistant replies are displayed as history, never indexed as facts.
 return turns.slice(-30).map((t,i)=>({input:String(t.input||'').slice(0,2000),answer:String(t.answer||'').slice(0,4000),index:i+1,...relevance(q,'',String(t.input||''))})).filter(t=>t.score>=.5).sort((a,b)=>b.score-a.score||b.index-a.index).slice(0,limit);
}
export function memoryRequest(input){
 if(typeof input!=='string'||input.length>600||/[\r\n;]/.test(input))return null;
 const m=input.trim().match(/^(?:jarvis[, ]+)?mem[oó]ria(?:\s+(da conversa|do projeto|persistente))?\s*:\s*(.{1,500})$/i);
 if(!m)return null;
 return {scope:!m[1]||m[1].toLowerCase()==='persistente'?'long':m[1].toLowerCase()==='da conversa'?'working':'project',query:m[2].trim()};
}
export function formatLong(rows){
 return rows.length?'Memória persistente — anotações revisadas, não verificadas externamente:\n\n'+rows.map(({note:n})=>n.topic+' — '+n.text+'\nFonte declarada: '+n.source+' | '+n.at.slice(0,10)).join('\n\n').slice(0,3450):'Nenhuma anotação persistente relacionada. Registre uma informação revisada na Central de memória.';
}
export function formatWorking(rows){
 return rows.length?'Memória de trabalho — trechos da conversa atual, não fatos comprovados:\n\n'+rows.map(x=>'Mensagem anterior '+x.index+': '+x.input.slice(0,400)+'\nResposta anterior: '+x.answer.slice(0,430)).join('\n\n').slice(0,3550):'Não encontrei mensagens anteriores relacionadas nesta conversa.';
}
export function memoryStats(state,turns){
 state=validateLongMemory(state);return {notes:state.notes.length,chars:state.notes.reduce((n,x)=>n+x.topic.length+x.text.length+x.source.length,0),turns:Math.min(30,turns.length),maxNotes:MAX_NOTES,maxChars:MAX_CHARS};
}

const preferenceId='chat-response-length';
export function responsePreference(storage){
 const preference=readLongMemory(storage).notes.find(note=>note.id===preferenceId)?.text;
 return preference==='curtas'||preference==='detalhadas'?preference:null;
}
export function setResponsePreference(storage,value){
 if(value!==null&&value!=='curtas'&&value!=='detalhadas')throw Error('Preferência de tamanho inválida');
 const state=readLongMemory(storage),next=value===null
  ?removeLongNote(state,preferenceId,true)
  :saveLongNote(state,{id:preferenceId,topic:'Preferência de respostas',text:value,source:'Pedido explícito no chat',at:new Date().toISOString()},true);
 storage.setItem(MEMORY_KEY,JSON.stringify(next));
}
