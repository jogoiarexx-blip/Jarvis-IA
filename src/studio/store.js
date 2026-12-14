import {validate,changes} from './model.js';

export const KEY='jarvis.studio.projects.1';
export const DRAFT='jarvis.studio.draft.1';
export const MAX_PROJECTS=18;
export const MAX_VERSIONS=12;
const goodId=id=>typeof id==='string'&&/^[a-z0-9-]{4,64}$/.test(id);
function checkRevision(x){
 if(!x||!Number.isSafeInteger(x.number)||x.number<1||typeof x.label!=='string'||x.label.length>120||
  !Number.isFinite(x.date)||x.date<0||x.date>8640000000000000)throw Error('Versão de projeto inválida.');
 return {number:x.number,date:x.date,label:x.label,project:validate(x.project)};
}
export function loadShelf(storage){
 const raw=storage.getItem(KEY);
 if(raw===null)return [];
 const items=JSON.parse(raw);
 if(!Array.isArray(items)||items.length>MAX_PROJECTS)throw Error('Lista de projetos inválida.');
 const ids=new Set();
 return items.map(x=>{
  if(!x||!goodId(x.id)||ids.has(x.id)||!Array.isArray(x.history)||!x.history.length||x.history.length>MAX_VERSIONS)throw Error('Arquivo local de versões inválido.');
  ids.add(x.id);
  const history=x.history.map(v=>{
   if(!x.images)return checkRevision(v);
   if(!Array.isArray(x.images)||x.images.length>MAX_VERSIONS*25||!v?.imageIds)throw Error('Índice de imagens inválido.');
   const photos=Object.create(null);
   for(const [slot,id] of Object.entries(v.imageIds)){
    if(!Number.isSafeInteger(id)||typeof x.images[id]!=='string')throw Error('Foto não encontrada.');
    photos[slot]=x.images[id];
   }
   return checkRevision({...v,project:{...v.project,photos}});
  });
  if(history.some((v,i)=>i&&v.number!==history[i-1].number+1))throw Error('Sequência de versões inválida.');
  return {id:x.id,history};
 });
}
// Write each distinct image once, including when 12 historical versions reuse it.
// The entire shelf remains one atomic localStorage operation.
function encode(rows){
 return JSON.stringify(rows.map(item=>{
  const ids=new Map(),images=[];
  const history=item.history.map(entry=>{
   const imageIds={};
   for(const [slot,uri] of Object.entries(entry.project.photos)){
    if(!ids.has(uri)){ids.set(uri,images.length);images.push(uri);}
    imageIds[slot]=ids.get(uri);
   }
   return {...entry,project:{...entry.project,photos:{}},imageIds};
  });
  return images.length?{id:item.id,history,images}:item;
 }));
}
export function saveRevision(storage,session,project,label=''){
 const s=validate(project),list=loadShelf(storage);
 const id=session?.id||crypto.randomUUID();
 const history=list.find(x=>x.id===id)?.history??[],previous=history.at(-1);
 if(session&&(!previous||previous.number!==session.number))throw Error('Este projeto foi alterado em outra aba. Reabra a versão atual ou salve uma cópia.');
 if(!history.length&&list.length>=MAX_PROJECTS)throw Error('Limite de projetos locais atingido. Exporte um projeto e libere espaço.');
 const changed=previous?changes(previous.project,s):[];
 if(previous&&!changed.length)throw Error('O projeto já está salvo nesta versão.');
 const revision={project:s,number:(previous?.number||0)+1,date:Date.now(),
  label:(label.trim()||changed.join(', ')||'Projeto inicial').slice(0,120)};
 const updated={id,history:[...history,revision].slice(-MAX_VERSIONS)};
 storage.setItem(KEY,encode([updated,...list.filter(x=>x.id!==id)]));
 return {id,number:revision.number};
}
export function removeProject(storage,session){
 const list=loadShelf(storage);
 if(!session||list.find(x=>x.id===session.id)?.history.at(-1).number!==session.number)throw Error('Atualize a lista de projetos e tente novamente.');
 storage.setItem(KEY,encode(list.filter(x=>x.id!==session.id)));
}
export function stageDraft(storage,session,project){
 storage.setItem(DRAFT,JSON.stringify({session,project:validate(project),date:Date.now()}));
}
export function readDraft(storage){
 const raw=storage.getItem(DRAFT);
 if(!raw)return null;
 const {session,project,date}=JSON.parse(raw);
 if(session!==null&&(!goodId(session?.id)||!Number.isSafeInteger(session.number)||session.number<1))throw Error('Rascunho inválido.');
 return {session,project:validate(project),date};
}
export function historyStack(initial){
 let now=validate(initial);
 const before=[],after=[];
 const move=(from,to)=>{
  if(from.length){to.push(now);now=from.pop();}
  return now;
 };
 return {
  get current(){return now;},get canUndo(){return before.length>0;},get canRedo(){return after.length>0;},
  undo(){return move(before,after);},redo(){return move(after,before);},
  change(next){
   const value=validate(next);
   if(changes(now,value).length){
    before.push(now);if(before.length>50)before.shift();
    after.length=0;now=value;
   }
   return now;
  }
 };
}
