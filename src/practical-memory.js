import {activityLimit,isActivitySelection,resumeName} from './activity-navigation.js';
import {lastMeaningfulTurn} from './social-dialogue.js';
import {localPhrase} from './local-language.js';

const resumes={
 casa:'Planejar a casa',obra:'Planejar a casa',piso:'Calcular piso',tinta:'Calcular tinta',
 pintura:'Calcular tinta',receita:'Receita · ',conserto:'Conserto · ',diagnostico:'Conserto · ',
 compras:'Orçamento de compras',orcamento:'Orçamento de compras'
};
function resume(q){
 const match=q.match(/^(?:retomar|retome|voltar|volte|continuar|continue)(?: ao| a| o| com| para| pra)?(?: a| o| meu| minha)? (?:calculo de |projeto da )?(casa|obra|piso|tinta|pintura|receita|conserto|diagnostico|compras|orcamento)$/);
 return resumes[resumeName(q)]||(match&&resumes[match[1]]);
}
// A deliberate resume can bridge a diversion. Ordinary short answers cannot.
// Never use a generated answer as a price, instruction or project field.
export function practicalMemory(q,turns){
 const recent=turns.slice(-activityLimit),requested=resume(q),history=[];
 let target=requested,end=recent.length;
 while(end>0){
  const t=target?recent[end-1]:lastMeaningfulTurn(recent.slice(Math.max(0,end-4),end));
  if(!t)break;
  end=recent.lastIndexOf(t,end-1);
  if(target&&!t.topic?.startsWith(target))continue;
  if(!/^(?:Receita|Conserto|Planejar a casa|Calcular piso|Calcular tinta|Orçamento de compras)/.test(t.topic||''))break;
  if(typeof t.input!=='string'||t.input.length>450||/[\n\r;<>]/.test(t.input))break;
  const text=localPhrase(t.input);
  target=resume(text)||(isActivitySelection(recent,end)?t.topic:null);
  if(target)continue;
  history.push({...t,q:text});
  if(/^(?:novo projeto|outra casa|nova casa|outro terreno|novo terreno|novo orcamento|novo piso|outro piso)\b/.test(text))break;
 }
 return {history:history.reverse(),requested};
}
