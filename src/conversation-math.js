// Only arithmetic tokens enter this parser. Previous values are reconstructed
// from the current conversation, never interpreted from arbitrary answer text.
import {lastMeaningfulTurn} from './social-dialogue.js';
const format=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:10,useGrouping:false});
const number=String.raw`(\d{1,9}(?:[.,]\d{1,6})?)`;
const percent=new RegExp('^'+number+'\\s*%\\s*(?:de|sobre)\\s*'+number+'$');
const change=new RegExp('^'+number+'\\s*(\\+|-)\\s*'+number+'\\s*%$');
const rate=new RegExp('^'+number+' (?:e |representa )?(?:quantos? %|qual percentual) de '+number+'$');
const nextBase=new RegExp('^e (?:de|sobre) '+number+'$');
const nextPercent=new RegExp('^e '+number+'\\s*%$');
const decimal=s=>Number(s.replace(',','.'));
function checked(n){
 if(!Number.isFinite(n)||Math.abs(n)>Number.MAX_SAFE_INTEGER||n!==0&&Math.abs(n)<5e-11)
  throw Error('Esse valor está fora da precisão disponível. Tente outras unidades.');
 return n;
}
function divide(a,b){
 if(b===0)throw Error('Não é possível dividir por zero.');
 return a/b;
}
const fmt=n=>format.format(n||0);
function operation(a,op,b,steps){
 const value=checked(op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:divide(a,b));
 const symbol={'*':'×','/':'÷','+':'+','-':'−'}[op];
 steps.push(fmt(a)+' '+symbol+' '+(b<0?'('+fmt(b)+')':fmt(b))+' = '+fmt(value));
 return value;
}
function adjusted(base,op,pct){
 const amount=checked(base*pct/100);
 const steps=[fmt(pct)+'% de '+fmt(base)+' = '+fmt(amount)];
 return {value:operation(base,op,amount,steps),steps};
}
function expression(s,steps){
 const tokens=s.match(/\d+(?:[.,]\d+)?|[()+*/-]/g);
 if(!tokens||tokens.length>55||tokens.join('')!==s.replaceAll(' ','')||
    !tokens.some(t=>'+-*/'.includes(t)))return null;
 let i=0;
 function atom(){
  let sign=1;
  if(tokens[i]==='-'){sign=-1;i++;}
  if(tokens[i]==='('){
   i++;const value=sum();
   if(tokens[i++]!==')')throw Error('Confira os parênteses da conta.');
   return sign===1?value:operation(0,'-',value,steps);
  }
  if(!/^\d{1,12}(?:[.,]\d{1,10})?$/.test(tokens[i]))throw Error('Confira os números e os operadores da conta.');
  return sign*decimal(tokens[i++]);
 }
 function product(){
  let a=atom();
  while(tokens[i]==='*'||tokens[i]==='/'){
   const op=tokens[i++],b=atom();
   a=operation(a,op,b,steps);
  }
  return a;
 }
 function sum(){
  let a=product();
  while(tokens[i]==='+'||tokens[i]==='-'){
   const op=tokens[i++],b=product();
   a=operation(a,op,b,steps);
  }
  return a;
 }
 const value=sum();
 return i===tokens.length?value:null;
}
function parse(input,prior){
 if(typeof input!=='string'||input.length>180||/[\r\n;:]/.test(input))return null;
 let q=input.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/\s+/g,' ')
  .replace(/^(?:(?:oi|ola|jarvis|jarves|por favor|pfv)[, ]+){1,3}/,'')
  .replace(/[?!=.]+$/,'').trim()
  .replace(/^(?:(?:vc|voce) sabe )?(?:(?:quanto|qnt|qto) (?:e|da|fica|sao)|calcule|calcula|calcular|qual (?:e )?o resultado de) /,'')
  .replace(/\bpor cento\b/g,'%').replace(/\bmais\b/g,'+').replace(/\bmenos\b/g,'-')
  .replace(/vezes|multiplicado por|[×x]/g,'*').replace(/dividido por|÷/g,'/').trim();
 if(!/\d/.test(q)||/\d\s+\d/.test(q))return null;
 q=q.replace(/^(?:e )?se eu (?:tirar|descontar|diminuir) /,'-').replace(/^(?:e )?se eu (?:somar|acrescentar|adicionar) /,'+');
 const replaceBase=nextBase.exec(q),replacePercent=nextPercent.exec(q);
 if(prior?.pct!=null&&replaceBase)q=prior.pct+'% de '+replaceBase[1];
 if(prior?.pct!=null&&replacePercent)q=replacePercent[1]+'% de '+prior.base;
 const m=percent.exec(q),r=rate.exec(q),c=change.exec(q);
 if(m){
  const pct=decimal(m[1]),base=decimal(m[2]);
  const value=checked(pct*base/100);
  return {pct,base,value,label:fmt(pct)+'% de '+fmt(base),steps:[fmt(base)+' × '+fmt(pct)+' ÷ 100 = '+fmt(value)]};
 }
 if(r){
  const value=checked(100*divide(decimal(r[1]),decimal(r[2])));
  return {value,unit:'%',steps:[r[1]+' ÷ '+r[2]+' × 100 = '+fmt(value)+'%']};
 }
 if(c)return adjusted(decimal(c[1]),c[2],decimal(c[3]));
 if(/^(?:e )?[+*/-]\s*\d+(?:[.,]\d+)?\s*%?$/.test(q)){
  if(!prior||prior.unit)return null;
  const op=q.replace(/^e /,'').replaceAll(' ','');
  const n=checked(decimal(op.slice(1).replace('%','')));
  if(op.endsWith('%')){
   if(!'+-'.includes(op[0]))return null;
   return adjusted(prior.value,op[0],n);
  }
  const steps=[];
  return {value:operation(prior.value,op[0],n,steps),steps};
 }
 if(!/^[\d.,()+*/ -]+$/.test(q)||/^\d{4}-\d{2}-\d{2}$/.test(q)||/^\d{1,4}\/\d{1,2}\/\d{2,4}$/.test(q))return null;
 const steps=[],value=expression(q,steps);
 return value==null||!steps.length?null:{value,steps};
}
function result(n){
 return (n.label?n.label+' = ':'O resultado é ')+format.format(n.value||0)+(n.unit||'')+'.';
}
const explain=s=>/^(?:(?:me )?(?:mostra|mostre|explica|explique) (?:a |o |essa |esse )?(?:conta|c[aá]lculo|passo a passo)|como (?:eu )?fa[cç]o essa conta|como (?:voc[eê] |vc )?(?:calculou|chegou (?:a|nesse|neste) (?:esse )?resultado)|passo a passo)[?!.]*$/i.test(s.trim());
const review=s=>/^(?:confira|confere|verifique|verifica|revise|recalcule)(?: (?:sua resposta|a resposta|o resultado|a conta|essa conta|esse calculo|o calculo))?$/.test(s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim().replace(/[.!?]+$/,''));
const explanation=n=>'Para chegar ao resultado, segui esta ordem\n'+n.steps.map((s,i)=>(i+1)+'. '+s).join('\n');
const reviewed=n=>'Recalculei a expressão a partir das mensagens da conversa.\n'+explanation(n)+'\n'+result(n);
export function conversationMath(input,turns=[]){
 if(typeof input!=='string'||input.length>180||(!/\d/.test(input)&&!explain(input)&&!review(input)))return null;
 const chain=[];
 let rows=turns.slice(-30);
 while(rows.length){
  const last=lastMeaningfulTurn(rows);
  if(last?.topic!=='Cálculo')break;
  chain.unshift(last);
  rows=rows.slice(0,rows.lastIndexOf(last));
 }
 let prior=null;
 for(const t of chain){
  if(prior&&review(t.input)&&reviewed(prior)===t.answer)continue;
  if(prior&&explain(t.input)&&explanation(prior)===t.answer)continue;
  try{const parsed=parse(t.input,prior);if(review(input)&&t===chain.at(-1)&&parsed&&result(parsed)!==t.answer)
    return {topic:'Cálculo',text:'A resposta anterior diverge da conta. '+reviewed(parsed)};
   prior=parsed&&result(parsed)===t.answer?parsed:null;}
  catch{prior=null;}
 }
 try{
  if(review(input))return prior?{topic:'Cálculo',text:reviewed(prior)}:null;
  if(explain(input))return prior?{topic:'Cálculo',text:explanation(prior)}:null;
  const n=parse(input,prior);
  return n?{topic:'Cálculo',text:result(n)}:null;
 }catch(error){return {text:error.message};}
}
