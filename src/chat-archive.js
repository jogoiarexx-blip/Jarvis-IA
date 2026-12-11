import {validateSequence} from './dialogue-sequence.js';
// CP46-C: opt-in browser-local conversation archive; no automatic knowledge teaching.
export const CHAT_KEY='jarvis-chat-archive-v1';
const MAX_CHATS=12,MAX_CHARS=600000,MAX_TURNS=1000;
export function emptyArchive(){return {version:1,active:null,chats:[]};}
function bounded(x,n){if(typeof x!=='string'||x.length>n)throw Error('Texto de conversa inválido');return x;}
export function validateArchive(s){
 if(!s||s.version!==1||!Array.isArray(s.chats)||s.chats.length>MAX_CHATS)throw Error('Histórico inválido');
 let total=0;const ids=new Set(),chats=s.chats.map(c=>{
 if(!c||typeof c.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(c.id)||ids.has(c.id)||!Array.isArray(c.turns)||c.turns.length>MAX_TURNS||!Number.isFinite(Date.parse(c.at)))throw Error('Conversa inválida');
 ids.add(c.id);const title=bounded(c.title,80),topic=c.topic===null?null:bounded(c.topic,2000);
 const turns=c.turns.map(t=>{
  if(!t)throw Error('Turno inválido');
  const turn={input:bounded(t.input,2000),answer:bounded(t.answer,4000)};
  if(t.topic!==undefined)turn.topic=bounded(t.topic,2000);
  if(t.sequence!==undefined)turn.sequence=validateSequence(t.sequence);
  total+=turn.input.length+turn.answer.length+(turn.topic?.length||0)
   +(turn.sequence?.items.reduce((sum,item)=>sum+item.length,0)||0);
  return turn;
 });
 return {id:c.id,title,topic,at:c.at,turns};});
 if(total>MAX_CHARS||s.active!==null&&!ids.has(s.active))throw Error('Limite ou conversa ativa inválida');
 return {version:1,active:s.active,chats};
}
export function saveConversation(archive,{id,turns,topic,at}){
 archive=validateArchive(archive);if(!turns.length)return archive;
 const c={id,title:bounded(turns[0]?.input,2000).replace(/\s+/g,' ').trim().slice(0,80)||'Conversa',turns,topic,at};
 // Never silently evict old conversations. User can delete before saving.
 return validateArchive({version:1,active:id,chats:[c,...archive.chats.filter(x=>x.id!==id)]});
}
export function removeConversation(archive,id){archive=validateArchive(archive);return validateArchive({...archive,active:archive.active===id?null:archive.active,chats:archive.chats.filter(x=>x.id!==id)});}
export function formatConversation(turns){return turns.map(t=>'Você:\n'+t.input+'\n\nJARVIS:\n'+t.answer).join('\n\n---\n\n');}

export function exportConversation({id,turns,topic,at}){
 const archive=saveConversation(emptyArchive(),{id,turns,topic,at});
 if(!archive.chats.length)throw Error('Não há mensagens para exportar');
 return JSON.stringify({format:'jarvis-conversa',version:1,conversation:archive.chats[0]},null,2);
}
export function importConversation(raw,{id,at}){
 if(typeof raw!=='string'||raw.length>5000000)throw Error('Arquivo de conversa acima do limite');
 const data=JSON.parse(raw);
 if(data?.format!=='jarvis-conversa'||data.version!==1||!data.conversation)throw Error('Selecione uma conversa JSON exportada pelo Jarvis');
 const {turns,topic}=data.conversation;
 if(!Array.isArray(turns)||!turns.length)throw Error('A conversa está vazia');
 return saveConversation(emptyArchive(),{id,turns,topic,at}).chats[0];
}
