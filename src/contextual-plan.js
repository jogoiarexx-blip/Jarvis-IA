import {localPhrase} from './local-language.js';
import {lastMeaningfulTurn} from './social-dialogue.js';
import {activityLimit,isActivitySelection} from './activity-navigation.js';
import {initial,startKind,updatePlan} from './plan-language.js';
import {presentPlan} from './plan-calculations.js';

const prefix='Resolver · ';
const subject=topic=>topic?.match(/^Resolver · (viagem|compra|estudos)$/)?.[1];
const blocked=/\b(?:publique|publicar|envie|enviar|execute|executar|apague|registre|salve|salvar|converta|converter|anexo|arquivo|aprenda|resuma|ensine|memorize|codigo|gere|comprar agora|pague|pagar agora)\b/;
const general=/^(?:como funciona o raciocinio contextual|resolver (?:um )?problema|me ajude a resolver um problema|raciocinio contextual)$/;
const commands=/^(?:o que falta|oq falta|quanto falta|ver etapas|mostrar etapas|ver plano|proxima etapa|recalcular|e agora|quais os proximos passos|quanto fica|qual o total)$/;
const isSafe=s=>typeof s==='string'&&s.length<=450&&!/[\n\r;<>:]/.test(s);
function read(s){
 return localPhrase(s)
  .replace(/^(?:como |me ajuda a |me ajude a )(?=planejar |calcular )/,'')
  .replace(/^tenho (?:r\$ *)?(\d+(?:[.,]\d+)*) reais?(?:,? e|,| para| pra) (?:quero |preciso )?comprar (.+)$/,'comprar $2 com limite de $1 reais')
  .replace(/^(?:resolva|resolva isso|calcule|me ajude a resolver) (?:em etapas|passo a passo)[, ]+/,'');
}
function restore(kind,turns){
 const rows=[];
 for(let i=turns.length-1;i>=Math.max(0,turns.length-activityLimit);i--){
  const t=turns[i];
  if(subject(t.topic)!==kind||t.sequence||isActivitySelection(turns,i))continue;
  if(!isSafe(t.input)||rows.length>=100)return null;
  const q=read(t.input);
  if(blocked.test(q))return null;
  rows.push(q);
  if(startKind(q)!==kind)continue;
  let state=initial(kind);
  for(const line of rows.reverse()){
   if(commands.test(line))continue;
   const r=updatePlan(state,line);
   if(r?.state)state=r.state;
  }
  return state;
 }
 return null;
}
function relevant(q,kind){
 if(commands.test(q)||/^(?:(?:e|custa|sao) )?(?:r\$ *)?\d+(?:[.,]\d+)?(?: reais)?$/.test(q))return true;
 if(/\b(?:casa|receita|piso|conserto|simulado|trilha|compras|terreno|computador|checklist|jogo|parede)\b/.test(q))return false;
 if(kind==='estudos')return /\b(?:dias?|paginas?|aulas?|questoes|questao|exercicios?|li|resolvi|estudei|conclui|fiz)\b/.test(q);
 if(/\b(?:limite|orcamento|cabe|posso gastar|teto)\b/.test(q))return true;
 return kind==='compra'?/\b(?:desconto|preco unitario|parcelas?|parcelar|vezes|frete|cada|quantidade|itens|unidades?|pecas)\b/.test(q):
  /(?:\b(?:ida|volta|dividir|ratear|pessoas?|pedagios?|gasolina|diesel|litro|etanol|quilometros?|combustivel)\b|\d *km\b)/.test(q);
}
const expired={text:'O início do problema saiu do histórico disponível. Envie o objetivo e os valores de novo para evitar uma conta parcial.'};
export function resumePlan(kind,turns){
 const state=restore(kind,turns);
 return state?{topic:prefix+kind,text:presentPlan(state)}:expired;
}
export function contextualPlan(input,turns=[],review=false){
 if(!isSafe(input))return null;
 const q=read(input),last=lastMeaningfulTurn(turns);
 if(blocked.test(q))return null;
 if(/^(?:divida|divide|separe|organize|organiza) (?:.+ em etapas|em etapas .+)$/.test(q)&&!startKind(q))
  return {text:'Qual é o objetivo e quais atividades você já identificou? Posso organizar uma sequência, por exemplo “divida em etapas pesquisar fornecedores, comparar propostas e montar orçamento”.'};
 if(general.test(q))return {text:'Qual problema você quer resolver? Posso calcular uma viagem, comparar uma compra com seu limite ou distribuir uma meta de estudos. Por exemplo, “preciso ler 150 páginas em 6 dias”. Para rever um resultado, peça “confira sua resposta”.'};
 const start=startKind(q);
 if(start&&/\b(?:nao|n|nn|nunca|naum)\b/.test(q))return {text:'Não iniciei um novo plano. Qual é o objetivo?'};
 const kind=start||(!last?.sequence&&subject(last?.topic));
 if(!kind||!start&&!review&&!relevant(q,kind))return null;
 if(!start&&!review&&/^(?:quanto (?:e|da)|calcule|qual a media|converta|transforme|resuma|qual e a area) /.test(q))return null;
 const topic=prefix+kind;
 const state=start?initial(kind):restore(kind,turns);
 if(!state)return expired;
 if(review||commands.test(q)){
  const text=presentPlan(state);
  if(review&&last.answer!==text&&!last.answer.endsWith('\n\n'+text))
   return {topic,text:'A resposta anterior não coincide com o recálculo. Confira os dados antes de usar este resultado.\n\n'+text};
  return {topic,text};
 }
 const updated=updatePlan(state,q);
 if(!start&&!updated)return null;
 if(updated?.error)return {topic,text:updated.error+(start?'':' Mantive os dados anteriores.')+'\n\n'+presentPlan(state)};
 return {topic,text:presentPlan(updated?.state||state)};
}
