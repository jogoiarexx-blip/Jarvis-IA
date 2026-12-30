// Only these local operations can run. Each checks a separate invariant before
// its result can feed the next step. Currency is always in integer cents.
import {brl} from './local-budget.js';

const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4});
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const close=(a,b)=>Math.abs(a-b)<=1e-10*Math.max(1,Math.abs(a),Math.abs(b));
const step=(key,needs,compute,check,describe)=>({key,needs,compute,check,describe});
const balance=step('balance',['total','limit'],s=>s.limit-s.total,
 (s,n)=>Number.isSafeInteger(n)&&s.total+n===s.limit,
 (s,n)=>'Limite de '+brl(s.limit)+(n<0?' · faltam ':' · sobram ')+brl(Math.abs(n)));
const split=step('shares',['total','parts'],s=>({base:Math.floor(s.total/s.parts),extra:s.total%s.parts}),
 (s,n)=>integer(n.base)&&integer(n.extra)&&n.extra<s.parts&&n.base*s.parts+n.extra===s.total,
 (s,n)=>(s.kind==='viagem'?'Divisão entre '+s.parts+' pessoas':'Em '+s.parts+' parcelas sem juros')+' — '+
  (n.extra?n.extra+' × '+brl(n.base+1)+' e ':'')+(s.parts-n.extra)+' × '+brl(n.base));
const routes={
 viagem:[
  step('km',['distance','legs'],s=>s.distance*s.legs,
   (s,n)=>close(n/s.legs,s.distance),
   (s,n)=>'Trajeto — '+fmt(s.distance)+' km × '+s.legs+' = '+fmt(n)+' km'),
  step('litres',['km','efficiency'],s=>s.km/s.efficiency,
   (s,n)=>n>0&&close(n*s.efficiency,s.km),
   (s,n)=>'Combustível — '+fmt(s.km)+' km ÷ '+fmt(s.efficiency)+' km/L ≈ '+fmt(n)+' L'),
  step('fuel',['litres','unit'],s=>Math.round(s.litres*s.unit),
   (s,n)=>integer(n)&&Math.abs(n*s.efficiency-s.km*s.unit)<=.500001*s.efficiency,
   (s,n)=>'Abastecimento a '+brl(s.unit)+'/L ≈ '+brl(n)),
  step('total',['fuel','tolls'],s=>s.fuel+s.tolls,(s,n)=>integer(n)&&n-s.tolls===s.fuel,
   (s,n)=>'Total estimado — '+brl(n)+(s.tolls?' com '+brl(s.tolls)+' de pedágios':' sem pedágios'))
 ],
 compra:[
  step('gross',['quantity','unit'],s=>s.quantity*s.unit,
   (s,n)=>integer(n)&&n/s.quantity===s.unit,
   (s,n)=>'Produtos — '+s.quantity+' × '+brl(s.unit)+' = '+brl(n)),
  step('cut',['gross','discount'],s=>Math.round(s.gross*Math.round(s.discount*100)/10000),
   (s,n)=>integer(n)&&n<=s.gross&&Math.abs((s.gross-n)-s.gross*(100-s.discount)/100)<=.50001,
   (s,n)=>'Desconto de '+fmt(s.discount)+'% nos produtos — '+brl(n)),
  step('total',['gross','cut','freight'],s=>s.gross-s.cut+s.freight,
   (s,n)=>integer(n)&&n+s.cut-s.freight===s.gross,
   (s,n)=>'Total com frete de '+brl(s.freight)+' — '+brl(n))
 ],
 estudos:[
  step('remaining',['amount','done'],s=>s.amount-s.done,
   (s,n)=>integer(n)&&n+s.done===s.amount,
   (s,n)=>'Restam '+n+' '+s.subject+' ('+s.amount+' no total, '+s.done+' concluídas).'),
  step('schedule',['remaining','days'],s=>({base:Math.floor(s.remaining/s.days),extra:s.remaining%s.days}),
   (s,n)=>integer(n.base)&&integer(n.extra)&&n.extra<s.days&&n.base*s.days+n.extra+s.done===s.amount,
   (s,n)=>{
    if(!s.remaining)return 'A meta informada já foi atingida.';
    const range=(a,b)=>a===b?'Dia '+a:'Dias '+a+' a '+b;
    const run=(a,b,k)=>range(a,b)+' — '+(k?k+' '+s.subject+' por dia':'livres para revisão');
    return (n.extra?run(1,n.extra,n.base+1)+'\n':'')+run(n.extra+1,s.days,n.base);
   })
 ]
};
const questions={
 distance:'Quantos quilômetros tem o percurso informado?',efficiency:'Quantos km por litro o veículo faz?',
 quantity:'Quantas unidades você quer comprar?',limit:'Qual é o limite do orçamento em reais?',
 amount:'Qual é a meta total, em páginas, questões ou aulas?',days:'Quantos dias de estudo estão disponíveis?',
 freight:'Quanto custa o frete no total?',discount:'Qual o percentual de desconto nos produtos?',
 tolls:'Qual o valor total dos pedágios para o trajeto inteiro?'
};
export function stepsFor(s){
 const steps=[...routes[s.kind]];
 if(s.compare)steps.push(balance);
 if(s.divide)steps.push(split);
 return steps;
}
export function solvePlan(state){
 const data={...state},steps=[],missing=new Set();
 const route=stepsFor(state),results=new Set(route.map(x=>x.key));
 // Derived values are never inputs, even on a retry.
 for(const name of results)delete data[name];
 for(const node of route){
  const pending=node.needs.filter(k=>data[k]==null);
  if(pending.length){
   for(const key of pending)if(!results.has(key))missing.add(key);
   continue;
  }
  const value=node.compute(data);
  if(!node.check(data,value))return {ok:false,failed:node.key};
  steps.push(node.describe(data,value));
  data[node.key]=value;
 }
 return {ok:true,steps,missing:[...missing],data};
}
export function questionFor(kind,key){
 if(key==='unit')return kind==='viagem'?'Qual é o preço do litro em reais?':'Quanto custa cada unidade em reais?';
 if(key==='parts')return kind==='viagem'?'Quantas pessoas vão dividir o custo?':'Quantas parcelas sem juros?';
 return questions[key];
}
const checks={
 viagem:'Conferi a distância pelo consumo e o valor pelo preço do litro. A estimativa usa o consumo informado, sem consultar preços externos.',
 compra:'Conferi o total somando de volta o desconto e retirando o frete. Considerei apenas os valores informados.',
 estudos:'Conferi a soma dos dias do plano com o que você já concluiu.'
};
const labels={viagem:'Custo da viagem',compra:'Custo da compra',estudos:'Plano de estudos'};
export function presentPlan(state){
 const result=solvePlan(state);
 if(!result.ok)return 'A conferência encontrou uma inconsistência. Revise os valores e as unidades antes de usar o resultado.';
 const {steps,missing,data}=result;
 const lines=[labels[state.kind],...steps.map((s,i)=>(i+1)+'. '+s)];
 if(missing.length){
  lines.push((missing.length===1?'Falta um dado.':'Faltam '+missing.length+' dados.')+' '+questionFor(state.kind,missing[0]));
 }else{
  lines.push(checks[state.kind]+(data.shares?' A soma das partes fecha em '+brl(data.total)+'.':''));
 }
 return lines.join('\n\n');
}
