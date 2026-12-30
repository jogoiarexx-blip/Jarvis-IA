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
const start=/^(?:(?:quero |vamos )?(?:criar|montar|monte|iniciar|faz|fazer|faca|crie) (?:um |o )?|novo )?orcamento de compras(?: (?:com |de |ate |para )?(?:r\$ *)?([\d.,]+)(?: reais)?)?$/;
const add=/^(?:(?:adicione|adicionar|inclua|incluir|coloque|mais|somar|item) )?(\d{1,4}) (?:x |unidades? de )?([a-z][a-z0-9 -]{0,54}?) (?:por|a|de|custando|x) (?:r\$ *)?([\d.,]+)(?: reais)?(?: cada| por unidade| a unidade)?$/;
const remove=/^(?:remova|remover|retire|tirar|excluir) (?:o )?item (\d{1,2})$/;
const change=/^(?:altere|alterar|corrija|troque|mude) (?:o )?item (\d{1,2}) (?:para|pra) (.+)$/;
const exportFile=/^(?:baixar|exportar|gerar|baixe|exporte|gere)(?: o| a)? (?:orcamento |lista |planilha )?(?:em |para )?(?:csv|planilha)$/;
const instructions='Diga “2 sacos de cimento a 35 cada”, “frete de 20”, “desconto de 5%” ou “limite de 500”.';
const modify=/^(?:mude|alterar|altere|corrija|atualize|troque|ajuste) (?:o |a )?(preco|valor|quantidade) (?:d[ao] |de )?(?:item )?(\d{1,2}|[a-z][a-z0-9 -]{0,54}?) (?:para|pra|por) (?:r\$ *)?([\d.,]+)(?: reais| unidades?)?$/;
const namedRemove=/^(?:remova|remover|retire|tirar|excluir) (?:o |a |os |as )?([a-z][a-z0-9 -]{0,54})$/;
function itemIndex(items,ref){
 if(/^\d+$/.test(ref))return +ref-1;
 const matches=[];
 const terms=ref.split(' ');
 for(const [i,item] of items.entries()){
  if(terms.every(word=>item.name.split(' ').includes(word)))matches.push(i);
 }
 return matches.length===1?matches[0]:matches.length?-2:-1;
}
function edit(state,q){
 q=q.replace(/^(?:(?:na verdade|na real|corrigindo),? )?(?:o )?item (\d{1,2}) (?:custa|sai por|vale) ((?:r\$ *)?[\d.,]+(?: reais)?)$/,'mude o preco do item $1 para $2');
 const patch=q.match(modify);
 const drop=!remove.test(q)&&q.match(namedRemove);
 if(patch||drop){
  const ref=patch?patch[2]:drop[1];
  const index=itemIndex(state.items,ref);
  if(index===-2)return 'Encontrei mais de um item com esse nome. Diga o número do item.';
  if(index<0||!state.items[index])return 'Não identifiquei esse item na lista. Confira o nome ou o número.';
  if(drop)state.items.splice(index,1);
  else{
   const qty=patch[1]==='quantidade';
   const value=qty?(/^\d{1,4}$/.test(patch[3])?Number(patch[3]):0):cents(patch[3]);
   if(!value)return 'Informe preço positivo em reais ou quantidade inteira de 1 a 9999.';
   state.items[index]={...state.items[index],[qty?'qty':'price']:value};
  }
  return '';
 }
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
 }else if(!exportFile.test(q)&&!/^(?:(?:qual (?:e )?o |me diga o )?total|quanto ficou(?: no total)?|quanto deu|ver orcamento|resumo|quanto falta|mostrar lista|retomar compras)$/.test(q)){
  return /^(?:adicionar|adicione|remova|corrija|altere|item|\d+ )/.test(q)?instructions:null;
 }
 return '';
}
// Keep immutable snapshots of successful changes only. Replaying the user's inputs
// also restores the undo and redo stacks after a local history import.
function perform(model,q){
 if(/^(?:n|nn|nao|naum|nunca) (?:remov\w*|retir\w*|apag\w*|exclu\w*|alter\w*|mud\w*) (?:o |a )?(?:(?:preco|valor|quantidade) do )?item\b/.test(q))return 'Mantive a lista sem alterações.';
 const {past,future}=model;
 if(/^(?:desfazer|desfaca|voltar atras|refazer|refaca)(?: a ultima (?:alteracao|mudanca))?$/.test(q)){
  const undo=!/^ref/.test(q),from=undo?past:future,to=undo?future:past;
  if(!from.length)return 'Não há mais alterações para '+(undo?'desfazer.':'refazer.');
  to.push(model.current);
  model.current=from.pop();
  return undo?'Alteração desfeita.':'Alteração refeita.';
 }
 const split=q.match(/^(?:divida|dividir|parcele|parcelar|quanto (?:fica|da)|e se (?:dividir|parcelar))(?: o total)? (?:em|por|entre) (\d{1,3})(?: vezes|x| pessoas| parcelas)?$/);
 if(split){
  const n=Number(split[1]),s=model.current;
  if(n<2||n>120)return 'Escolha de 2 a 120 partes.';
  const {total}=totals(s.items.reduce((v,x)=>v+x.qty*x.price,0),s);
  const portion=Math.floor(total/n),extra=total%n;
  return 'Divisão sem juros — '+(n-extra)+' × '+brl(portion)+(extra?' e '+extra+' × '+brl(portion+1):'')+'.';
 }
 const next={...model.current,items:model.current.items.slice()};
 const parts=q.split(/(?:, | e )(?=\d+ [a-z])/);
 if(parts.length>1&&parts.some(piece=>add.test(piece))&&!parts.every(piece=>add.test(piece)))return 'Confira cada item e o preço unitário. Não alterei a lista.';
 const batch=parts.length>1&&parts.every(piece=>add.test(piece));
 for(const piece of batch?parts:[q]){
  const error=edit(next,piece);
  if(error!=='')return error;
 }
 if(next.limit!==model.current.limit||next.discount!==model.current.discount||next.freight!==model.current.freight||
    next.items.length!==model.current.items.length||next.items.some((x,i)=>x!==model.current.items[i])){
  past.push(model.current);
  future.length=0;
  model.current=next;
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
 return {topic:budgetTopic,calculation:{...state,subtotal,total,cut},text:[notice,budgetTopic,...lines,'Subtotal — '+brl(subtotal),text,'',instructions,
  items.length?'Diga “mude o preço do item 1 para 30”, “remova item 1”, “desfazer” ou “dividir em 3”.':''].filter(Boolean).join('\n'),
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
   if(start.test(prev)){commands.push(prev);break;}
   commands.push(prev);
  }
  commands.reverse();
  if(!start.test(commands[0]))return {text:'O início da lista saiu do histórico recente. Abra “novo orçamento de compras” para evitar um total parcial.'};
  state.limit=cents(commands.shift().match(start)[1])||0;
  const model={current:state,past:[],future:[]};
  for(const cmd of commands)perform(model,cmd);
  const result=perform(model,q);
  if(result===null)return null;
  return show(model.current,result);
 }
 state.limit=cents(create[1])||0;
 return show(state,create[1]&&!state.limit?'Confira o limite em reais.':'');
}
