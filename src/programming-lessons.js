import {PROGRAMMING_LESSONS} from './programming-lessons-data.js';
import {unsafeAction} from './portuguese.js';
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ');
const clean=s=>fold(s).replace(/^(?:o|a|os|as|um|uma) /,'');
export function validateLessons(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>200)throw Error('Currículo inválido');
 const ids=new Set(),aliases=new Map();
 for(const r of rows){
 if(!r||! /^[a-z0-9-]+$/.test(r.id)||ids.has(r.id)||!['básico','intermediário','avançado'].includes(r.level))throw Error('Lição inválida');ids.add(r.id);
 for(const k of ['title','explanation','practice','example','pitfalls','exercise','expected','reference'])if(typeof r[k]!=='string'||!r[k].trim()||r[k].length>1400)throw Error('Campo inválido: '+k);
 if(!/^https:\/\/[a-z0-9.-]+\//i.test(r.reference)||!Array.isArray(r.aliases)||!Array.isArray(r.related))throw Error('Referência inválida');
 for(const a of new Set([r.title,...r.aliases].map(clean))){if(!a||aliases.has(a))throw Error('Alias ambíguo: '+a);aliases.set(a,r.id);}
 }
 for(const r of rows)if(r.related.some(x=>!ids.has(x)||x===r.id)||new Set(r.related).size!==r.related.length)throw Error('Relação inválida');
 return rows;
}
let index;
function catalog(){return index??=validateLessons(PROGRAMMING_LESSONS);}
export function lessonInfo(){const rows=catalog();return {total:rows.length,relations:rows.reduce((n,r)=>n+r.related.length,0),words:rows.reduce((n,r)=>n+[r.explanation,r.practice,r.pitfalls,r.exercise,r.expected].join(' ').split(/\s+/).length,0)};}
export function findLesson(topic){if(typeof topic!=='string'||topic.length>150)return null;const s=clean(topic);return catalog().find(r=>[r.title,...r.aliases].some(a=>clean(a)===s))??null;}
export function lessonRequest(input){
 if(typeof input!=='string'||input.length>240||/[\r\n;:<>"'()]/.test(input)||unsafeAction(input))return null;
 const s=fold(input).replace(/^(?:jarvis|jarves)[, ]+/,'').replace(/[.!?]+$/,'');
 if(/^(?:quais licoes de programacao|curriculo de programacao|escola de programacao)$/.test(s))return {mode:'catalog'};
 const m=s.match(/^(aula (?:sobre|de)|me ensina sobre|me ensine sobre|explique em detalhes|explica em detalhes|aprofundar|quero aprofundar|exercicio (?:sobre|de)|exemplo (?:sobre|de)|o que e|oq e|o que significa|como funciona|me explica) (.+)$/);
 if(!m)return null;const lesson=findLesson(m[2]);if(!lesson)return null;
 return {mode:m[1].startsWith('exercicio')?'exercise':m[1].startsWith('exemplo')?'example':'full',lesson};
}
export function answerLesson(request){
 if(!request)return null;
 if(request.mode==='catalog')return {topic:null,text:'Escola de programação — '+catalog().length+' lições aprofundadas:\n'+catalog().map(r=>'• '+r.title+' ('+r.level+')').join('\n')+'\nPeça “aula sobre [tema]”, “exercício de [tema]” ou “exemplo de [tema]”.'};
 const r=request.lesson;if(!r)return null;
 const footer='\n\nReferência para aprofundar: '+r.reference+'\nMaterial didático autoral; código ilustrativo, não executado automaticamente.';
 const full='Aula: '+r.title+' — nível '+r.level+'\n\nComo funciona:\n'+r.explanation+'\n\nAplicação:\n'+r.practice+'\n\nExemplo:\n'+r.example+'\n\nErros comuns e limites:\n'+r.pitfalls+'\n\nExercício:\n'+r.exercise+'\nCritério de verificação: '+r.expected+'\n\nEstude também: '+r.related.map(id=>catalog().find(x=>x.id===id).title).join(', ');
 const body=request.mode==='exercise'?'Exercício de '+r.title+'\n'+r.exercise+'\nCritério de verificação: '+r.expected:request.mode==='example'?'Exemplo de '+r.title+'\n'+r.example+'\n'+r.pitfalls:full;
 return {topic:r.title,text:body+footer};
}
