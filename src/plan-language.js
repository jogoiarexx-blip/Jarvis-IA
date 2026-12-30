// Read only bounded, unit-labelled quantities. Reject an entire change if a
// number is unexplained, repeated with another value, or out of range.
import {cents} from './local-budget.js';
import {solvePlan,questionFor} from './plan-calculations.js';

const study=/\b(paginas?|questoes|questao|aulas?|exercicios?)\b/;
export function startKind(q){
 if(/^(?:quero |vou |preciso |tenho que |vamos |me ajude a )?(?:fazer |planejar |calcular |calcule |planeje |quanto (?:vou )?gastar? )?(?:uma |a |minha |a minha |o custo (?:da|de uma|da minha) )?(?:viagem|viajar|viajo|(?:rodar|percorrer)(?= \d+ *km))\b/.test(q)||
    /\b(?:gasolina|combustivel|etanol|diesel|viagem)\b/.test(q)&&/\b(?:quanto|calcule|calcular|gasto|custo)\b/.test(q)&&/\d *km\b/.test(q))return 'viagem';
 if(/^(?:(?:quero|preciso|tenho que|vou|vamos|pretendo) )?comprar \d+ |^(?:calcule|planeje|planejar|calcular) (?:a |uma |minha |o custo da )?compra\b/.test(q))return 'compra';
 if(/^(?:plano de estudos|cronograma de estudos|(?:planejar|planeje|organize|organizar) (?:os |meus )?estudos)$/.test(q)||
   study.test(q)&&/\d/.test(q)&&/\b(?:estudar|ler|resolver|revisar|terminar|cronograma|por dia|em \d+ dias)\b/.test(q))return 'estudos';
 return null;
}
export function initial(kind){
 if(kind==='viagem')return {kind,legs:1,tolls:0};
 if(kind==='compra')return {kind,freight:0,discount:0};
 return {kind,done:0};
}
const monetary=new Set(['unit','freight','tolls','limit']);
const max={distance:100000,efficiency:500,discount:100,quantity:9999,parts:1000,amount:1000000,done:1000000,days:3650};
function readNumber(k,raw){
 if(monetary.has(k))return cents(raw);
 if(!/^\d{1,7}(?:[.,]\d{1,2})?$/.test(raw))return null;
 const value=Number(raw.replace(',','.'));
 if(!['distance','efficiency','discount'].includes(k)&&!Number.isInteger(value))return null;
 return value<=max[k]?value:null;
}
const invalid='Não consegui confirmar os valores. Use números positivos com a unidade e um valor por dado.';
export function updatePlan(state,q){
 const changes={},kind=state.kind;
 let error='',rest=q.replace(/(\d)[,.] /g,'$1 ');
 function put(k,v){
  if(v==null||v===0&&!['done','discount','freight','limit','tolls'].includes(k))error=invalid;
  else if(changes[k]!==undefined&&changes[k]!==v)error='Encontrei valores conflitantes. '+(questionFor(kind,k)||'Qual deles devo usar?');
  else changes[k]=v;
 }
 function take(k,re){
  rest=rest.replace(re,(_,raw)=>{put(k,readNumber(k,raw));return ' ';});
 }
 if(/\b(?:nao|naum|n|nn|nunca|nem|ou)\b|[-+]\s*\d|\d\s*-\s*\d/.test(q))
  return {error:'Não usei a alteração. Informe um único valor afirmativo por dado.'};
 const missing=solvePlan(state).missing;
 if(kind==='viagem'&&/\b(?:km\s*\/\s*h|litros? por 100|km por hora|velocidade)\b/.test(q))
  return {error:'Informe distância em km e consumo em km/L. Não use velocidade ou litros por 100 km.'};
 const bare=q.match(/^(?:(?:sao|e|custa|na verdade|corrigindo) )?(r\$ *)?(\d+(?:[.,]\d+)?)( reais)?$/);
 if(bare&&missing?.length){
  const k=missing[0];
  if(k==='amount')return {error:questionFor(kind,k)};
  if((bare[1]||bare[3])&&!monetary.has(k))return {error:questionFor(kind,k)};
  put(k,readNumber(k,bare[2]));rest='';
 }else if(kind==='estudos'){
  const names={pagina:'páginas',quest:'questões',aula:'aulas',exercicio:'exercícios'};
  rest=rest.replace(/\b(?:ja )?(?:(li|estudei|resolvi|conclui|terminei|fiz|assisti) )?(\d[\d.,]*) (paginas?|questoes|questao|aulas?|exercicios?)\b(?: (lidas?|feitas?|resolvidas?|concluidas?))?/g,(_,verb,n,unit,done)=>{
   const subject=names[Object.keys(names).find(x=>unit.startsWith(x))];
   if(state.subject&&subject!==state.subject)error='Não misturei unidades. Inicie outro plano para essa meta.';
   put('subject',subject);
   const k=verb||done?'done':'amount';
   put(k,readNumber(k,n));return ' ';
  });
  take('done',/\b(?:ja )?(?:li|estudei|resolvi|conclui|terminei|fiz|assisti) (\d+)\b/g);
  take('days',/\b(\d+) dias?\b/g);
  if(/\b(?:por dia|diarias?)\b/.test(q)&&/\d+ (?:paginas?|questoes|aulas?|exercicios?) por dia/.test(q))error='Informe a quantidade total e o número de dias disponíveis.';
 }else{
  if(/\b(?:cabe|orcamento|limite|teto|posso gastar|tenho ate|sobra|vai faltar)\b/.test(q))put('compare',true);
  take('limit',/\b(?:orcamento|limite|teto|posso gastar|tenho ate|tenho disponivel) (?:de |e de |e |ate )?(?:r\$ *)?(\d+(?:[.,]\d+)*)(?: reais)?/g);
  if(kind==='viagem'){
   if(/\b(?:ida e volta|ida mais volta|voltar tambem)\b/.test(q)){
    if(/\b(?:no total|total de|ja inclui|incluindo|somando)\b/.test(q))error='Diga a distância de apenas um trecho e se devo incluir a volta.';
    put('legs',2);
   }else if(/\b(?:so (?:a )?ida|somente ida|sem (?:a )?volta)\b/.test(q))put('legs',1);
   if(/\b(?:dividir|divida|ratear|pessoas?|por pessoa)\b/.test(q))put('divide',true);
   take('parts',/\b(\d+) (?:pessoas?|viajantes?)\b/g);
   take('efficiency',/\b(\d+(?:[.,]\d+)?) *(?:km|quilometros?) *(?:\/|por ) *(?:l|litro)\b/g);
   take('distance',/\b(\d+(?:[.,]\d+)?) *(?:km|quilometros?)\b/g);
   if(/\bpedagios?\b/.test(q))changes.tolls=undefined;
   take('tolls',/\bpedagios? (?:de |no total de |custam? |e )?(?:r\$ *)?(\d+(?:[.,]\d+)*)/g);
   if(/\bsem pedagios?\b/.test(q))changes.tolls=0;
   take('unit',/\b(?:litro|gasolina|combustivel|diesel|etanol) (?:a |custa |custar |sai por |sair por |ta |esta |ta a |esta a |e |de )?(?:r\$ *)?(\d+(?:[.,]\d+)*)/g);
   take('unit',/(?:r\$ *)?(\d+(?:[.,]\d+)*)(?: reais)? *(?:\/|por |o )(?:l|litro)\b/g);
  }else{
   if(/\b(?:parcelas?|parcelar|vezes)\b/.test(q))put('divide',true);
   if(/\bjuros\b/.test(q)&&!/\bsem juros\b/.test(q))error='Só posso dividir sem juros. Informe o total final já cotado ou retire a condição.';
   take('parts',/\b(\d+) (?:parcelas?|vezes)\b/g);
   take('quantity',/\b(?:comprar|quantidade(?: de| e)?) (\d+)\b/g);
   take('quantity',/\b(\d+) (?:unidades?|itens|pecas)\b/g);
   if(/\bfrete\b/.test(q))changes.freight=undefined;
   if(/\bdesconto\b/.test(q))changes.discount=undefined;
   take('freight',/\bfrete (?:de |por |custa |e |e de )?(?:r\$ *)?(\d+(?:[.,]\d+)*)/g);
   take('discount',/\b(\d+(?:[.,]\d+)?) *% (?:de )?desconto\b/g);
   take('discount',/\bdesconto (?:de )?(\d+(?:[.,]\d+)?) *%/g);
   if(/\b(?:sem frete|frete gratis)\b/.test(q))changes.freight=0;
   if(/\bsem desconto\b/.test(q))changes.discount=0;
   take('unit',/(?:r\$ *)?(\d+(?:[.,]\d+)*)(?: reais)? (?:cada|por unidade)\b/g);
   take('unit',/\b(?:preco unitario|cada(?: uma)?(?: custa)?|unidade custa|a) (?:de |e )?(?:r\$ *)?(\d+(?:[.,]\d+)*)/g);
  }
 }
 if(/\b(?:sem frete|frete gratis)\b/.test(q)&&/\bfrete (?:de |por |custa |e )?(?:r\$ *)?\d/.test(q)||
    /\bsem desconto\b/.test(q)&&q.includes('%')||
    /\bsem pedagios?\b/.test(q)&&/\bpedagios? (?:de |por |custa |e )?(?:r\$ *)?\d/.test(q))
  error='Os dados se contradizem. Informe um único valor ou retire esse custo.';
 if(kind==='compra'&&/\b(?:fracionad\w*|juros de|entrada de)\b/.test(q))error='Informe o custo total de uma compra simples e a divisão sem juros.';
 if(error)return {error};
 if(/\d/.test(rest))return {error:invalid};
 if(!Object.keys(changes).length)return null;
 const next={...state,...changes};
 if(next.kind==='estudos'&&next.done>next.amount)return {error:'A quantidade concluída supera a meta. Confira o total e o que já fez.'};
 return {state:next};
}
