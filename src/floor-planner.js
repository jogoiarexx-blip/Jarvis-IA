import {brl,cents,costs,totals} from './local-budget.js';

const topic='Calcular piso';
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:4,useGrouping:false});
const value=s=>Number(s.replace(',','.'));
const dimensions=/\b(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:(?:m(?:etros?)?\s*)?(?:x|×|por)\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:metros?|m\b)?|(?:m2\b|m²|metros? quadrados?))/gu;
const rooms=/\b(?:(\d+) )?(sala|quarto|cozinha|corredor|varanda|banheiro|garagem|lavanderia|escritorio|suite|lavabo|quintal|area de servico)(s)?(?: de| tem| mede| com| para| e de)? *$/;
const extra=/^(?:e )?(?:adicione|acrescente|adicionar|inclua|some|mais|tambem|inclui|somar)\b/;
const change=/^(?:e )?(?:mude|corrija|alterar|altere|troque|na verdade)\b/;
const erase=/^(?:remova|retire|exclua|tirar) (?:o |a )?(?:ambiente |comodo |area )?([a-z ]+|\d{1,2})$/;
const report=/^(?:baixar|exportar|gerar|ver|mostrar) (?:a |o )?(?:planilha|resumo|orcamento|csv)(?: d[oe] piso)?(?: em csv)?$/;
const labor=q=>/\b(?:mao de obra|pedreiro)\b/.test(q)||/\b(?:instalacao|assentamento)\b.*(?:por |\/)m/.test(q);
const names={suite:'Suíte',escritorio:'Escritório', 'area de servico':'Área de serviço'};
const label=s=>names[s]||s[0].toUpperCase()+s.slice(1);
const instructions='Informe a medida em metros de cada superfície, como “sala de 4x5 e quarto de 3x4”, ou a área em m².';
const answer=text=>({topic,text});
export function floorFollow(q){
 return report.test(q)||labor(q)||erase.test(q)||/^(?:sem sobra|(?:com )?\d+(?:[.,]\d+)?% de sobra|quanto (?:fica|deu) (?:ao todo|no total)|total)$/.test(q)||
  (change.test(q)||extra.test(q)||/^(?:e )?(?:o |a )?(?:sala|quarto|banheiro|cozinha|garagem|varanda)\b/.test(q))&&/\d/.test(q);
}
function areaChange(state,q){
 // Stop before any box yield or price. Neither is a room dimension.
 const prefix=q.split(/\b(?:caixas?|rendimento|cobre|rende|cada lata|preco|mao de obra|assentamento|instalacao|frete|desconto)\b|r\$/)[0];
 const remove=q.match(erase);
 const updates=[...prefix.matchAll(dimensions)];
 if(/(?:^|[0-9 ])(?:cm|mm|km)\b/.test(prefix))return instructions;
 if(!updates.length&&!remove)return;
 if(/-\s*\d/.test(prefix)||updates.some(m=>!value(m[1])||m[2]&&!value(m[2])))return instructions;
 const list=[];
 for(const m of updates){
  const match=prefix.slice(0,m.index).match(rooms);
  const count=match?.[3]&&match[1]?Number(match[1]):1;
  if(count<1||count+list.length>12)return 'Use de 1 a 12 ambientes por cálculo.';
  for(let n=0;n<count;n++)list.push({name:match?.[2]||'ambiente',area:value(m[1])*(m[2]?value(m[2]):1)});
 }
 if(remove||change.test(q)){
  const ref=remove?.[1]||q.match(/(?:ambiente|comodo|area) (\d{1,2}) (?:para|pra|de)/)?.[1]||list[0]?.name;
  const matches=state.rooms.map((x,i)=>x.name===ref?i:-1).filter(i=>i>=0);
  const i=/^\d+$/.test(ref)?Number(ref)-1:matches.length===1?matches[0]:state.rooms.length===1&&ref==='ambiente'?0:-1;
  if(!state.rooms[i]||list.length>1)return 'Indique um único ambiente pelo número, como “corrija ambiente 1 para 3x4” ou “remova ambiente 2”.';
  if(remove)state.rooms.splice(i,1);
  else state.rooms[i]={...state.rooms[i],area:list[0].area};
 }else if(extra.test(q))state.rooms.push(...list);
 else state.rooms=list;
 if(state.rooms.length>12)return 'Use até 12 ambientes por cálculo.';
 if(state.rooms.reduce((sum,x)=>sum+x.area,0)>100000)return instructions;
}
function update(state,q){
 const error=areaChange(state,q);
 if(error)return error;
 const diff=costs(q);
 if(/(?:custa|custar|preco da caixa) (?:r\$ *)?-/.test(q))return 'Confira o preço positivo da caixa.';
 const quote=q.replace(/(caixa .*?) (?:e |, )?custa (?=(?:r\$ *)?\d)/,'$1 caixa custa ').match(/(?:caixa (?:custa|custar|sai (?:a|por)|vale|por)|(?:preco|valor) (?:da|por) caixa(?: e| de)?|^(?:e )?se (?:custar|sair por|for(?! [\d.,]+ *(?:m|%|x|por )))|^custa) (?:r\$ *)?(\d+(?:[.,]\d+)*)|(?:r\$ *)?(\d+(?:[.,]\d+)*) (?:reais )?(?:a|por) caixa\b/);
 const price=quote&&cents(quote[1]||quote[2]);
 if(!diff||quote&&!price)return 'Confira o preço positivo, o frete e o desconto de 0 a 100%.';
 if(price){state.old=state.price;state.price=price;}
 Object.assign(state,diff);
 const waste=q.replace(/(?:desconto (?:de )?\d+(?:[,.]\d+)?\s*%|\d+(?:[,.]\d+)?\s*% (?:de )?desconto)/g,'').match(/(-?\d+(?:[.,]\d+)?)\s*%/);
 const coverage=q.match(/(?:cobre|rende|rendimento|caixa)(?: de| cobre| com| tem| rende| e de)?\s*(-?\d+(?:[.,]\d+)?)/);
 if(waste)state.waste=value(waste[1]);
 if(/sem sobra/.test(q))state.waste=0;
 if(coverage)state.cover=value(coverage[1]);
 if(state.waste<0||state.waste>100||coverage&&(state.cover<.001||state.cover>100000))return 'Confira a sobra de 0 a 100% e a cobertura positiva em m² por caixa.';
 if(labor(q)){
  const rate=q.match(/(?:mao de obra|assentamento|instalacao|pedreiro)[a-z ]{0,26}(?:r\$ *)?(\d+(?:[.,]\d+)*) *(?:reais *)?(?:por|\/|o) *(?:m²|m2|metro quadrado)/);
  if(/sem (?:mao de obra|instalacao|assentamento)/.test(q))state.rate=0;
  else if(rate&&cents(rate[1]))state.rate=cents(rate[1]);
  else return 'Qual o valor da mão de obra por m²? Diga “mão de obra a 25 por m²”.';
 }
}
export function estimateFloor(lines){
 let state={rooms:[],waste:10,freight:0,discount:0,limit:0,rate:0},error;
 for(const line of lines){
  const next={...state,rooms:state.rooms.slice()};
  error=update(next,line);
  if(!error)state=next;
 }
 if(error)return answer(error+(state.rooms.length?' Mantive as medidas e os valores anteriores.':''));
 const {rooms,cover,waste,price,old,rate,freight,limit}=state;
 const area=rooms.reduce((sum,x)=>sum+x.area,0);
 if(!area)return answer(instructions);
 const buy=area*(100+waste)/100;
 const boxes=cover?Math.ceil(buy/cover-1e-10):0;
 const rows=rooms.map(({name,area},i)=>[i+1+'. '+label(name),fmt(area),'','']);
 const body=['Área de piso de '+fmt(area)+' m². Com '+fmt(waste)+'% de sobra para recortes, a estimativa é '+fmt(buy)+' m².'];
 if(rooms.length>1)body.push(rows.map(([name,size])=>name+' — '+size+' m²').join('\n'));
 if(!boxes)body.push('Quanto rende cada caixa? Diga “a caixa cobre 2 m²”.');
 else body.push('Cada caixa cobre '+fmt(cover)+' m². Compre '+boxes+' caixas inteiras.'+(!price?' Quanto custa a caixa?':''));
 rows.push(['Área líquida',fmt(area),'',''],['Com sobra',fmt(buy),'','']);
 const work=Math.round(rate*area);
 if(rate)body.push('Mão de obra — '+fmt(area)+' m² × '+brl(rate)+' = '+brl(work)+'. Usei a área sem sobra.');
 let amount;
 if(boxes&&price){
  const subtotal=boxes*price;
  if(!Number.isSafeInteger(subtotal)||subtotal>9e11)return answer('Confira as dimensões, o rendimento e o preço. O total ultrapassa o limite da estimativa.');
  const result=totals(subtotal,{...state,limit:0});
  body.push('Só o piso, sem frete ou instalação, fica em '+brl(subtotal)+' ('+boxes+' × '+brl(price)+').');
  const total=result.total+work;
  amount=total;
  if(state.discount)body.push('Desconto de '+fmt(state.discount)+'% sobre os produtos — '+brl(result.cut));
  if(freight)body.push('Frete — '+brl(freight));
  body.push('Total — '+brl(total));
  if(limit)body.push('Limite de '+brl(limit)+(limit>=total?' · Sobra de ':' · Excede em ')+brl(Math.abs(limit-total)));
  if(old&&old!==price){
   const saving=totals(boxes*old,state).total-result.total;
   body.push('Com os mesmos critérios, a troca de '+brl(old)+' para '+brl(price)+' por caixa '+(saving>0?'economiza ':'aumenta o gasto em ')+brl(Math.abs(saving))+'.');
  }
  const cash=n=>(n/100).toFixed(2).replace('.',',');
  rows.push(['Caixas',boxes,cash(price),cash(subtotal)],['Desconto','','',cash(-result.cut)],['Frete','','',cash(freight)],['Mão de obra',fmt(area),cash(rate),cash(work)],['Total','','',cash(total)]);
  if(limit)rows.push(['Limite','','',cash(limit)],['Saldo','','',cash(limit-total)]);
 }else if(boxes)rows.push(['Caixas',boxes,'','']);
 body.push('A sobra é ajustável. Confira a paginação com quem vai assentar o piso.');
 const file={name:'piso.csv',type:'text/csv',content:'\uFEFFDescrição;Quantidade ou m²;Unitário (R$);Valor (R$)\r\n'+rows.map(r=>r.join(';')).join('\r\n')+'\r\n'};
 return {...answer(body.join('\n')),file,calculation:{...state,area,buy,boxes,amount}};
}
