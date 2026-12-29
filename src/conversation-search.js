// Resolve only read-only questions. No approximate match may trigger a tool.
import {guideAliases,guideChat,followupMode} from './conversation-guide.js';
import {curriculum,searchLessons} from './lesson-search.js';
import {listTechnical} from './technical-library.js';
import {safeQuestion} from './semantic-search.js';

const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ').replace(/[?!.]+$/,'');
let labels;
function dictionary(){
 if(labels)return labels;
 labels=new Map();
 for(const row of [...listTechnical(),...curriculum()]){
  for(const label of [row.title,...row.aliases]){
   const k=clean(label);
   if(!labels.has(k))labels.set(k,new Map());
   labels.get(k).set(clean(row.title),row);
  }
 }
 // The lesson title is canonical when another catalog also uses it as an alias.
 for(const [k,rows] of labels)if(rows.has(k)&&rows.size>1)labels.set(k,new Map([[k,rows.get(k)]]));
 for(const label of guideAliases()){
  if(guideChat('o que é '+label))labels.set(label,new Map([[label,{guide:label}]]));
 }
 return labels;
}
// One insertion, deletion, substitution or adjacent transposition.
function near(a,b){
 if(Math.abs(a.length-b.length)>1||Math.min(a.length,b.length)<5)return false;
 if(a.length>b.length)return near(b,a);
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.slice(i)===b.slice(i+1);
 return a.slice(i+1)===b.slice(i+1)||
  a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
function summary(row){
 if(row.guide)return guideChat('o que é '+row.guide);
 return {topic:row.title,text:[row.explanation||row.definition,row.reference?'Fonte da aula — '+row.reference:''].filter(Boolean).join('\n\n')};
}
export function directStudy(input,last){
 if(typeof input!=='string'||input.length>220||/[\r\n;:]/.test(input))return null;
 const q=clean(input).replace(/^(?:(?:oi|ola|jarvis|jarves|por favor|pfv)[, !]+){1,3}/,'').replace(/,? (?:pfv|por favor)$/,'');
 const mode=followupMode(input);
 if(mode){
  if(!last?.topic||last.sequence)return null;
  const topic=clean(last.topic).replace(/^(?:o|a|os|as|um|uma) /,'');
  const hits=searchLessons(topic).filter(x=>x.exact);
  const r=hits.length===1?hits[0].lesson:null;
  const note=listTechnical().find(x=>[x.title,...x.aliases].some(a=>clean(a)===topic));
  if(!r&&!note)return null;
  const main=(r?.explanation||note.definition).split(/(?<=[.!?])\s+/)[0];
  const practice=r?.practice||note.practice;
  const example=r?.example||practice;
  const text={brief:main,simple:main+'\n\nExperimente na prática\n'+practice,example,practice}[mode];
  return {topic:last.topic,text:text===last.answer&&mode!=='brief'?example+'\n\n'+(r?.pitfalls||note.limit):text};
 }
 if(!safeQuestion(q))return null;
 const match=q.match(/^(?:(?:(?:vc|voce) (?:pode |consegue )?)?(?:me (?:explica|explique|explicar)(?: sobre| o que e)?|me (?:fala|fale) sobre|o que e|o q e|oq e|oque e|o que significa|como funciona|pra que serve|para que serve|explique|defina|quero (?:saber|aprender|entender)(?: sobre)?|fale sobre|quis dizer)|e(?: sobre)?) (.+)$/);
 if(match?.[0].startsWith('e ')&&!last?.topic)return null;
 const s=(match?.[1]||q).replace(/^(?:o|a|os|as|um|uma) /,'');
 if(s.length<2||s.length>90||(!match&&s.split(' ').length>5))return null;
 const dict=dictionary(),entries=dict.get(s);
 if(entries?.size===1){
  const r=entries.values().next().value;
  if(!match&&r.definition)return null;
  return summary(r);
 }
 if(entries||!match||s.length<5)return null;
 const similar=new Map();
 for(const [label,rows] of dict)if(near(label,s))for(const [key,row] of rows)similar.set(key,row);
 if(similar.size!==1)return null;
 const r=summary(similar.values().next().value);
 return {...r,text:'Você quis dizer “'+r.topic+'”?\n\n'+r.text};
}
