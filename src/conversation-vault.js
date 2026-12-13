// CP3: opt-in IndexedDB archive. No automatic teaching, eviction, or cross-device sync.
import {validateArchive} from './chat-archive.js';
import {searchConversations} from './chat-history-search.js';
import {listTechnical} from './technical-library.js';
export const DB_NAME='jarvis-conversation-vault-v1',MAX_ARCHIVED=100,MAX_ARCHIVE_CHARS=5000000;
const STORE='snapshots',KEY='archive';
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
export function validateSnapshot(chat){
 return validateArchive({version:1,active:chat?.id,chats:[chat]}).chats[0];
}
export function validateVault(rows){
 if(!Array.isArray(rows)||rows.length>MAX_ARCHIVED)throw Error('Limite de 100 conversas arquivadas');
 const ids=new Set(),clean=rows.map(validateSnapshot);
 for(const c of clean){if(ids.has(c.id))throw Error('Identificador repetido no arquivo');ids.add(c.id);}
 if(JSON.stringify(clean).length>MAX_ARCHIVE_CHARS)throw Error('Limite de 5 milhões de caracteres no arquivo');
 return clean;
}
export function mergeSnapshots(existing,incoming,{replace=false}={}){
 const rows=validateVault(existing),add=validateVault(incoming),byId=new Map(rows.map(c=>[c.id,c]));
 for(const c of add)if(!byId.has(c.id)||replace)byId.set(c.id,c);
 return validateVault([...byId.values()].sort((a,b)=>b.at.localeCompare(a.at)||a.id.localeCompare(b.id)));
}
export function openVault(factory=globalThis.indexedDB){
 return new Promise((resolve,reject)=>{
  if(!factory){reject(Error('IndexedDB indisponível neste navegador'));return;}
  const req=factory.open(DB_NAME,1);
  let blocked=false;
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE);};
  req.onblocked=()=>{blocked=true;reject(Error('Feche outras abas do Jarvis e tente novamente'));};
  req.onerror=()=>reject(req.error||Error('Falha ao abrir arquivo'));
  req.onsuccess=()=>{const db=req.result;if(blocked){db.close();return;}db.onversionchange=()=>db.close();resolve(db);};
 });
}
// Every read-modify-write occurs in one IndexedDB transaction. A failed validation cannot erase data.
async function transaction(factory,change){
 const db=await openVault(factory);
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,change?'readwrite':'readonly'),store=tx.objectStore(STORE),req=store.get(KEY);
  let result,error;
  req.onsuccess=()=>{
   try{const old=validateVault(req.result??[]);result=change?validateVault(change(old)):old;if(change)store.put(result,KEY);}
   catch(e){error=e;tx.abort();}
  };
  tx.oncomplete=()=>resolve(result);
  tx.onabort=()=>reject(error||tx.error||Error('Operação cancelada'));
  tx.onerror=()=>{};
 });}finally{db.close();}
}
export const readVault=(factory)=>transaction(factory);
export function archiveSnapshots(factory,chats,{approved=false,replace=false}={}){
 if(approved!==true)return Promise.reject(Error('Autorização necessária'));
 let snapshot;try{snapshot=validateVault(chats);}catch(e){return Promise.reject(e);}
 return transaction(factory,rows=>mergeSnapshots(rows,snapshot,{replace}));
}
export function deleteArchived(factory,id,approved=false){
 if(approved!==true)return Promise.reject(Error('Autorização necessária'));
 return transaction(factory,rows=>rows.filter(c=>c.id!==id));
}
export function clearVault(factory,approved=false){
 if(approved!==true)return Promise.reject(Error('Autorização necessária'));
 return transaction(factory,()=>[]);
}
export function searchVault(rows,query){
 rows=validateVault(rows);
 if(typeof query!=='string'||query.length>200||!query.trim())return [];
 const q=norm(query),exact=searchConversations(rows,query,MAX_ARCHIVED),found=new Map(exact.map(h=>[h.id,{...h,method:'literal'}]));
 // Only expand a complete unambiguous concept alias; no fuzzy equivalence or assistant claims as facts.
 const concepts=listTechnical().filter(n=>[n.title,...n.aliases].some(a=>norm(a)===q));
 if(concepts.length===1)for(const alias of [concepts[0].title,...concepts[0].aliases]){
  if(norm(alias)===q)continue;
  for(const h of searchConversations(rows,alias,MAX_ARCHIVED))if(!found.has(h.id))found.set(h.id,{...h,method:'alias'});
 }
 return [...found.values()].slice(0,20);
}
export function exportVault(rows){
 return JSON.stringify({format:'jarvis-arquivo-conversas',version:1,chats:validateVault(rows)},null,2);
}
export function importVault(raw){
 if(typeof raw!=='string'||raw.length>12000000)throw Error('Arquivo acima do limite');
 const b=JSON.parse(raw);if(b?.format!=='jarvis-arquivo-conversas'||b.version!==1)throw Error('Formato de arquivo incompatível');
 return validateVault(b.chats);
}
