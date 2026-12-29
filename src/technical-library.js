import {TECHNICAL_NOTES,TECHNICAL_VERSION} from './technical-data.js';
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const stop=new Set('a o as os um uma de do da das dos e em no na nos nas sobre para pra por que qual quais como serve funciona significado me voce vc sabe explique explicacao conceito conceitos tecnica tecnicas melhorar meu nosso projeto jogo'.split(' '));
const distinct=s=>[...new Set(normalize(s).split(' ').filter(x=>x&&!stop.has(x)))];
export function validateTechnicalNotes(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>200)throw Error('Biblioteca inválida');const ids=new Set();
 for(const r of rows){if(!r||typeof r.id!=='string'||!/^[a-z0-9-]+$/.test(r.id)||ids.has(r.id))throw Error('ID inválido ou duplicado');ids.add(r.id);
 for(const k of ['category','title','definition','practice','limit'])if(typeof r[k]!=='string'||!r[k].trim()||r[k].length>700)throw Error('Campo inválido: '+k);
 if(!Array.isArray(r.aliases)||!r.aliases.length||r.aliases.length>12||r.aliases.some(a=>typeof a!=='string'||!normalize(a)||a.length>100))throw Error('Alias inválido');
 if(r.reference!==null&&(typeof r.reference!=='string'||!/^https:\/\/[a-z0-9.-]+(?:\/|$)/i.test(r.reference)))throw Error('Referência inválida');
 }return rows;
}
let index;
function getIndex(){if(!index)index=validateTechnicalNotes(TECHNICAL_NOTES).map(r=>({r,terms:[...new Set([r.title,...r.aliases].map(normalize))].map(t=>({t,words:distinct(t)}))}));return index;}
const copy=r=>({...r,aliases:[...r.aliases]});
export function libraryInfo(){const rows=getIndex();return {version:TECHNICAL_VERSION,total:rows.length,categories:[...new Set(rows.map(x=>x.r.category))],aliases:rows.reduce((n,x)=>n+x.terms.length,0)};}
export function listTechnical(category=''){return getIndex().map(x=>x.r).filter(r=>!category||r.category===category).map(copy);}
export function searchTechnical(query,{category='',limit=3}={}){
 if(typeof query!=='string'||!query.trim()||query.length>500||!Number.isInteger(limit)||limit<1||limit>10)return [];
 const q=normalize(query),tokens=distinct(q);if(!tokens.length)return [];
 const padded=' '+q+' ',rows=[];
 for(const {r,terms} of getIndex()){if(category&&r.category!==category)continue;let score=0,matched='';
 for(const {t,words} of terms){if(!words.length)continue;
 const rank=q===t?100+words.length:padded.includes(' '+t+' ')?40+words.length*3:0;
 if(rank>score){score=rank;matched=t;}
 }if(score)rows.push({note:copy(r),score,matched});}
 return rows.sort((a,b)=>b.score-a.score||a.note.id.localeCompare(b.note.id)).slice(0,limit);
}
export function formatTechnical(matches){
 if(!matches.length)return '';
 return 'Biblioteca técnica do Jarvis (CP52; conhecimento geral, não diagnóstico do seu projeto):\n\n'+matches.map(({note:r})=>r.title+' — '+r.definition+'\nAplicação: '+r.practice+'\nLimite: '+r.limit+'\n'+(r.reference?'Referência para aprofundar: '+r.reference:'Fonte: nota técnica autoral, sem referência externa específica.')).join('\n\n');
}
