// Estimates use dimensions supplied by the user. A lot is not floor area.
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:3});
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const project='Planejar a casa',floor='Calcular piso',paint='Calcular tinta';
const answer=(topic,text)=>({topic,text});
const measure=s=>Number(s?.replace(',','.'));
const pair=q=>q.match(/\b(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:m(?:etros?)?\s*)?(?:x|×|por)\s*(\d{1,4}(?:[.,]\d{1,3})?)\s*(?:metros?|m\b)?/);
function area(q){
 const p=pair(q);
 if(p)return measure(p[1])*measure(p[2]);
 return measure(q.match(/(\d+(?:[.,]\d+)?)\s*(?:m2|m²|metros? quadrados?)/u)?.[1]);
}
const numberWords={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6};
function details(lines){
 const rooms=new Map();
 let lot,size,rate;
 for(const q of lines){
  const site=q.match(/\b(?:terreno|lote)\b(.*?)(?=\b(?:casa|sobrado|construir|construcao|area construida)\b|$)/);
  if(site)lot=area(site[1])||lot;
  const home=q.match(/\b(?:casa|construcao|area construida|construir|sobrado)(?: de| com| tem| sera de)?\s*(\d.*?)(?=\b(?:terreno|lote)\b|$)/);
  if(!site&&!home&&!lot&&!size&&pair(q)&&/^(?:e |mede |tem |de )?\d/.test(q)){
   lot=area(q);
  }else{
   const m=area(home?.[1]||(site?'':q));
   if(m&&!/^\s*(?:r\$|preco)/.test(q))size=m;
  }
  // A total budget or property price cannot be used as a unit price.
  const price=q.match(/(?:preco|custo|valor) (?:do|por) (?:m[²2]|metro quadrado) (?:de |e )?(?:r\$\s*)?(\d[\d.,]*)|(\d[\d.,]*)\s*(?:reais\s*)?(?:por|o|\/)\s*(?:m[²2]|metro quadrado)/);
  if(price){
   const n=Number((price[1]||price[2]).replace(/\.(?=\d{3}(?:,|\.|$))/g,'').replace(',','.'));
   if(n>0&&n<1000000)rate=n;
  }
  for(const [,num,room] of q.matchAll(/\b(\d{1,2}|um|uma|dois|duas|tres|quatro|cinco|seis) (quarto|suite|banheiro|sala|cozinha|vaga|lavabo)s?\b/g)){
   const n=numberWords[num]||Number(num);
   rooms.set(room,n+' '+(room==='suite'?'suíte':room)+(n===1?'':'s'));
  }
 }
 return {lot,size,rate,rooms:[...rooms.values()]};
}
function finish(q,lines,topic){
 const tile=topic===floor;
 let a,waste=10,cover,coats,boxPrice;
 for(const x of lines){
  const price=x.match(/(?:caixa (?:custa|sai (?:a|por)|vale|por)|(?:preco|valor) (?:da|por) caixa(?: e| de)?) (?:r\$\s*)?(\d{1,6}(?:[.,]\d{1,2})?)\b|(?:r\$\s*)?(\d{1,6}(?:[.,]\d{1,2})?) (?:reais )?(?:a|por) caixa\b/);
  if(price)boxPrice=measure(price[1]||price[2]);
  const prefix=x.split(/(?:caixa|rendimento|cobre|rende|cada lata)/)[0];
  if(!/^-|(?:^|\s)-\d/.test(prefix)&&!/\b(?:cm|mm|km)\b/.test(prefix))a=area(prefix)||a;
  const w=x.match(/(\d+(?:[.,]\d+)?)\s*%/);
  if(w)waste=measure(w[1]);
  const c=x.match(/(?:cobre|rende|rendimento|caixa)(?: de| cobre| com| tem| rende| e de)?\s*(\d+(?:[.,]\d+)?)/);
  if(c)cover=measure(c[1]);
  const d=x.match(/\b([1-9]|uma|duas|tres|quatro)\s*demao(?:s)?\b/);
  if(d)coats=numberWords[d[1]]||Number(d[1]);
 }
 if(!(a>0&&a<=100000)||/\b(?:cm|mm|km)\b|(?:^|\s)-\d/.test(q))return answer(topic,'Informe a medida em metros de uma única superfície retangular, por exemplo “3 x 4 m”, ou a área líquida em m².');
 if(tile){
  if(waste>100||cover===0)return answer(topic,'Confira a sobra de 0 a 100% e a cobertura positiva em m² por caixa.');
  const buy=a*(100+waste)/100;
  const boxes=cover?Math.ceil(buy/cover-1e-10):null;
  const price=boxes&&boxPrice?'\nSó o piso, sem frete ou instalação, fica em '+money(boxPrice*boxes)+' ('+boxes+' × '+money(boxPrice)+').':'';
  return answer(topic,'Área de piso de '+fmt(a)+' m². Com '+fmt(waste)+'% de sobra para recortes, a estimativa é '+fmt(buy)+' m².\n'+
   (cover?'Cada caixa cobre '+fmt(cover)+' m². Compre '+boxes+' caixas inteiras.'+price:'Quanto rende cada caixa? Diga “a caixa cobre 2 m²”.')+
   '\nA sobra é ajustável. Confira a paginação com quem vai assentar o piso.');
 }
 if(!coats||!cover)return answer(topic,'Área de parede de '+fmt(a)+' m². Informe as demãos e o rendimento por litro por demão indicado no rótulo, por exemplo “2 demãos e rende 10 m² por litro”. Se o fabricante já indicar o rendimento acabado, use 1 demão na conta.');
 return answer(topic,'Tinta para uma superfície de '+fmt(a)+' m²\n'+fmt(a)+' × '+coats+' ÷ '+fmt(cover)+' = '+fmt(a*coats/cover)+' L. Considerei o rendimento em m² por litro por demão. Desconte portas e janelas da área e confira a absorção da parede.');
}
export function homeProject(q,history){
 const prev=history.at(-1)?.topic;
 const type=/\b(?:piso|porcelanato|azulejos?|revestimento)\b/.test(q)?floor:/\b(?:tinta|pintar|pintura)\b/.test(q)?paint:null;
 const initial=/^(?:(?:meu |o )?terreno (?:tem |de |mede )?\d|construcao$|construir uma casa)/.test(q)||/\b(?:constru\w*|planej\w*|fazer|montar|reformar|projetar|erguer|faco|quero|orcamento|planta|custo|gastar|custa|obra)\b/.test(q)&&/\b(?:casas?|sobrado|residencia|obra|construcao civil)\b/.test(q);
 const follow=/^(?:o quarto|o ambiente|a sala|a cozinha|o banheiro|a parede|o comodo|ela|ele|mede|custa|sai por|tem) (?:mede |tem |e de )?(?:r\$ *)?\d/.test(q)||/^(?:e |agora )?(?:qual (?:e )?)?(?:\d|quero |tenho |cada |um |uma |dois |duas |tres |com |r\$|cobre|rende|(?:o |a |meu |minha )?(?:terreno|lote|casa|area|caixa|rendimento|preco|custo|orcamento|planta|etapas|materiais|documentos|projeto|obra)|quanto (?:custa|vou gastar|fica|sai)|por onde|proximo passo|como comecar)/.test(q);
 const topic=type&&/\d|quanto|quantas|calcular|calcule|preciso|medir/.test(q)?type:initial?project:follow&&[floor,paint,project].includes(prev)?prev:null;
 if(!topic||/\b(?:em casa|jogo|minecraft|boneca|bonecas|cachorro|gato|arvore|maquete|papel|passarinho|site|receita|3d|codigo|digital|cabelo|impressora)\b/.test(q)||/\d\s*[+*/]\s*\d/.test(q))return null;
 if(!type&&!initial&&/^\d/.test(q)&&!pair(q)&&!/(?:quartos?|banheiros?|demao|m²|metros?|m2|%|reais|suites?|r\$)/.test(q))return null;
 if(!type&&!initial&&!pair(q)&&!/(\b(?:terreno|casa|lote|quartos?|banheiros?|suites?|cozinhas?|salas?|garagem|vagas?|lavabos?|gastar|custa|preco|orcamento|materiais|planta|obra|projeto|etapas|construir|documentos|reais|rendimento|rende|cobre|caixa|demao|demaos|area|metros?|comecar|proximo passo)\b|[%$]|m[²2])/.test(q))return null;
 const lines=[];
 for(let i=history.length-1;i>=0&&history[i].topic===topic;i--){
  const previous=history[i].q;
  lines.unshift(previous);
  if(topic!==project&&/\b(?:piso|porcelanato|azulejos?|revestimento|tinta|pintar|pintura)\b/.test(previous)&&area(previous))break;
 }
 if(/^(?:nova|outra|outro) /.test(q)||type&&area(q))lines.length=0;
 lines.push(q);
 if(topic!==project)return finish(q,lines,topic);
 const {lot,size,rooms,rate}=details(lines);
 const summary=[lot?'Terreno de '+fmt(lot)+' m²':null,size?'Área construída pretendida de '+fmt(size)+' m²':null,rooms.join(', ')].filter(Boolean).join(' · ');
 const body=[];
 if(summary)body.push(summary);
 if(/materiais|etapas/.test(q)){
  body.push('Organize o orçamento por etapa\n1. Levantamento do terreno, projetos, aprovações e preparação.\n2. Fundação e estrutura conforme o projeto.\n3. Vedações, cobertura e impermeabilização.\n4. Instalações, testes e revestimentos.\n5. Pintura, esquadrias, vistoria e documentação final.');
  body.push('Para cada item anote quantidade, unidade, preço unitário, frete, mão de obra e prazo. Posso calcular quantas caixas de piso ou litros de tinta você vai precisar.');
 }else if(/preco|custo|gastar|orcamento|quanto|r\$|reais|por m/.test(q)){
  body.push(size&&rate?'Estimativa com o preço informado\n'+fmt(size)+' m² × '+money(rate)+' por m² = '+money(size*rate)+'. Confira o que a cotação inclui.':
   'Para estimar, preciso da área construída e do preço local por m². Exemplo de como informar os dois juntos — “80 m² a R$ 2200 por m²”.');
  body.push('Separe terreno, projetos e taxas, preparação do lote, materiais, mão de obra, acabamentos e uma reserva. Evite somar itens já incluídos no preço por m².');
 }else if(/planta|quartos?|suites?|banheiros?/.test(q)&&rooms.length){
  body.push('Ideia de distribuição para discutir com o projetista\n• Entrada próxima à sala e à cozinha, com acesso ao serviço.\n• Quartos em uma zona mais reservada, com circulação curta até o banheiro.\n• Confira iluminação, ventilação, acessibilidade e espaço para abrir portas e móveis.');
  body.push(lot?'Que área você pretende construir e precisa de garagem?':'Quanto mede a frente e o fundo do terreno?');
 }else if(/documentos|licenca|alvara/.test(q)){
  body.push('Consulte a prefeitura sobre uso do lote, recuos e licenciamento. Reúna a documentação do imóvel e peça ao profissional a relação de projetos e registros de responsabilidade técnica aplicáveis, como ART ou RRT. Verifique também a documentação de conclusão da obra.');
 }else{
  body.push('Posso ajudar a planejar a construção da sua casa.\n1. Defina os cômodos, o orçamento máximo e o que precisa ficar pronto primeiro.\n2. Confira as medidas do terreno, o acesso, o desnível e os recuos exigidos pela prefeitura.\n3. Com os projetos em mãos, compare orçamentos com os mesmos materiais e serviços. Organize as etapas e só então programe a obra.');
  body.push(lot?'A área do terreno não determina a área que você pode construir. Quantos quartos e banheiros você quer?':'Já tem terreno? Diga as medidas, por exemplo “meu terreno tem 10 x 20 m”, e quantos quartos você quer.');
 }
 body.push('Projetos, fundação e estrutura exigem avaliação de profissional habilitado no local. Confira as aprovações municipais antes de iniciar.');
 return answer(project,body.join('\n\n'));
}
