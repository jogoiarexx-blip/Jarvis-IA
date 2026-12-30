import {estimateFloor,floorFollow} from './floor-planner.js';
import {cents,brl} from './local-budget.js';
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
 let lot,size,rate,limit;
 for(const q of lines){
  const budget=q.match(/\b(?:orcamento|tenho|posso gastar|limite) (?:de |e de |e |ate )?(?:r\$ *)?([\d.,]+)(?= reais|$|, | e | para )/);
  if(budget&&!/por m(?:etro|[²2])/.test(q.slice(budget.index+budget[0].length).split(' e ')[0])&&!/^\d+ (?:quartos?|banheiros?)/.test(q.slice(budget.index+budget[0].length-budget[1].length)))limit=cents(budget[1])||limit;
  const site=q.match(/\b(?:terreno|lote)\b(.*?)(?=\b(?:casa|sobrado|construir|construcao|area construida)\b|$)/);
  if(site)lot=area(site[1])||lot;
  const home=q.match(/\b(?:casa|construcao|area construida|construir|sobrado)(?: de| com| tem| vai ter| tera| sera de)?\s*(\d.*?)(?=\b(?:terreno|lote)\b|$)/);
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
  for(const [,num,room] of q.matchAll(/\b(\d{1,2}|um|uma|dois|duas|tres|quatro|cinco|seis) (quarto|suite|banheiro|sala|cozinha|vaga|garagem|lavabo)s?\b/g)){
   const n=numberWords[num]||Number(num);
   if(n===0)rooms.set(room,'sem '+(room==='suite'?'suíte':room));
   else rooms.set(room,n+' '+(room==='garagem'&&n>1?'garagens':(room==='suite'?'suíte':room)+(n===1?'':'s')));

  }
 }
 return {lot,size,rate,limit,rooms:[...rooms.values()]};
}
function finish(q,lines,topic){
 if(topic===floor)return estimateFloor(lines);
 let a,cover,coats;
 for(const x of lines){
  const prefix=x.split(/(?:caixa|rendimento|cobre|rende|cada lata)/)[0];
  if(!/^-|(?:^|\s)-\d/.test(prefix)&&!/\b(?:cm|mm|km)\b/.test(prefix))a=area(prefix)||a;
  const c=x.match(/(?:cobre|rende|rendimento|caixa)(?: de| cobre| com| tem| rende| e de)?\s*(\d+(?:[.,]\d+)?)/);
  if(c)cover=measure(c[1]);
  const d=x.match(/\b([1-9]|uma|duas|tres|quatro)\s*demao(?:s)?\b/);
  if(d)coats=numberWords[d[1]]||Number(d[1]);
 }
 if(!(a>0&&a<=100000)||/\b(?:cm|mm|km)\b|(?:^|\s)-\d/.test(q))return answer(topic,'Informe a medida em metros de uma única superfície retangular, por exemplo “3 x 4 m”, ou a área líquida em m².');
 if(!coats||!cover)return {calculation:{area:a,coats,cover},...answer(topic,'Área de parede de '+fmt(a)+' m². Informe as demãos e o rendimento por litro por demão indicado no rótulo, por exemplo “2 demãos e rende 10 m² por litro”. Se o fabricante já indicar o rendimento acabado, use 1 demão na conta.')};
 return {calculation:{area:a,coats,cover,litres:a*coats/cover},...answer(topic,'Tinta para uma superfície de '+fmt(a)+' m²\n'+fmt(a)+' × '+coats+' ÷ '+fmt(cover)+' = '+fmt(a*coats/cover)+' L. Considerei o rendimento em m² por litro por demão. Desconte portas e janelas da área e confira a absorção da parede.')};
}
export function homeProject(q,history){
 const prev=history.at(-1)?.topic;
 const type=/\b(?:piso|porcelanato|azulejos?|revestimento)\b/.test(q)?floor:/\b(?:tinta|pintar|pintura)\b/.test(q)?paint:null;
 const initial=/^(?:(?:meu |o )?terreno (?:tem |de |mede )?\d|construcao$|construir uma casa)/.test(q)||/\b(?:constru\w*|planej\w*|fazer|montar|reformar|projetar|erguer|faco|quero|orcamento|planta|custo|gastar|custa|obra)\b/.test(q)&&/\b(?:casas?|sobrado|residencia|obra|construcao civil)\b/.test(q);
 const resume=q==='resumo do projeto'&&[project,floor,paint].includes(prev);
 const floorEdit=prev===floor&&floorFollow(q);
 const update=floorEdit||prev===floor&&/^(?:(?:e )?se (?:custar|for|sair por|eu (?:comprar|conseguir) com|tiver)|(?:e )?(?:com |aplique |aplicar |mais |inclua |sem )?(?:frete|desconto|limite|\d+(?:[,.]\d+)?\s*% (?:de )?desconto)|(?:e )?quanto (?:economizo|sobrou|sobra|falta|deu))/.test(q);
 const revise=prev===project&&/^(?:(?:na verdade|corrigindo|corrija|mude para|troque para|prefiro|agora|melhor|quero|apenas|so|deixe|coloque|tenho|posso gastar|meu orcamento|(?:novo|outro) terreno|(?:outra|nova) casa)[, ]+)+(?:[^\n]*\d)/.test(q)&&/(?:quartos?|garagem|salas?|cozinhas?|banheiros?|vagas?|suites?|terreno|casa|orcamento|gastar|m²|m2|reais|^tenho \d{4,}$)/.test(q);
 const follow=resume||update||revise||/^(?:o quarto|o ambiente|a sala|a cozinha|o banheiro|a parede|o comodo|ela|ele|mede|custa|sai por|tem) (?:mede |tem |e de )?(?:r\$ *)?\d/.test(q)||/^(?:e |agora )?(?:qual (?:e )?)?(?:\d|quero |tenho |cada |um |uma |dois |duas |tres |com |r\$|cobre|rende|(?:o |a |meu |minha )?(?:terreno|lote|casa|construcao|area|caixa|rendimento|preco|custo|orcamento|planta|etapas|materiais|documentos|projeto|obra)|quanto (?:custa|vou gastar|fica|sai)|por onde|proximo passo|como comecar)/.test(q);
 const topic=floorEdit&&type!==paint?floor:type&&/\d|quanto|quantas|calcular|calcule|preciso|medir/.test(q)?type:initial?project:follow&&[floor,paint,project].includes(prev)?prev:null;
 if(!topic||/\b(?:em casa|jogo|minecraft|boneca|bonecas|cachorro|gato|arvore|maquete|papel|passarinho|site|receita|3d|codigo|digital|cabelo|impressora)\b/.test(q)||/\d\s*[+*/]\s*\d/.test(q))return null;
 if(!type&&!initial&&!update&&/^\d/.test(q)&&!pair(q)&&!/(?:quartos?|banheiros?|demao|m²|metros?|m2|%|reais|suites?|r\$)/.test(q))return null;
 if(!type&&!initial&&!resume&&!update&&!revise&&!pair(q)&&!/(\b(?:terreno|casa|lote|quartos?|banheiros?|suites?|cozinhas?|salas?|garagem|vagas?|lavabos?|gastar|custa|preco|orcamento|materiais|planta|obra|projeto|etapas|construir|documentos|reais|rendimento|rende|cobre|caixa|demao|demaos|area|metros?|comecar|proximo passo)\b|[%$]|m[²2])/.test(q))return null;
 const lines=[];
 for(let i=history.length-1;i>=0&&history[i].topic===topic;i--){
  const previous=history[i].q;
  lines.push(previous);
  if(/^(?:nova|novo|outra|outro) /.test(previous))break;
  if(topic!==project&&!floorFollow(previous)&&/\b(?:piso|porcelanato|azulejos?|revestimento|tinta|pintar|pintura)\b/.test(previous)&&area(previous))break;
 }
 if(/^(?:nova|novo|outra|outro) /.test(q)||type&&!floorEdit&&area(q.split(/caixa|cobre|rende/)[0]))lines.length=0;
 lines.reverse();
 lines.push(q);
 if(topic!==project)return finish(q,lines,topic);
 const {lot,size,rooms,rate,limit}=details(lines);
 const summary=[lot?'Terreno de '+fmt(lot)+' m²':null,size?'Área construída pretendida de '+fmt(size)+' m²':null,rooms.join(', '),limit?'Orçamento de '+brl(limit):null].filter(Boolean).join(' · ');
 const body=[];
 if(summary)body.push(summary);
 const alternative=q.match(/\b(\d{1,2}) quartos?,? (?:mas )?(?:talvez |ou )(\d{1,2})\b/);
 if(alternative){
  const [larger,smaller]=alternative.slice(1).map(Number).sort((a,b)=>b-a);
  return answer(project,[summary,'Você mencionou duas opções. Com '+smaller+' quartos, pode sobrar mais espaço para a área comum. Com '+larger+', há mais ambientes privativos. Com a mesma área construída e a mesma cotação por m², a estimativa inicial fica igual. Para comparar custos, preciso da área construída de cada opção.','Qual opção quer detalhar primeiro? Diga “quero '+smaller+' quartos” ou “quero '+larger+' quartos”.'].join('\n\n'));
 }
 if(limit&&size&&rate){
  const balance=limit-Math.round(size*rate*100);
  body.push((balance>=0?'Sobra estimada de ':'O custo excede o orçamento em ')+brl(Math.abs(balance))+' considerando apenas a cotação por m².');
 }
 if(/materiais|etapas/.test(q)){
  body.push('Organize o orçamento por etapa\n1. Levantamento do terreno, projetos, aprovações e preparação.\n2. Fundação e estrutura conforme o projeto.\n3. Vedações, cobertura e impermeabilização.\n4. Instalações, testes e revestimentos.\n5. Pintura, esquadrias, vistoria e documentação final.');
  body.push('Para cada item anote quantidade, unidade, preço unitário, frete, mão de obra e prazo. Posso calcular quantas caixas de piso ou litros de tinta você vai precisar.');
 }else if(resume||/preco|custo|gastar|orcamento|quanto|r\$|reais|por m/.test(q)){
  body.push(size&&rate?'Estimativa com o preço informado\n'+fmt(size)+' m² × '+money(rate)+' por m² = '+money(size*rate)+'. Confira o que a cotação inclui.':
   'Para estimar, preciso da área construída e do preço local por m². Exemplo de como informar os dois juntos — “80 m² a R$ 2200 por m²”.');
  body.push('Separe terreno, projetos e taxas, preparação do lote, materiais, mão de obra, acabamentos e uma reserva. Evite somar itens já incluídos no preço por m².');
 }else if(/planta|quartos?|suites?|banheiros?|garagem|vagas?/.test(q)&&rooms.length){
  body.push('Ideia de distribuição para discutir com o projetista\n• Entrada próxima à sala e à cozinha, com acesso ao serviço.\n• Quartos em uma zona mais reservada, com circulação curta até o banheiro.\n• Confira iluminação, ventilação, acessibilidade e espaço para abrir portas e móveis.');
  body.push(lot?(size?'Quer comparar o custo com o seu orçamento?':'Que área você pretende construir?'):'Quanto mede a frente e o fundo do terreno?');
 }else if(/documentos|licenca|alvara/.test(q)){
  body.push('Consulte a prefeitura sobre uso do lote, recuos e licenciamento. Reúna a documentação do imóvel e peça ao profissional a relação de projetos e registros de responsabilidade técnica aplicáveis, como ART ou RRT. Verifique também a documentação de conclusão da obra.');
 }else{
  body.push('Posso ajudar a planejar a construção da sua casa.\n1. Defina os cômodos, o orçamento máximo e o que precisa ficar pronto primeiro.\n2. Confira as medidas do terreno, o acesso, o desnível e os recuos exigidos pela prefeitura.\n3. Com os projetos em mãos, compare orçamentos com os mesmos materiais e serviços. Organize as etapas e só então programe a obra.');
  body.push(lot?'A área do terreno não determina a área que você pode construir. Quantos quartos e banheiros você quer?':'Já tem terreno? Diga as medidas, por exemplo “meu terreno tem 10 x 20 m”, e quantos quartos você quer.');
 }
 body.push('Projetos, fundação e estrutura exigem avaliação de profissional habilitado no local. Confira as aprovações municipais antes de iniciar.');
 return {...answer(project,body.join('\n\n')),calculation:{lot,size,rate,amount:size&&rate?Math.round(size*rate*100):undefined}};
}
