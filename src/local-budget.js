// Monetary arithmetic in integer cents. Discounts apply once to products, before freight.
export const brl=cents=>(cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
export function cents(s){
 if(!s||!/^(?:\d{1,8}|\d{1,3}(?:\.\d{3}){1,2})(?:,\d{1,2})?$|^\d{1,8}\.\d{1,2}$/.test(s))return null;
 const value=Number(s.replace(/\.(?=\d{3}(?:\.|,|$))/g,'').replace(',','.'));
 return value<=99999999?Math.round(value*100):null;
}
export function costs(q){
 const d=q.match(/(-?\d+(?:[.,]\d+)?)\s*% (?:de )?desconto|desconto (?:de )?(-?\d+(?:[.,]\d+)?)\s*%/);
 const f=q.match(/\bfrete (?:de |por |custa |e |e de )?(?:r\$ *)?(-?[\d.,]+)/);
 const b=q.match(/\b(?:orcamento|limite|teto|posso gastar|tenho ate|tenho disponivel) (?:de |e de |e |maximo de |ate )?(?:r\$ *)?(-?[\d.,]+)/);
 const changes={};
 if(d)changes.discount=Number((d[1]||d[2]).replace(',','.'));
 if(f)changes.freight=cents(f[1]);
 if(b)changes.limit=cents(b[1]);
 if(/sem desconto/.test(q))changes.discount=0;
 if(/sem frete|frete gratis/.test(q))changes.freight=0;
 if(/sem limite/.test(q))changes.limit=0;
 if(changes.discount>100||changes.discount<0||changes.freight===null||changes.limit===null)return null;
 return changes;
}
export function totals(subtotal,{discount=0,freight=0,limit=0}){
 const cut=Math.round(subtotal*Math.round(discount*100)/10000);
 const total=subtotal-cut+freight;
 const lines=[];
 if(discount)lines.push('Desconto de '+discount.toLocaleString('pt-BR')+'% sobre os produtos — '+brl(cut));
 if(freight)lines.push('Frete — '+brl(freight));
 lines.push('Total — '+brl(total));
 if(limit)lines.push('Limite de '+brl(limit)+(limit>=total?' · Sobra de ':' · Excede em ')+brl(Math.abs(limit-total)));
 return {text:lines.join('\n'),cut,total};
}
export const budgetTopic='Orçamento de compras';
const start=/^(?:(?:quero |vamos )?(?:criar|montar|monte|iniciar|fazer|faca|crie) (?:um |o )?|novo )?orcamento de compras(?: (?:com |de |ate |para )?(?:r\$ *)?([\d.,]+)(?: reais)?)?$/;
const add=/^(?:(?:adicione|adicionar|inclua|incluir|coloque|mais|somar|item) )?(\d{1,4}) (?:x |unidades? de )?([a-z][a-z0-9 -]{0,54}?) (?:por|a|de|custando|x) (?:r\$ *)?([\d.,]+)(?: reais)?(?: cada| por unidade| a unidade)?$/;
const remove=/^(?:remova|remover|retire|tirar|excluir) (?:o )?item (\d{1,2})$/;
const change=/^(?:altere|alterar|corrija|troque|mude) (?:o )?item (\d{1,2}) (?:para|pra) (.+)$/;
const exportFile=/^(?:baixar|exportar|gerar|baixe|exporte|gere)(?: o| a)? (?:orcamento |lista |planilha )?(?:em |para )?(?:csv|planilha)$/;
const instructions='Diga “2 sacos de cimento a 35 cada”, “frete de 20”, “desconto de 5%” ou “limite de 500”.';
function edit(state,q){
 const update=q.match(change),item=(update?update[2]:q).match(add);
 const row=q.match(remove);
 if(item){
  const price=cents(item[3]),qty=Number(item[1]),index=update?Number(update[1])-1:state.items.length;
  if(!price||!qty||index<0||index>=20||update&&!state.items[index])return 'Confira o item, a quantidade e o preço. O limite é de 20 itens.';
  state.items[index]={name:item[2],qty,price};
 }else if(row){
  if(!state.items[row[1]-1])return 'Esse item não está na lista.';
  state.items.splice(row[1]-1,1);
 }else if(/^(?:frete|sem (?:desconto|frete|limite)|desconto|limite|orcamento|teto|\d+(?:[,.]\d+)?\s*%|com desconto)\b/.test(q)||/^\d+% de desconto$/.test(q)){
  const diff=costs(q);
  if(!diff||!Object.keys(diff).length)return 'Confira os valores. Informe desconto entre 0 e 100% e frete e limite em reais.';
  Object.assign(state,diff);
 }else if(!exportFile.test(q)&&!/^(?:total|quanto ficou|quanto deu|ver orcamento|resumo|quanto falta|mostrar lista|retomar compras)$/.test(q)){
  return /^(?:adicionar|adicione|remova|corrija|altere|item|\d+ )/.test(q)?instructions:null;
 }
 return '';
}
const decimal=c=>(c/100).toFixed(2).replace('.',',');
function show(state,notice=''){
 const {items,freight,limit}=state;
 const value=i=>i.qty*i.price;
 const subtotal=items.reduce((sum,item)=>sum+value(item),0);
 const {cut,total,text}=totals(subtotal,state);
 const lines=items.map((i,k)=>(k+1)+'. '+i.name+' · '+i.qty+' × '+brl(i.price)+' = '+brl(value(i)));
 // Names start with letters and exclude quotes, formula prefixes, separators and control bytes.
 const csv=['Produto;Quantidade;Unitário (R$);Valor (R$)',...items.map(i=>[i.name,i.qty,decimal(i.price),decimal(value(i))].join(';')),
  'Subtotal;;;'+decimal(subtotal),'Desconto;;;'+decimal(-cut),'Frete;;;'+decimal(freight),'Total;;;'+decimal(total)];
 if(limit)csv.push('Limite;;;'+decimal(limit),'Saldo;;;'+decimal(limit-total));
 return {topic:budgetTopic,text:[notice,budgetTopic,...lines,'Subtotal — '+brl(subtotal),text,'',instructions,
  items.length?'Para editar, diga “corrija item 1 para 3 sacos a 30” ou “remova item 1”. Baixe a planilha em CSV.':''].filter(Boolean).join('\n'),
  csv:items.length?'\uFEFF'+csv.join('\r\n')+'\r\n':null};
}
export function budgetChat(q,history){
 const create=q.match(start);
 if(!create&&history.at(-1)?.topic!==budgetTopic)return null;
 if(!create&&/^(?:encerrar|fechar|sair do) orcamento$/.test(q))return {text:'Orçamento encerrado. Para reabrir, diga “retomar compras”.'};
 const state={items:[],limit:0,discount:0,freight:0};
 if(!create){
  const commands=[];
  for(let i=history.length-1;i>=0&&history[i].topic===budgetTopic;i--){
   const prev=history[i].q;
   if(start.test(prev)){commands.unshift(prev);break;}
   commands.unshift(prev);
  }
  if(!start.test(commands[0]))return {text:'O início da lista saiu do histórico recente. Abra “novo orçamento de compras” para evitar um total parcial.'};
  state.limit=cents(commands.shift().match(start)[1])||0;
  for(const cmd of commands)edit(state,cmd);
  const result=edit(state,q);
  if(result===null)return null;
  return show(state,result);
 }
 state.limit=cents(create[1])||0;
 return show(state,create[1]&&!state.limit?'Confira o limite em reais.':'');
}
