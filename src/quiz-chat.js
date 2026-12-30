import {activityLimit,isActivitySelection,resumeName} from './activity-navigation.js';
import {bank} from './quiz-bank.js';
import {lastMeaningfulTurn} from './social-dialogue.js';

const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ')
 .replace(/^(?:(?:oi|ola|jarvis|por favor|pfv)[,!. ]+){1,3}/,'').replace(/[.!?]+$/,'').trim();
export const categories=Object.keys(bank);
const aliases=new Map(categories.map(name=>[clean(name),name]));
for(const [key,idx] of Object.entries({'lingua portuguesa':0,matematica:1,contas:1,ciencia:2,'programacao basica':5,ia:6,'inteligencia artificial':6,games:7,computador:8,tecnologia:8,casa:9,cozinha:9}))aliases.set(key,categories[idx]);
const mixed='Geral';
for(const label of ['geral','variado','misto','conhecimentos gerais','tudo'])aliases.set(label,mixed);
const menuTopic='Escolher simulado',playing='Simulado · ',done='Resultado do simulado · ';
const options=[...categories,mixed];
const parseStart=q=>q.match(/^(?:(?:quero |vamos |bora |pode |me )?(?:fazer |faca |faz |montar |monte |crie |iniciar |inicie |comecar |quero |manda )?(?:um |uma )?)(?:quiz|simulado|teste de conhecimentos)(?: (?:de |do |sobre |em |para |pra )?(.+))?$/);
const choice=q=>aliases.get(q)||(/^(?:[1-9]|10|11)$/.test(q)?options[Number(q)-1]:null);
const menu=()=>({topic:menuTopic,text:'Qual matéria você quer praticar? Diga o nome ou o número. São cinco questões com correção e explicação.\n\n'+options.map((name,i)=>(i+1)+'. '+name).join('\n')});
const label=s=>s.finished?done+s.subject:playing+s.subject;
const question=(row,i,round)=>{
 const correct=(1+2*i+Math.floor(i/3)+round+row[0].length)%3;
 const [prompt,right,b,c,why]=row;
 const choices=i%2?[b,c]:[c,b];
 choices.splice(correct,0,right);
 return {row,prompt,choices,correct,why};
};
function create(subject,round=0,retry=null,attempt=0){
 const pool=subject===mixed?categories.map((cat,i)=>bank[cat][(i+Math.floor(round/2))%bank[cat].length]):bank[subject];
 const rows=retry||Array.from({length:5},(_,i)=>pool[(round*5+i)%pool.length]);
 return {subject,round,attempt,items:rows.map((r,i)=>question(r,i,round+attempt)),pos:0,misses:[],finished:false};
}
const score=s=>'Acertos — '+(s.pos-s.misses.length)+' de '+s.pos;
function prompt(s){
 const current=s.items[s.pos];
 return 'Questão '+(s.pos+1)+' de '+s.items.length+' · '+s.subject+'\n'+current.prompt+'\n\n'+
  current.choices.map((v,i)=>'ABC'[i]+') '+v).join('\n')+'\n\nResponda A, B ou C. Para sair, diga “encerrar simulado”.';
}
function report(s){
 const review=s.misses.map(i=>{
  const item=s.items[i];
  return '• '+item.prompt+'\n'+item.choices[item.correct]+' — '+item.why;
 });
 return 'Resultado · '+s.subject+'\n'+score(s)+' ('+Math.round(100*(s.pos-s.misses.length)/s.pos)+'%)'+
  (review.length?'\n\nPara revisar\n'+review.join('\n\n')+'\n\nDiga “refazer erros” para treinar essas questões.':'\n\nVocê acertou todas as questões desta rodada!')+
  '\nDiga “nova rodada” ou “trocar matéria”.';
}
function display(s,prefix=''){
 return {topic:label(s),text:prefix+(s.finished?report(s):prompt(s))};
}
function step(s,q){
 if(s.finished){
  if(/^(?:refazer (?:os )?erros|revisar erros|refazer as que errei|tentar de novo)$/.test(q)&&s.misses.length)
   return {state:create(s.subject,s.round,s.misses.map(i=>s.items[i].row),s.attempt+1)};
  if(/^(?:nova rodada|mais uma rodada|mais questoes|de novo|outro simulado)$/.test(q))return {state:create(s.subject,s.round+1)};
 }
 if(/^(?:qual (?:e )?(?:a )?minha nota|quantas acertei|placar|meu resultado|repita a pergunta|repetir pergunta|continuar simulado)$/.test(q))
  return {state:s,prefix:s.finished?'':(s.pos?score(s):'Nenhuma questão respondida.')+'\n\n'};
 if(s.finished)return null;
 const m=q.match(/^(?:(?:minha )?resposta(?: e)?[: ]+|(?:eu )?(?:acho que e |escolho |marco |vou de ))?(?:(?:a )?(?:alternativa|opcao|letra) )?([abc123])\)?$/);
 const skip=/^(?:pular|pular questao|nao sei|mostrar resposta|gabarito)$/.test(q);
 const item=s.items[s.pos];
 // Single letters identify buttons. Longer answers may match the option itself.
 const matches=item.choices.map(clean);
 const exact=matches.indexOf(q);
 const written=exact!==-1&&matches.lastIndexOf(q)===exact&&!/^[abc]$/.test(q);
 if(!m&&!skip&&!written){
  if(/^(?:(?:letra|alternativa) )?[d-z0-9]$/.test(q))return {state:s,prefix:'Escolha A, B ou C. A pontuação foi mantida.\n\n'};
  return null;
 }
 const picked=skip?-1:written?exact:'abc'.includes(m[1])?'abc'.indexOf(m[1]):Number(m[1])-1;
 const right=picked===item.correct;
 if(!right)s.misses.push(s.pos);
 s.finished=++s.pos===s.items.length;
 const prefix=(right?'Acertou! ':skip?'Questão pulada. ':'Você marcou '+'ABC'[picked]+'. ')+
  'Resposta correta — '+'ABC'[item.correct]+') '+item.choices[item.correct]+'\n'+item.why+'\n\n';
 return {state:s,prefix};
}
// Rebuild only from recognized user choices in this conversation. Never use
// a stored answer as an answer key, command, score or question source.
function restore(turns,back=false){
 let end=turns.length;
 const moves=[];
 while(end>0){
  if(back){
   while(end>0&&!turns[end-1].topic?.startsWith(playing)&&!turns[end-1].topic?.startsWith(done))end--;
   back=false;
  }
  const t=lastMeaningfulTurn(turns.slice(Math.max(0,end-4),end));
  if(!t?.topic?.startsWith(playing)&&!t?.topic?.startsWith(done))break;
  const q=clean(t.input).replace(/^(?:quero )?praticar (?!(?:sobre|em|de) )/,'simulado de '),start=parseStart(q);
  end=turns.lastIndexOf(t,end-1);
  if(resumeName(q)==='simulado'||isActivitySelection(turns,end)){back=true;continue;}
  const subject=start?.[1]?choice(start[1]):lastMeaningfulTurn(turns.slice(Math.max(0,end-4),end))?.topic===menuTopic?choice(q):null;
  if(subject&&t.topic===playing+subject){
   let state=create(subject);
   for(const move of moves.reverse()){
    state=step(state,move.q)?.state;
    if(!state||label(state)!==move.topic)return null;
   }
   return state;
  }
  moves.push({q,topic:t.topic});
 }
 return null;
}
export function quizChat(input,turns=[]){
 if(typeof input!=='string'||input.length>140||/[\r\n;<>]/.test(input))return null;
 turns=turns.slice(-activityLimit);
 const normalized=clean(input);
 if(resumeName(normalized)==='simulado'){
  const restored=restore(turns,true);
  return restored?display(restored,restored.finished?'':score(restored)+'\n\n'):{text:'Não consegui recuperar a rodada completa. Escolha um novo simulado.'};
 }
 const q=normalized.replace(/^(?:quero )?praticar (?!(?:sobre|em|de) )/,'simulado de '),last=lastMeaningfulTurn(turns),topic=last?.topic||'';
 const start=parseStart(q);
 if(!choice(start?.[1])&&/^(?:quero )?praticar /i.test(normalized))return null;
 if(start||topic===menuTopic&&choice(q)){
  const subject=choice(start?start[1]:q);
  return subject?display(create(subject)):menu();
 }
 if(!topic.startsWith(playing)&&!topic.startsWith(done)&&topic!==menuTopic)return null;
 if(/^(?:encerrar simulado|parar simulado|sair do simulado|sair|cancelar simulado)$/.test(q))return {text:'Simulado encerrado. Você pode escolher outro assunto.'};
 if(q==='trocar materia')return menu();
 if(topic===menuTopic)return null;
 const state=restore(turns);
 if(!state)return /^(?:[abc123]|nova rodada|refazer erros|placar)$/.test(q)?menu():null;
 const next=step(state,q);
 return next?display(next.state,next.prefix):null;
}
