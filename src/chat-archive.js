// CP46-C: opt-in browser-local conversation archive; no automatic knowledge teaching.
export const CHAT_KEY='jarvis-chat-archive-v1';
const MAX_CHATS=12,MAX_CHARS=600000;
export function emptyArchive(){return {version:1,active:null,chats:[]};}
function bounded(x,n){if(typeof x!=='string'||x.length>n)throw Error('Texto de conversa inválido');return x;}
export function validateArchive(s){
 if(!s||s.version!==1||!Array.isArray(s.chats)||s.chats.length>MAX_CHATS)throw Error('Histórico inválido');
 let total=0;const ids=new Set(),chats=s.chats.map(c=>{
 if(typeof c.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(c.id)||ids.has(c.id)||!Array.isArray(c.turns)||c.turns.length>30||!Number.isFinite(Date.parse(c.at)))throw Error('Conversa inválida');
 ids.add(c.id);const title=bounded(c.title,80),topic=c.topic===null?null:bounded(c.topic,2000);
 const turns=c.turns.map(t=>{const input=bounded(t.input,2000),answer=bounded(t.answer,4000);total+=input.length+answer.length;return {input,answer};});
 return {id:c.id,title,topic,at:c.at,turns};});
 if(total>MAX_CHARS||s.active!==null&&!ids.has(s.active))throw Error('Limite ou conversa ativa inválida');
 return {version:1,active:s.active,chats};
}
export function saveConversation(archive,{id,turns,topic,at}){
 archive=validateArchive(archive);if(!turns.length)return archive;
 const c={id,title:turns[0].input.replace(/\s+/g,' ').trim().slice(0,80)||'Conversa',turns,topic,at};
 // Never silently evict old conversations. User can delete before saving.
 return validateArchive({version:1,active:id,chats:[c,...archive.chats.filter(x=>x.id!==id)]});
}
export function removeConversation(archive,id){archive=validateArchive(archive);return validateArchive({...archive,active:archive.active===id?null:archive.active,chats:archive.chats.filter(x=>x.id!==id)});}
export function formatConversation(turns){return turns.map(t=>'Você:\n'+t.input+'\n\nJARVIS:\n'+t.answer).join('\n\n---\n\n');}
