// Read-only review of the last task. Rebuild it with the established solvers,
// then check independent constraints. Old text is only used for comparison.
import {brl} from './local-budget.js';
import {everydayChat} from './everyday-chat.js';
import {checklist} from './action-checklist.js';
import {conversationMath} from './conversation-math.js';
import {localPhrase} from './local-language.js';
import {lastMeaningfulTurn} from './social-dialogue.js';
import {contextualPlan} from './contextual-plan.js';

const native=new Map([['Calcular piso','piso'],['Calcular tinta','tinta'],['Planejar a casa','casa'],['Orçamento de compras','compras']]);
const close=(x,y)=>Math.abs(x-y)<1e-7*Math.max(1,Math.abs(y));
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4});
const fail='Encontrei uma inconsistência na conta. Revise os dados antes de usar o resultado.';
export function verifyEstimate(kind,c){
 if(!c)return null;
 if(kind==='casa'){
  if(!c.size)return 'Qual é a área construída prevista em m²? A área do terreno não determina essa medida.';
  if(!c.rate)return 'Qual é o preço cotado por m² de área construída?';
  if(!Number.isSafeInteger(c.amount)||Math.abs(c.amount-c.size*c.rate*100)>.500001)return fail;
  return 'Recalculei a área construída de '+fmt(c.size)+' m² pela cotação informada. Estimativa de '+brl(c.amount)+'. Confira os itens incluídos com o responsável pelo orçamento.';
 }
 if(kind==='tinta'){
  if(!c.coats)return 'Quantas demãos você pretende aplicar?';
  if(!c.cover)return 'Qual o rendimento em m² por litro por demão indicado no rótulo?';
  if(!close(c.litres*c.cover,c.area*c.coats))return fail;
  return 'Conferi pela cobertura — '+fmt(c.litres)+' L × '+fmt(c.cover)+' m²/L ≈ '+fmt(c.area*c.coats)+' m² de aplicação. Usei os valores sem arredondar.';
 }
 if(kind==='piso'){
  if(!c.cover)return 'Quantos m² cada caixa cobre? Depois preciso do preço por caixa para o total.';
  const required=c.rooms.reduce((n,r)=>n+r.area,0)*(1+c.waste/100);
  if(!close(required,c.buy)||c.boxes*c.cover+1e-8<required||(c.boxes-1)*c.cover>=required)return fail;
  const check='Conferi a cobertura — '+c.boxes+' caixas cobrem '+fmt(c.boxes*c.cover)+' m² para '+fmt(c.buy)+' m² com sobra. Uma caixa a menos não basta.';
  if(!c.price)return check+' Quanto custa cada caixa?';
  const base=c.price*c.boxes;
  const net=c.amount-c.freight-Math.round(c.area*c.rate);
  if(!Number.isSafeInteger(c.amount)||Math.abs(net-base*(1-Math.round(c.discount*100)/10000))>.5001)return fail;
  return check+' Total recalculado de '+brl(c.amount)+' com os valores informados.';
 }
 if(kind==='compras'){
  if(!c.items.length)return 'Quais são as quantidades e os preços unitários?';
  const sum=c.items.reduce((n,i)=>n+i.price*i.qty,0);
  if(!Number.isSafeInteger(c.total)||sum!==c.subtotal||c.total-c.freight+c.cut!==sum||
     Math.abs(c.cut-sum*Math.round(c.discount*100)/10000)>.5001)return fail;
  return 'Conferi os itens e o total — '+brl(sum)+' − '+brl(c.cut)+' de desconto + '+brl(c.freight)+' de frete = '+brl(c.total)+'.';
 }
 return null;
}
const unavailable={text:'Não tenho como confirmar essa resposta automaticamente. Envie a conta original, uma fonte ou o resultado de um teste para comparar.'};
export function reviewAnswer(input,turns){
 const last=lastMeaningfulTurn(turns),topic=last?.topic||'',q=localPhrase(input);
 if(!last||last.sequence)return unavailable;
 if(topic.startsWith('Resolver · '))return contextualPlan(input,turns,true)||unavailable;
 if(topic==='Cálculo')return conversationMath(input,turns)||unavailable;
 if(topic.startsWith('Checklist · ')){
  const result=checklist('ver progresso',turns);
  return result?.topic?{topic,text:result.text+'\n\nRevisei as marcações da conversa. A execução real das tarefas precisa ser conferida por você.'}:unavailable;
 }
 const kind=native.get(topic);
 if(kind){
  const result=everydayChat('retomar '+kind,turns);
  if(result?.topic!==topic)return unavailable;
  const check=verifyEstimate(kind,result.calculation);
  if(!check)return {topic,text:result.text};
  if(check===fail)return {topic,text:check};
  const total=result.calculation.total??result.calculation.amount;
  const mismatch=total!=null&&/Total — |Total recalculado de |Estimativa de |por m² = /.test(last.answer)&&
   !last.answer.includes(brl(total));
  return {topic,text:(mismatch?'O valor anterior diverge do recálculo. ':'')+check};
 }
 if(/^(?:Estudo|Prática|Gabarito) · /.test(topic))
  return {topic,text:'Posso recuperar o material usado nesta aula. Diga “qual a fonte?”. A consulta local não confirma se a referência está atualizada.'};
 if(/falta/.test(q))return {text:'Qual é a tarefa e qual resultado você quer obter? Posso identificar os dados pendentes de uma obra, compra, viagem ou meta de estudos.'};
 return unavailable;
}
