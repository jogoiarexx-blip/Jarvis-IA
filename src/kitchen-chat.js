// Quantities are per batch. Scale ingredients, never oven temperatures or times.
const recipes=[
 ['Pão caseiro',8,[[500,'g de farinha de trigo'],[310,'mL de água morna'],[7,'g de fermento biológico seco'],[10,'g de sal'],[15,'mL de óleo']],'Misture a farinha e o fermento. Adicione água, óleo e sal. Sove por 10 minutos, cubra e espere dobrar de volume. Modele um pão médio para cada 8 porções. Deixe crescer novamente e asse em forno preaquecido a 200 °C por cerca de 35 a 40 minutos, até dourar e assar o centro. Espere esfriar para cortar.'],
 ['Bolo de fubá',8,[[160,'g de fubá'],[120,'g de farinha de trigo'],[180,'g de açúcar'],[240,'mL de leite'],[3,'ovos'],[100,'mL de óleo'],[12,'g de fermento químico']],'Aqueça o forno a 180 °C. Bata ovos, leite, óleo e açúcar. Misture com o fubá e a farinha. Incorpore o fermento e leve à forma untada. Asse por 35 a 45 minutos, até o palito sair limpo.'],
 ['Frango desfiado com legumes',2,[[250,'g de frango já cozido e desfiado'],[1,'cenoura'],[1,'tomate'],[1,'cebola'],[10,'mL de azeite']],'Use frango já cozido. Lave e pique os vegetais. Refogue a cebola e a cenoura ralada no azeite até amaciar. Junte o tomate e o frango, mexendo até todo o preparo estar bem quente, inclusive no centro.'],
 ['Omelete simples',2,[[4,'ovos'],[5,'mL de óleo'],[1,'pitada de sal']],'Bata os ovos com o sal. Despeje na frigideira untada em fogo baixo. Vire com uma espátula quando firmar e cozinhe completamente, sem deixar ovo líquido.'],
 ['Tapioca de queijo',1,[[60,'g de goma de tapioca hidratada'],[35,'g de queijo']],'Distribua a goma numa frigideira antiaderente, sem deixar buracos. Aqueça até os grãos se unirem. Vire, espalhe o queijo e dobre. Aqueça até o queijo derreter.'],
 ['Beijinho',4,[[395,'g de leite condensado'],[100,'g de coco ralado'],[15,'g de manteiga']],'Reserve parte do coco para finalizar. Misture o restante com o leite condensado e a manteiga. Mexa em fogo baixo até soltar do fundo. Transfira para um prato, espere esfriar, enrole e passe no coco reservado.'],
 ['Panqueca de banana',2,[[2,'bananas maduras'],[2,'ovos'],[40,'g de aveia em flocos'],[5,'mL de óleo']],'Amasse a banana, bata com os ovos e misture a aveia. Aqueça uma frigideira untada em fogo baixo. Faça discos pequenos e vire ao firmar as bordas. Cozinhe até o centro ficar firme dos dois lados.'],
 ['Biscoito de banana e aveia',2,[[2,'bananas maduras'],[80,'g de aveia em flocos']],'Amasse as bananas e misture a aveia. Deixe hidratar por 5 minutos. Modele discos finos sobre papel próprio para forno. Asse a 180 °C por 15 a 20 minutos, até dourar as bordas. Deixe esfriar.'],
 ['Vitamina de banana',2,[[2,'bananas maduras'],[400,'mL de leite'],[20,'g de aveia']],'Descasque e fatie as bananas. Bata com o leite gelado e a aveia até ficar uniforme. Sirva logo depois de bater.'],
 ['Omelete de queijo',2,[[4,'ovos'],[60,'g de queijo'],[5,'mL de óleo'],[1,'pitada de sal']],'Bata os ovos com o sal. Aqueça a frigideira untada em fogo baixo e despeje os ovos. Quando as bordas firmarem, acrescente o queijo e dobre. Cozinhe até o centro ficar firme e sem ovo líquido.'],
 ['Ovos mexidos com tomate',2,[[4,'ovos'],[1,'tomate'],[5,'mL de óleo'],[1,'pitada de sal']],'Pique o tomate lavado e refogue no óleo até perder o excesso de água. Junte os ovos batidos e o sal. Mexa em fogo baixo até os ovos ficarem completamente cozidos.'],
 ['Arroz com ovo',2,[[300,'g de arroz cozido'],[2,'ovos'],[1,'cenoura'],[10,'mL de óleo'],[1,'pitada de sal']],'Rale a cenoura lavada e refogue no óleo. Acrescente os ovos batidos e mexa até cozinhar por completo. Junte arroz recém-cozido e sal. Misture até aquecer por igual.'],
 ['Arroz soltinho',4,[[200,'g de arroz branco cru'],[400,'mL de água quente'],[1,'dente de alho'],[10,'mL de óleo'],[3,'g de sal']],'Doure levemente o alho picado no óleo. Junte o arroz, mexa por 1 minuto e adicione água e sal. Cozinhe em fogo baixo com a panela semiaberta até secar e amaciar. Desligue, tampe e deixe descansar 5 minutos.'],
 ['Macarrão alho e óleo',2,[[200,'g de macarrão'],[3,'dentes de alho'],[30,'mL de azeite'],[2,'L de água'],[8,'g de sal']],'Cozinhe a massa em água salgada pelo tempo da embalagem. Reserve um pouco da água e escorra. Aqueça o alho fatiado no azeite sem escurecer. Misture a massa e um pouco da água reservada para envolver os fios.'],
 ['Molho de tomate',4,[[600,'g de tomate'],[1,'cebola'],[2,'dentes de alho'],[15,'mL de azeite'],[3,'g de sal']],'Refogue a cebola picada no azeite e junte o alho. Adicione os tomates lavados e picados e o sal. Cozinhe parcialmente tampado por 20 a 30 minutos, mexendo e amassando os pedaços até engrossar.'],
 ['Purê de batata',4,[[600,'g de batata'],[120,'mL de leite'],[20,'g de manteiga'],[3,'g de sal']],'Lave, descasque e corte as batatas. Cubra com água e cozinhe até ficarem macias. Escorra, amasse ainda quentes e incorpore a manteiga. Acrescente o leite quente aos poucos, ajuste o sal e misture em fogo baixo.'],
 ['Sopa de legumes',4,[[300,'g de batata'],[200,'g de cenoura'],[1,'cebola'],[1,'L de água'],[15,'mL de azeite'],[4,'g de sal']],'Lave e corte os legumes em cubos pequenos. Refogue a cebola no azeite. Junte os demais ingredientes e cozinhe em fogo baixo por cerca de 25 minutos, até amaciar. Amasse parte da batata para engrossar.'],
 ['Panqueca simples',4,[[240,'mL de leite'],[120,'g de farinha de trigo'],[2,'ovos'],[15,'mL de óleo'],[1,'pitada de sal']],'Bata os ingredientes e deixe a massa descansar 10 minutos. Espalhe uma camada fina numa frigideira antiaderente aquecida. Vire quando as bordas soltarem e cozinhe completamente dos dois lados.'],
 ['Bolo de cenoura',8,[[250,'g de cenoura'],[4,'ovos'],[160,'mL de óleo'],[200,'g de açúcar'],[240,'g de farinha de trigo'],[12,'g de fermento químico']],'Aqueça o forno a 180 °C. Bata a cenoura lavada e picada com ovos, óleo e açúcar. Incorpore a farinha à mão e por último o fermento. Para 8 porções, use forma untada de cerca de 22 cm. Asse por 35 a 45 minutos ou até o palito sair limpo.'],
 ['Bolo de chocolate',8,[[200,'g de farinha de trigo'],[160,'g de açúcar'],[50,'g de chocolate em pó'],[2,'ovos'],[200,'mL de leite'],[80,'mL de óleo'],[10,'g de fermento químico']],'Aqueça o forno a 180 °C. Misture ovos, açúcar, óleo e leite. Incorpore a farinha e o chocolate peneirados e por último o fermento. Despeje em forma untada e asse por 30 a 40 minutos, até o palito sair limpo.'],
 ['Bolo simples',8,[[240,'g de farinha de trigo'],[180,'g de açúcar'],[4,'ovos'],[180,'mL de leite'],[100,'g de manteiga'],[12,'g de fermento químico']],'Aqueça o forno a 180 °C. Bata manteiga e açúcar, acrescentando os ovos um a um. Alterne farinha e leite e incorpore o fermento no fim. Em forma untada, asse por 35 a 45 minutos, até o palito sair limpo.'],
 ['Brigadeiro',4,[[395,'g de leite condensado'],[25,'g de chocolate em pó'],[15,'g de manteiga'],[60,'g de chocolate granulado']],'Misture leite condensado, manteiga e chocolate em pó antes de ligar o fogo. Cozinhe em fogo baixo, mexendo até soltar do fundo. Transfira para um prato, deixe esfriar por completo, enrole e passe no granulado.'],
 ['Mousse de limão',4,[[395,'g de leite condensado'],[200,'g de creme de leite'],[100,'mL de suco de limão']],'Bata o leite condensado com o creme de leite. Adicione o suco aos poucos e bata até engrossar. Distribua em taças, cubra e refrigere por pelo menos 2 horas.'],
 ['Crepioca',1,[[1,'ovo'],[30,'g de goma de tapioca hidratada'],[1,'pitada de sal']],'Misture tudo até não haver grumos. Espalhe numa frigideira antiaderente aquecida em fogo baixo. Vire quando as bordas soltarem e cozinhe até o centro ficar firme, sem partes cruas.']
];
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const foods='frango fuba coco banana aveia ovo queijo tomate arroz cenoura macarrao alho azeite oleo batata manteiga leite cebola chocolate farinha acucar limao tapioca fermento'.split(' ');
const terms=s=>foods.filter(w=>new RegExp('\\b'+w+'s?\\b').test(s));
const dishes=recipes.map(([title,serves,items,steps])=>({title,serves,items,steps,name:fold(title),keys:terms(fold(items.map(i=>i[1]).join(' ')))}));
const menu='Receitas';
const list=()=>({topic:menu,text:'Escolha um prato ou diga o que tem em casa, como “tenho banana e aveia”. Também pode pedir “bolo de cenoura para 4 pessoas”.\n\n'+dishes.map(d=>d.title).join(' • ')});
const quantity=q=>q.match(/\b(?:para|pra|rende|fazer|serve|em)?\s*(\d{1,4})\s*(?:pessoas?|porcoes|porcao|porcao individual|pratos?)\b/)||q.match(/^(?:e )?(?:para|pra) (\d{1,4})$/);
function inventory(d,history,n){
 const supplied=new Set(),stock=pantryAmounts(d,history),delta=[],rows=[];
 for(let i=history.length-1;i>=0;i--){
  const turn=history[i];
  if(turn.topic!=='Receita · '+d.title)break;
  const source=turn.q.match(/\b(?:tenho|aqui tem|disponiveis|sobrou|sobraram)\s+(.+)/);
  if(source&&!/\b(?:nao|sem)\b/.test(turn.q))for(const word of terms(source[1]))supplied.add(word);
 }
 if(!supplied.size&&!stock.size)return render(d,n,true,'\nAinda não sei quais ingredientes você tem. Confira a lista completa.');
 const missing=[],check=[];
 for(const [amount,label] of d.items){
  const required=amount*n/d.serves;
  const held=stock.get(label);
  const remainder=Math.max(0,required-(held?.available||0));
  const show=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:3,useGrouping:false});
  rows.push([label,show(required),held?show(held.available):'A conferir',held?show(remainder):'A conferir'].join(';'));
  if(held){
   if(remainder>1e-8)delta.push('• '+show(remainder)+' '+(remainder===1&&label==='ovos'?'ovo':label));
   else check.push('• '+label+' — disponível '+show(held.available)+', necessário '+show(required));
   continue;
  }
  const keys=terms(fold(label));
  const line='• '+(amount*n/d.serves).toLocaleString('pt-BR',{maximumFractionDigits:2})+' '+label;
  const equivalent=keys.length&&keys.every(w=>supplied.has(w))&&!/condensado|creme de|granulado|em pó|cozido|cru/.test(label);
  (equivalent?check:missing).push(line);
 }
 const gap=delta.length?'\n\nQuantidade que falta para completar a receita\n'+delta.join('\n'):'';
 const csv='\uFEFFIngrediente;Necessário;Disponível;Falta\r\n'+rows.join('\r\n')+'\r\n';
 return {topic:'Receita · '+d.title,csv,text:d.title+' · '+n+(n===1?' porção':' porções')+gap+'\n\nItens que você não mencionou ou que exigem confirmação\n'+(missing.join('\n')||'Nenhum item adicional identificado.')+'\n\nConfira se o que você tem é suficiente\n'+(check.join('\n')||'Confira o tipo exato dos ingredientes acima.')};
}
function render(d,n,shopping,extra=''){
 if(!(n>=1&&n<=48))return {topic:menu,text:'Informe de 1 a 48 porções junto com o prato.'};
 const ratio=n/d.serves;
 const ingredients=d.items.map(([v,u])=>'• '+(v*ratio).toLocaleString('pt-BR',{maximumFractionDigits:2})+' '+u).join('\n');
 const csv='\uFEFFIngrediente;Quantidade\r\n'+d.items.map(([v,u])=>u+';'+(v*ratio).toLocaleString('pt-BR',{maximumFractionDigits:2,useGrouping:false})).join('\r\n')+'\r\n';
 const hint=d.items.some(([v,u])=>/^ovos?$/.test(u)&&!Number.isInteger(v*ratio))?'\nPara usar uma fração de ovo, bata e meça a parte necessária.':'';
 const notes=ratio!==1?'\nAjuste o tamanho da forma ou faça em lotes. O tempo não muda na mesma proporção.':'';
 return {topic:'Receita · '+d.title,csv:shopping?csv:null,text:d.title+' · '+n+(n===1?' porção':' porções')+extra+'\n\n'+(shopping?'Lista de compras':'Ingredientes')+'\n'+ingredients+hint+(shopping?'':'\n\nPreparo\n'+d.steps+notes)};
}
// Interpret stock only against the chosen recipe. Never infer mass from volume.
const scales={g:['g',1],grama:['g',1],gramas:['g',1],kg:['g',1000],ml:['mL',1],l:['mL',1000],litro:['mL',1000],litros:['mL',1000]};
function readStock(d,q){
 const stock=q.match(/\b(?:tenho|sobrou|sobraram|me restam) (?:so |apenas )?(\d.+)$/)?.[1];
 if(!stock||/\b(?:sem|nao|alerg\w*|intoleran\w*|ou)\b/.test(q))return null;
 const parts=stock.replace(/ (?:para|pra) \d+ (?:pessoas?|porcoes|porcao)$/,'').split(/(?:, | e )(?=\d)/);
 const limits=[];
 for(const part of parts){
  const m=part.match(/^(\d{1,4}(?:[.,]\d{1,3})?)\s*(kg|g|gramas?|ml|litros?|l|unidades?)? (?:de )?([a-z ]{2,38})$/);
  if(!m)continue;
  const qty=Number(m[1].replace(',','.')),item=m[3].replace(/s\b/g,'');
  const options=d.items.filter(([,label])=>{
   const core=fold(label).replace(/^(?:g|ml|l) de /,'').replace(/s\b/g,'');
   return core===item||core.startsWith(item+' ');
  });
  if(options.length!==1)continue;
  const [amount,label]=options[0],kind=label.match(/^(g|mL|L) de /)?.[1]||'unit';
  const [type,mult]=scales[m[2]]||['unit',1];
  if(type!==(kind==='L'?'mL':kind))return {topic:'Receita · '+d.title,text:'Para ajustar '+d.title+', informe a quantidade de '+item+' em '+(kind==='unit'?'unidades':kind)+'.'};
  limits.push({item,label,available:qty*mult/(kind==='L'?1000:1),n:Math.floor(qty*mult*d.serves/(amount*(kind==='L'?1000:1))+1e-9)});
 }
 return limits.length?{limits}:null;
}
function pantryAmounts(d,history){
 const amounts=new Map();
 for(let i=history.length-1;i>=0;i--){
  const t=history[i];
  if(t.topic!=='Receita · '+d.title)break;
  const data=readStock(d,t.q);
  for(const stock of data?.limits||[])if(!amounts.has(stock.label))amounts.set(stock.label,stock);
  if(t.q.includes(d.name)||/^(?:outra|nova) receita/.test(t.q))break;
 }
 return amounts;
}
function adjust(d,q,target,initial=false,history=[]){
 const data=readStock(d,q);
 if(!data||data.text)return data;
 const amounts=pantryAmounts(d,history);
 for(const stock of data.limits)amounts.set(stock.label,stock);
 const constraint=[...amounts.values()].sort((a,b)=>a.n-b.n)[0];
 if(!constraint.n)return {topic:'Receita · '+d.title,text:'Essa quantidade não basta para uma porção inteira de '+d.title+'. Confira a medida.'};
 const n=Math.min(48,target||(initial?d.serves:48),constraint.n);
 const note=target>n?'Você pediu '+target+' porções. ':'';
 return render(d,n,false,'\n'+note+'Ajustei pelo ingrediente disponível. Com a quantidade de '+constraint.item+', o rendimento estimado é de até '+constraint.n+' porções inteiras. Confira os demais itens.');
}
export function kitchen(q,history){
 const last=history.at(-1),prior=dishes.find(d=>last?.topic==='Receita · '+d.title);
 if(prior&&/^(?:e )?(?:tambem |na verdade,? |agora )?(?:so |eu so |eu )?(?:tenho|sobrou|sobraram|me restam) \d/.test(q)){
  const adjusted=adjust(prior,q,Number(quantity(q)?.[1]),false,history);
  if(adjusted)return adjusted;
  if(!/\b(?:sem|nao|alerg\w*|intoleran\w*)\b/.test(q)&&terms(q).some(w=>prior.keys.includes(w))){
   const old=Number(last.answer.match(/ · (\d+) porç/)?.[1])||prior.serves;
   return render(prior,old,false,'\nNão consegui confirmar a medida. Informe a quantidade nas unidades da lista para ajustar a receita.');
  }
 }
 const more=/^(?:e )?(?:outra(?: receita| opcao| sugestao)?|mais uma(?: receita)?|outra com isso)$/.test(q);
 const shop=/^(?:agora )?(?:me (?:da|mostra|manda|mande) (?:a )?)?(?:(?:baixar |exportar |gerar )?(?:a )?lista de compras(?: em csv)?|ingredientes|o que (?:eu )?preciso comprar)$/.test(q);
 const count=quantity(q);
 const needed=q.match(/^(?:e )?(?:o que|oq|quanto) (?:falta|preciso)(?: comprar)? (?:para|pra) (\d{1,2})(?: pessoas?| porcoes| porcao)?$/);
 const lacking=needed||/^(?:e )?(?:o que|oq|o q|que ingredientes) (?:falta|faltam|preciso|ainda preciso)(?: comprar| para comprar| pra comprar| comprar ainda)?$/.test(q);
 const change=/^(?:e |agora )?(?:quero cozinhar |cozinhar |faz |faca |mude |ajusta |ajuste )?(?:para|pra|faca para|ajuste para|quero|em)?\s*\d{1,4}(?: pessoas?| porcoes| porcao)?$/.test(q);
 if(prior&&(shop||lacking||change||/^(?:como (?:eu )?(?:faco (?:para|pra) )?(?:fazer|preparar|preparo)(?: isso| essa receita)?|modo de preparo|preparo|passo a passo|dobr[ae]|metade|meia receita)$/.test(q))){
  const old=Number(last.answer.match(/ · (\d+) porç/)?.[1])||prior.serves;
  if(lacking){
   const servings=needed?Number(needed[1]):old;
   if(servings<1||servings>48)return {topic:menu,text:'Informe de 1 a 48 porções junto com o prato.'};
   return inventory(prior,history,servings);
  }
  const n=change?Number(q.match(/\d+/)[0]):/^dobr/.test(q)?old*2:/metade|meia/.test(q)?old/2:old;
  return render(prior,n,shop);
 }
 if(/\b(?:receita federal|receita medica|receita de (?:remedio|medicamento|bolo no jogo)|jogo|javascript|codigo|faturamento|vendas|lucro|imposto|financeira)\b/.test(q))return null;
 const context=prior||last?.topic===menu;
 let pantry=terms(q);
 const category=q.match(/\b(bolo|panqueca|biscoito|arroz|omelete|sopa|macarrao|pure|vitamina|mousse|brigadeiro|crepioca|pao|beijinho|tapioca)\b/)?.[1];
 const explicit=/\b(?:receitas?|cozinhar|culinaria|sobremesa|prato para|jantar|almoco|lanche)\b/.test(q);
 const target=q.replace(/\b(?:para|pra) \d+(?: pessoas?| porcoes?)?$/,'').trim();
 const named=dishes.find(d=>(' '+target+' ').includes(' '+d.name+' '));
 if(!(explicit||named||context&&more||(pantry.length||category)&&(/^(?:tenho|so tenho|aqui tem|com|(?:o que|oq|o q) (?:eu )?(?:posso|fazer|da pra|consigo)|como (?:eu )?(?:posso |consigo )?(?:faco|fazer|preparo|preparar)|quero fazer|da pra fazer)/.test(q)||context)))return null;
 if(/\b(?:alerg\w*|intoleran\w*|sem|nao tenho|nao posso|vegan\w*|gluten|lactose|dieta|diabetic\w*)\b/.test(q))
  return {topic:menu,text:'Meu catálogo não valida restrições alimentares nem contaminação cruzada. Confira todos os ingredientes e os rótulos. Para buscar pelas opções disponíveis, diga quais ingredientes você pode usar.'};
 if(context&&more){
  for(let i=history.length-1;i>=0&&history[i].topic?.startsWith('Receita · ');i--){
   pantry=terms(history[i].q);
   if(pantry.length)break;
  }
 }

 if(!named&&!pantry.length&&!category&&!more){
  if(/sobremesa|doce/.test(q))return render(dishes.find(d=>d.name==='brigadeiro'),Number(count?.[1])||4,false);
  return list();
 }
 const options=dishes.filter(d=>(!category||d.name.startsWith(category))&&(!more||prior!==d))
  .map(d=>({d,hits:pantry.filter(w=>d.keys.includes(w)).length}))
  .filter(x=>x.hits||!pantry.length)
  .sort((a,b)=>b.hits-a.hits||a.d.keys.length-b.d.keys.length);
 if(!named&&category&&/\b(?:bolo|panqueca|biscoito|sopa|pure|vitamina|mousse|pao) de \w/.test(q)){
  const alternatives=dishes.filter(d=>d.name.startsWith(category)).map(d=>d.title);
  return {topic:menu,text:'Ainda não tenho essa versão no catálogo. Posso preparar uma destas opções.\n\n'+alternatives.join(' • ')};
 }
 const simple=category&&!pantry.length&&dishes.find(d=>d.name===category+' simples');
 const d=named||simple||options[0]?.d;
 if(!d)return list();
 const adjusted=adjust(d,q,Number(count?.[1]),true);
 if(adjusted)return adjusted;
 const missing=d.keys.filter(w=>!pantry.includes(w));
 const extra=!named&&pantry.length?'\nSugestão do catálogo. '+(missing.length?'Confira os itens adicionais na lista.':'Confira também os temperos e as quantidades.'):'';
 return render(d,count?Number(count[1]):d.serves,false,extra);
}

export const recipeOptions=()=>dishes.map(d=>({title:d.title,open:()=>render(d,d.serves,false)}));
