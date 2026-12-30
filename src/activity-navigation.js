// A per-chat index of supported activities. Never dispatch commands from stored replies.
import {lastMeaningfulTurn} from './social-dialogue.js';
import {localPhrase} from './local-language.js';

export const activityTopic='Retomar atividades';
export const activityLimit=1000;
export const problemTypes=['viagem','compra','estudos'];
const types=[
 ['viagem','Viagem',/^Resolver · viagem$/],
 ['compra','Compra',/^Resolver · compra$/],
 ['estudos','Estudos',/^Resolver · estudos$/],
 ['piso','Piso',/^Calcular piso$/],
 ['tinta','Pintura',/^Calcular tinta$/],
 ['casa','Casa',/^Planejar a casa$/],
 ['compras','Compras',/^Orçamento de compras$/],
 ['receita','Receita',/^Receita · (.+)$/],
 ['conserto','Conserto',/^Conserto · (.+)$/],
 ['checklist','Checklist',/^Checklist · (.+)$/],
 ['trilha','Trilha',/^Trilha · (.+) · ([1-4])$/],
 ['simulado','Simulado',/^(?:Simulado|Resultado do simulado) · (.+)$/],
 ['aula','Aula',/^(?:Estudo|Prática|Gabarito) · (.+)$/]
];
const ask=/^(?:onde (?:eu parei|paramos)|(?:me )?(?:mostre|mostra|listar|ver) (?:as |minhas )?atividades|(?:minhas |retomar )?atividades(?: recentes)?|(?:quero |vamos )?(?:continuar|retomar) (?:de )?onde paramos|o que posso retomar|retomar)$/;
const pick=/^(?:(?:abrir|retomar|opcao) )?(?:a )?(1[0-3]|[1-9])$/;
const direct=/^(?:quero |vamos )?(?:retomar|retome|retoma|continuar|voltar|volte|volta) (?:a |o |ao |pro |os |para os |para a |para o |pra a |pra o |pra |para |meu |minha )?(viagem|compra|estudos|trilha|simulado|quiz|aula|checklist|compras|orcamento|casa|obra|piso|tinta|pintura|receita|conserto|diagnostico)(?: pra mim| para mim)?$/;
const aliases={quiz:'simulado',orcamento:'compras',obra:'casa',pintura:'tinta',diagnostico:'conserto'};
export function activities(turns){
 const result=new Map();
 for(let i=turns.length-1;i>=Math.max(0,turns.length-activityLimit)&&result.size<types.length;i--){
  const turn=turns[i],topic=turn.topic;
  if(!topic||topic.length>155||/[\r\n<>]/.test(topic)||turn.sequence)continue;
  for(const [id,label,pattern] of types){
   const m=topic.match(pattern);
   if(!m)continue;
   if(!result.has(id)){
    const detail=(m[1]?' · '+m[1]:'')+(m[2]?' · etapa '+m[2]:'');
    result.set(id,{id,label,detail,index:i});
   }
   break;
  }
 }
 return [...result.values()];
}
function menu(rows){
 if(!rows.length)return {text:'Ainda não encontrei uma atividade para retomar nesta conversa. Experimente “simulado de matemática”, “checklist de site” ou “orçamento de compras”.'};
 const lines=rows.map(({label,detail},i)=>(i+1)+'. '+label+detail);
 return {topic:activityTopic,text:'Escolha uma atividade desta conversa pelo número ou pelo botão.\n\n'+lines.join('\n')+'\n\nVocê também pode dizer “retomar '+rows[0].id+'”.'};
}
export function isActivitySelection(turns,end){
 if(!pick.test(localPhrase(turns[end].input)))return false;
 return lastMeaningfulTurn(turns.slice(Math.max(0,end-4),end))?.topic===activityTopic;
}
export function resumeName(q){
 const key=q.match(direct)?.[1];
 return aliases[key]||key;
}
export async function navigateActivity(input,turns){
 if(input.length>100||/[\n\r;<>]/.test(input))return null;
 const q=localPhrase(input),id=resumeName(q),number=q.match(pick);
 const last=lastMeaningfulTurn(turns.slice(-4));
 if(ask.test(q)){
  if(last?.sequence&&q==='onde paramos')return null;
  return menu(activities(turns));
 }
 const choosing=number&&last?.topic===activityTopic;
 if(!id&&!choosing)return null;
 const rows=activities(turns);
 const selected=choosing?rows[+number[1]-1]:rows.find(x=>x.id===id);
 if(!selected)return choosing?menu(rows):{text:'Não encontrei essa atividade nesta conversa. Diga “onde paramos?” para consultar as disponíveis.'};
 const recent=turns.slice(-activityLimit);
 const previous=turns[selected.index];
 let reply;
 if(problemTypes.includes(selected.id)){
  const {resumePlan}=await import('./contextual-plan.js');
  return resumePlan(selected.id,recent);
 }
 if(selected.id==='simulado'){
  const {quizChat}=await import('./quiz-chat.js');
  reply=quizChat('retomar simulado',recent);
 }else if(selected.id==='aula'||selected.id==='trilha'){
  const {learningChat}=await import('./learning-chat.js');
  reply=await learningChat(selected.id==='aula'?'rever aula':'repetir etapa',[previous]);
 }else if(selected.id==='checklist'){
  const {checklist}=await import('./action-checklist.js');
  reply=checklist('retomar checklist',recent);
 }else{
  const {everydayChat}=await import('./everyday-chat.js');
  reply=everydayChat('retomar '+selected.id,recent);
 }
 return reply||{text:'Não consegui reconstruir essa atividade. Informe novamente os dados iniciais.'};
}
