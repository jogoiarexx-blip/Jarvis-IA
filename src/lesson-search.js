import {APPLIED_LESSONS} from './applied-lessons-data.js';
import {validateLessons} from './programming-lessons.js';
import {unsafeAction} from './portuguese.js';
import {AI_LESSONS} from './ai-lessons-data.js';
import {EMULATION_LESSONS} from './emulation-lessons-data.js';
import {GAME_LESSONS} from './game-lessons-data.js';
import {GENERAL_LESSONS} from './general-lessons-data.js';
import {JAVA_LESSONS} from './java-lessons-data.js';
import {LOWLEVEL_LESSONS} from './lowlevel-lessons-data.js';
import {MANAGED_LESSONS} from './managed-lessons-data.js';
import {MULTILANG_LESSONS} from './multilang-lessons-data.js';
import {NATIVE_LESSONS} from './native-lessons-data.js';
import {PROGRAMMING_LESSONS} from './programming-lessons-data.js';
import {RUST_LESSONS} from './rust-lessons-data.js';
import {SERVICE_LESSONS} from './service-lessons-data.js';
import {WEBDEV_LESSONS} from './webdev-lessons-data.js';
const catalogs=[
 APPLIED_LESSONS,
 AI_LESSONS,
 EMULATION_LESSONS,
 GAME_LESSONS,
 GENERAL_LESSONS,
 JAVA_LESSONS,
 LOWLEVEL_LESSONS,
 MANAGED_LESSONS,
 MULTILANG_LESSONS,
 NATIVE_LESSONS,
 PROGRAMMING_LESSONS,
 RUST_LESSONS,
 SERVICE_LESSONS,
 WEBDEV_LESSONS
];

const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
 .replace(/[.!?]+$/,'').replace(/\s+/g,' ');
const stop=new Set('a o e as os um uma uns umas de da do das dos para por em no na nos nas ao aos com que sobre meu minha como posso faco eu mais pra quero saber usar funciona explicar jogo jogos'.split(' '));
const equivalents=new Map(Object.entries({
 alocacoes:'alocacao',colisoes:'colisao',spus:'spu',reaproveitar:'reutilizar',
 reutiliza:'reutilizar',reutilizacao:'reutilizar',reutilize:'reutilizar',
 reaproveitamento:'reutilizar',reduz:'reduzir',diminuir:'reduzir',
 js:'javascript',ts:'typescript',csharp:'c#',cpp:'c++',treinamento:'treino'
}));
function terms(text){
 const tokens=normalize(text).match(/c\+\+|c#|three\.js|[a-z0-9]+/g)||[];
 return [...new Set(tokens.filter(t=>!stop.has(t)).map(t=>equivalents.get(t)??t))];
}
const languages=new Set('java javascript typescript rust python c c++ c# kotlin lua swift go ruby php sql dart zig pascal cobol gdscript haskell elixir fortran'.split(' '));
let cache;
function index(){
 if(cache)return cache;
 const counts=new Map(), rows=[];
 for(const catalog of catalogs){
  for(const lesson of validateLessons(catalog)){
   const labels=[lesson.title,...lesson.aliases].map(normalize);
   const heading=new Set(terms(labels.join(' ')));
   if(catalog===JAVA_LESSONS)heading.add('java');
   if(catalog===RUST_LESSONS)heading.add('rust');
   const words=new Set([...heading,...terms([lesson.explanation,lesson.practice,lesson.pitfalls].join(' '))]);
   for(const w of words)counts.set(w,(counts.get(w)||0)+1);
   rows.push({lesson,labels,heading,words});
  }
 }
 return cache={rows,counts};
}

export function searchLessons(query){
 if(typeof query!=='string'||query.length>240)return [];
 const q=normalize(query), tokens=terms(q);
 const {rows,counts}=index();
 const results=[];
 for(const {lesson,labels,heading,words} of rows){
  const exact=labels.includes(q);
  if(!exact){
   if(!tokens.length||tokens.some(t=>languages.has(t)&&!heading.has(t)))continue;
   if(tokens.length===1&&!heading.has(tokens[0]))continue;
  }
  let hits=0,score=0,distinctive=false;
  for(const token of tokens){
   if(!words.has(token))continue;
   hits++;
   const frequency=counts.get(token);
   if(frequency<=15&&!languages.has(token))distinctive=true;
   score+=Math.log(1+rows.length/frequency)*(heading.has(token)?2:1);
  }
  if(!exact&&hits<Math.ceil(tokens.length*0.75))continue;
  results.push({lesson,exact,score:exact?1000:score,confident:hits>=3&&distinctive&&hits===tokens.length});
 }
 return results.sort((a,b)=>b.score-a.score).slice(0,3);
}

export function lessonSearchReply(input){
 if(typeof input!=='string'||input.length>240||/[\r\n;<>"()]/.test(input)||unsafeAction(input))return null;
 const q=normalize(input).replace(/^(?:jarvis|jarves)[, ]+/,'');
 const explicit=q.match(/^(?:buscar|buscar por|procurar|pesquisar) (?:aulas?|licoes|licao)(?: sobre| de)? (.+)$/);
 const natural=q.match(/^(?:como|por que|me explica|quero aprender|quero entender|me ensina|me ensine)(?: sobre)? (.+)$/);
 if(!explicit&&!natural)return null;
 const results=searchLessons((explicit||natural)[1]);
 const [top,next]=results;
 if(q.includes(":")&&!top?.exact)return null;
 if(!top)return explicit?{topic:null,text:'Não encontrei uma aula com esses termos. Tente o nome do conceito ou da linguagem.'}:null;
 // Exact titles/aliases are strong evidence even when the subject is a single token.
 if(!explicit&&!top.exact&&!top.confident)return null;
 if(next&&next.score>=top.score*0.8){
  const choices=results.filter(x=>x.score>=top.score*0.8).map(x=>x.lesson.title);
  const options=choices.map(title=>'• Buscar aula sobre '+title);
  return {topic:null,choices,text:'Qual destas aulas você quer consultar?\n'+options.join('\n')};
 }
 const r=top.lesson;
 return {topic:r.title,text:[
  'Aula encontrada — '+r.title,r.explanation,'Aplicação\n'+r.practice,
  'Exemplo\n'+r.example,'Cuidados\n'+r.pitfalls,'Referência da aula\n'+r.reference
 ].join('\n\n')};
}

// Links describe related study topics, not prerequisites. IDs are local to a catalog.
export function lessonPath(start,end){
 if(!start||!end||start===end)return null;
 const catalog=catalogs.find(group=>group.includes(start));
 if(!catalog?.includes(end))return null;
 const queue=[[start]],seen=new Set([start]);
 for(const path of queue){
  const last=path.at(-1);
  if(last===end)return path;
  if(path.length>=4)continue;
  for(const item of catalog){
   if(seen.has(item))continue;
   if(last.related.includes(item.id)||item.related.includes(last.id)){
    seen.add(item);
    queue.push([...path,item]);
   }
  }
 }
 return null;
}
export const curriculum=()=>index().rows.map(r=>r.lesson);
export function neighbors(lesson){
 const group=catalogs.find(rows=>rows.includes(lesson));
 return group?.filter(r=>lesson.related.includes(r.id))||[];
}
