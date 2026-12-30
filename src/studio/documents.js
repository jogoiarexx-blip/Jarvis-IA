import {missionLabels} from './mission.js';
import {urbanLabels,applyUrban,cityDesign} from './urban.js';
import {story,milestones} from './narrative.js';
import {stagePlan,resizeChapters} from './campaign.js';
export {stagePlan} from './campaign.js';
import {isGame,isCanvas,fresh,validate,fold,kinds,palettes,switchKind,siteItems} from './model.js';

export const design={
 corrida:{
  pitch:'Corrida em perspectiva com rolagem contínua e tráfego por faixas.',
  objective:'Alcance o fim do trecho. Desvie dos veículos e recolha os prismas.',
  controls:'Setas ou A/D para virar, cima ou W para acelerar e baixo ou S para frear. Espaço usa o turbo. No toque, use o painel direcional e o botão de ação.',
  system:'A pista avança mesmo sem acelerar. O turbo consome a reserva e protege de impacto enquanto está ativo. Prisma recupera energia. Uma colisão normal custa uma vida e reduz o ritmo.',
  check:'Faça uma ultrapassagem com turbo e outra sem ele. Compare o dano, a energia e o avanço até a chegada.'
 },
 plataforma:{
  pitch:'Travessia lateral com saltos, ilhas suspensas e portal de saída.',
  objective:'Pegue todos os cristais e alcance o portal na última ilha.',
  controls:'Setas ou A/D para andar. Espaço ou cima para saltar. No toque, use as setas e Salto.',
  system:'Solte e pressione de novo para o segundo salto. Uma queda ou uma sentinela retira vida. Após cair, o personagem retorna à última plataforma segura.',
  check:'Teste um salto duplo, uma queda e o retorno ao ponto seguro. Verifique se o portal só abre depois do último cristal.'
 },
 coleta:{
  pitch:'Exploração em visão superior em uma arena de ruínas.',
  objective:'Recolha os cristais e entre no portal evitando os guardiões.',
  controls:'Setas ou WASD para mover, espaço para impulso. No toque, use o direcional e Impulso.',
  system:'Pilares bloqueiam o caminho. Um impulso curto concede proteção e precisa recarregar. Os guardiões perseguem o jogador.',
  check:'Teste a colisão com os pilares, o intervalo entre impulsos e a entrada no portal antes e depois de reunir todos os cristais.'
 },
 sobrevivencia:{
  pitch:'Sobrevivência em uma arena vista de cima, com perseguidores e impulsos.',
  objective:'Permaneça vivo até o fim do cronômetro de cada fase.',
  controls:'Setas ou WASD para mover, espaço para impulso. No toque, use o direcional e Impulso.',
  system:'Desvie dos guardiões, use os pilares para mudar de direção e recolha os cristais opcionais para ganhar pontos e recarregar o impulso.',
  check:'Compare o dano com e sem impulso. Confira a conclusão com o tempo esgotado e a derrota ao perder a última vida.'
 },
 cidade:{
  pitch:'Cidade de montanha em 3D com câmera de acompanhamento.',
  objective:'Encontre os cristais azuis e alcance o farol quando estiver verde.',
  controls:'WASD ou toque para andar, Q/E para girar, Shift para correr e C para mudar a câmera na rua. F entra e sai do carro parado. W/S aceleram e freiam ou dão ré, A/D viram. G interage com portas, pessoas e painéis.',
  system:'Ruas em grade com relevo, prédios, árvores, pedestres e minimapa. O carro laranja é dirigível. O trânsito segue um circuito. Na Oficina amarela, receba a bateria de Bia. Entregue a Rui na Estação rosa, ligue os dois painéis e fale com ele para liberar o turbo. A missão é opcional.',
  check:'Dirija e estacione. Visite os dois interiores, ative o turbo e alcance o farol depois da coleta.'
 },
 labirinto:{
  pitch:'Exploração WebGL em primeira pessoa.',
  objective:'Encontre os cristais e chegue à saída liberada.',
  controls:'W/S para avançar e recuar, A/D para deslocar, Q/E para girar, Shift para correr. Use os botões no celular.',
  system:'Labirinto conectado, construído a partir da semente. Paredes bloqueiam a passagem. Não há combate ou limite de tempo.',
  check:'Percorra o mapa, colete todos os cristais e atravesse a saída. Confira a colisão com as paredes.'
 }
};

export function targetLabel(kind,n){
 if(kind==='corrida')return n+' m';
 if(kind==='sobrevivencia')return n+' s';
 return n+(n===1?' cristal':' cristais');
}
const headings={corrida:'Traçado',coleta:'Expedição',plataforma:'Travessia',sobrevivencia:'Resistência',labirinto:'Exploração',cidade:'Bairro'};
export function makeDocument(project){
 const s=validate(project);
 const general=['Título: '+s.title,'Gênero: '+kinds[s.kind],'Tema: '+palettes[s.theme][0],'Semente: '+s.seed,'Resumo: '+s.summary];
 if(!isGame(s)){
  const items=siteItems(s);
  return ['# Briefing — '+s.title,...general,'','## Objetivo',s.summary,
   'Ação principal: '+s.cta,'Contato: '+(s.contact||'A definir antes do lançamento.'),
   '','## Estrutura','Apresentação, navegação e '+items.length+' cartões em '+new Set(items.map(r=>r.category)).size+' categorias.',
   s.kind==='cardapio'?'Filtro por categoria, sacola com quantidades e resumo do pedido. Confirmação comercial fora do site.':
   s.kind==='portfolio'?'Projetos filtráveis, detalhes de cada trabalho e contato.':'Recursos, perguntas frequentes e contato.',
   '','## Conteúdo',...s.items.split('\n').map(x=>'- '+x),'','## Conferência','Revisar os textos, preços e contato. Testar a navegação por teclado e por toque. Conferir o site em tela estreita.',
   'Site estático, sem banco de dados, autenticação ou processamento de pagamentos.','','## Anotações',s.notes].join('\n');
 }
 const d=s.kind==='cidade'?{...design.cidade,...cityDesign(s)}:design[s.kind],canvas=isCanvas(s);
 const narrative=story(s);
 const lines=['# GDD — '+s.title,...general,'Fases: '+(canvas?s.stages:1)];
 for(const [field,key] of [['Protagonista','hero'],['Premissa','premise'],['Desfecho','ending']]){
  if(s[key])lines.push(field+': '+s[key]);
 }
 if(s.kind==='cidade'){
  lines.push('Cor do jogador: '+s.skin,'Mapa urbano: '+(s.cityMap||'automático'));
  for(const [key,label] of Object.entries({...urbanLabels,...missionLabels}))lines.push(label+': '+s[key]);
 }
 if(canvas)lines.push('Cor do jogador: '+s.skin,'Clima: '+s.weather,'Bônus: '+s.rewards,'Vidas: '+s.lives,'Dificuldade: '+s.difficulty,'Velocidade: '+s.speed);
 if(['plataforma','coleta','labirinto','cidade'].includes(s.kind))lines.push('Cristais: '+s.goal);
 if(['corrida','sobrevivencia'].includes(s.kind))lines.push('Duração: '+s.duration);
 if(!canvas)lines.push('Dimensão: '+s.size);
 lines.push('','## 01 · Visão e público',d.pitch,'Para uma pessoa, em sessões curtas no celular ou computador.',
  '','### História',narrative.hero,narrative.premise,'Conclusão prevista — '+narrative.ending,
  '','## 02 · Objetivo',d.objective,'','## 03 · Controles',d.controls,
  '','## 04 · Sistemas',d.system);
 if(canvas)lines.push((s.rewards==='escolha'?'Entre fases, escolha uma vida a mais, um escudo de cinco segundos ou cristais com valor dobrado para a próxima fase. ':'')+'Cada cristal vale 100 pontos na pontuação base. As vidas são restauradas ao entrar na próxima fase. O placar continua. Uma derrota permite repetir a fase com o saldo de entrada. No HTML independente, use Salvar fase na pausa ou entre fases para retomar do início da fase salva no mesmo navegador.',
  'Tecla F ou toque na meta para ver os FPS. No modo automático a resolução pode diminuir em intervalos lentos.',
 'Regras personalizadas',s.rules||'Nenhuma recompensa adicional.');
 if(canvas&&s.logic)lines.push('Eventos programados no editor · veja eventos.txt no pacote de fontes.');
 lines.push('','## 05 · Progressão','| '+headings[s.kind]+' | Cenário | Meta | Semente | '+(canvas?'Pressão':'Tamanho')+' |','| --- | --- | --- | --- | --- |');
 for(const stage of stagePlan(s))lines.push('| '+stage.level+'. '+stage.name+' | '+palettes[stage.theme][0]+' | '+targetLabel(s.kind,stage.target)+' | '+stage.seed+' | '+(canvas?stage.pressure:s.size+' × '+s.size)+' |');
 if(Object.keys(s.chapters).length)lines.push('','Ajustes individuais: '+JSON.stringify(s.chapters));
 if(s.kind==='corrida')lines.push('A duração configura a extensão da pista. O tempo de chegada depende do ritmo.');
 lines.push('','## 06 · Direção visual e desempenho',canvas?'Ilustração vetorial em camadas. Paleta '+palettes[s.theme][0]+' com cores '+palettes[s.theme].slice(1).join(', ')+'. Simulação em passos fixos e resolução interna limitada.':s.kind==='cidade'?'WebGL com relevo, fachadas e vegetação por setor. Detalhes próximos, luz direcional e neblina à distância.':'WebGL com neblina e geometria compartilhada. Minimapa e faixas de luz com a cor de destaque do tema.',
  'Qualidade: '+({auto:'automática',low:'econômica',high:'alta'})[s.quality],
  '','## 07 · Teste de aceitação',d.check,'Confirme pausa, reinício, controles por toque e teclado. Meça a fluidez no dispositivo de destino.',
  '',...milestones(s),'','## 08 · Escopo','Modelo local jogável. O resumo e as anotações orientam a direção do projeto. Recursos descritos apenas em texto não são implementados automaticamente.',
  '','## Anotações',s.notes);
 return lines.join('\n');
}
export function detectKind(text){
 const s=fold(text);
 if(/\b(cardapio|menu digital|restaurante|pizzaria|confeitaria|doceria|lanchonete)\b/.test(s))return 'cardapio';
 if(/\bportfolio\b/.test(s))return 'portfolio';
 if(/\b(landing page|produto|site|pagina de vendas|website)\b/.test(s))return 'produto';
 if(/\b(cidade|urbano|urbana|vila)\b/.test(s)&&/\bcarros?\b/.test(s)&&!s.includes('corrida'))return 'cidade';
 if(/\b(corrida|carros?|rally|automobilismo)\b/.test(s))return 'corrida';
 if(/\b(plataforma[s]?|pular|saltos?)\b/.test(s))return 'plataforma';
 if(/\bsobrevivencia\b/.test(s))return 'sobrevivencia';
 if(/\b(cidade|urbano|urbana|vila)\b/.test(s))return 'cidade';
 if(/\b(labirinto|3d)\b/.test(s))return 'labirinto';
 if(/\b(coleta|exploracao|aventura|cristais)\b/.test(s))return 'coleta';
 return null;
}
function themeFrom(n){
 for(const [name,pattern] of Object.entries({aurora:/\b(aurora|neon|noturn[ao]|roxo|noite)\b/,glacial:/\b(glacial|neve|gelo|azul)\b/,floresta:/\b(floresta|verde|selva|mata|reserva)\b/,litoral:/\b(litoral|por do sol|praia|costa)\b/}))if(pattern.test(n))return name;
}
// Explicit new-game requests can end with a supported design-quality wish.
// Remove only this bounded suffix for parsing, not general negation or edits.
export function mobileQualityWording(text){
 if(typeof text!=='string'||/[;\r\n]/.test(text))return null;
 const suffix=/(?:,?\s+)sem (?:ficar|que seja) feio[.!?]*\s*$/i;
 if(!suffix.test(text))return null;
 const request=text.replace(suffix,'').trim();
 const n=fold(request).replace(/\s+/g,' ');
 if(!/^(?:jarvis[, ]+)?(?:(?:quero|vamos|pode) )?(?:crie|criar|gere|gerar|faca|fazer|monte|montar|desenvolva|desenvolver|quero) (?:pra mim |para mim )?(?:(?:um|o|meu) )?(?:jogo|game)\b/.test(n))return null;
 if(!/\b(?:leve para celular|celular(?:es)? (?:bem )?fracos?|aparelhos? (?:bem )?fracos?)$/.test(n))return null;
 if(/\b(nao|nunca|n|nem|exceto|sem|ou|deletar|apague|apagar|excluir|publique|publicar|execute|executar|automaticamente|enviar|instalar|salvar)\b/.test(n))return null;
 return request;
}
export function propose(text,current=null){
 if(typeof text!=='string'||!text.trim()||text.length>8000)throw Error('Descreva sua ideia em até 8.000 caracteres.');
 text=text.replace(/\r\n?/g,'\n');
 const original=text;
 const mobileQuality=!current&&mobileQualityWording(text);
 if(mobileQuality)text=mobileQuality;
 const numbers={uma:1,um:1,duas:2,dois:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12};
 const n=fold(text).replace(/\b(uma|um|duas|dois|tres|quatro|cinco|seis|sete|oito|nove|dez|onze|doze)(?= (?:fases?|vidas?|niveis|cristais|segundos?)\b)/g,x=>String(numbers[x]));
 if(/\b(nao|nunca|exceto|sem|nem|apagar|publique|executar)\b/.test(n))throw Error('Separe mudanças positivas e específicas. Publicar e executar exigem ações próprias.');
 const kind=!current||/\b(?:modelo|genero|transformar em|transforme em)\b/.test(n)?detectKind(n):null;
 const s=current?(kind?switchKind(current,kind):{...current}):fresh(kind||'coleta');
 if(s.kind==='cidade')applyUrban(s,n,text);
 const actor=text.match(/(?:protagonista|personagem chamado|personagem chamada)\s+(?:chamad[oa] )?([^,;.\n]{2,64}?)(?=,|;|\.|\s+com\s+|$)/i);
 if(actor&&isGame(s))s.hero=actor[1].trim();
 const title=text.replace(/(?:mec[aâ]nica|t[eé]cnico) chamad[oa] \S+/ig,'').replace(/(?:protagonista|personagem) chamad[oa] [^,;.]+/ig,'').trim().match(/(?:chamad[oa]|nome(?:ado)?|t[ií]tulo|batizad[oa]|renomear para)\s*[:=]?\s*["“]?([^",;\n”]+?)(?=["”,;\n]|\s+com\s+|\s+de\s+\d+\s+fases|[.!?]*$)/i);
 if(title)s.title=title[1].trim();
 const theme=themeFrom(n.replace(/\b(?:carro|personagem|jogador|cor) (?:para |na cor |cor )?(?:azul|verde|roxo|roxa)\b/g,''));
 if(theme)s.theme=theme;
 if(isCanvas(s)){
  if(/\b(chuva|chuvoso)\b/.test(n))s.weather='chuva';
  if(/\b(neve|nevando)\b/.test(n))s.weather='neve';
  if(/\bceu limpo\b/.test(n))s.weather='limpo';
  const color=n.match(/(?:carro|personagem|jogador|cor) (?:para |na cor |cor )?(azul|amarel[oa]|branc[oa]|verd[ea]|vermelh[oa]|rox[oa]|rosa|laranja)\b/);
  if(color)s.skin=({azul:'#4e9aff',amarelo:'#ffcf34',amarela:'#ffcf34',branco:'#e9f0ff',branca:'#e9f0ff',verde:'#63f4a0',vermelho:'#fb594a',vermelha:'#fb594a',roxo:'#b579ff',roxa:'#b579ff',rosa:'#fc74bc',laranja:'#ff942e'})[color[1]]||s.skin;
 }
 const summary=text.match(/(?:resumo|apresenta[cç][aã]o|slogan)\s*(?:para|:|=)\s*(.{1,480})$/i);
 if(summary)s.summary=summary[1].trim();
 if(!isGame(s)){
  const contact=text.match(/(?:contato|whatsapp|e-mail|email)\s*(?:para|:|=)?\s*([\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d{10,15})/i);
  if(contact)s.contact=contact[1];
  const cta=text.match(/(?:bot[aã]o|cta)\s*(?:para|:|=)\s*([^,;\n]{1,42})/i);
  if(cta)s.cta=cta[1].trim();
  const card=text.match(/^(?:adicione|adicionar|inclua|incluir) (?:um )?(?:cart[aã]o|item|produto)\s*:?\s*(.+\|.+)$/i);
  if(card)s.items+='\n'+card[1].trim();
 }
 for(const [key,word] of Object.entries({stages:'fases?|niveis?',goal:'cristais|cristal',duration:'segundos?|s',lives:'vidas?'})){
  const m=n.match(new RegExp('(?:(adicione|adicionar|some|mais|retire|remova|menos) +)?(\\d+) *(?:'+word+')\\b'));
  if(m)s[key]=!m[1]?+m[2]:s[key]+(/retire|remova|menos/.test(m[1])?-1:1)*Number(m[2]);
 }
 for(const [key,word] of Object.entries({speed:'velocidade',difficulty:'dificuldade',seed:'semente'})){
  const m=n.match(new RegExp(word+' *(?:para|de|:|=)? *(\\d+)'));
  if(m)s[key]=Number(m[1]);
 }
 if(/\bfacil\b/.test(n))s.difficulty=1;
 if(/\bdificil\b/.test(n))s.difficulty=4;
 if(/\bmais rapido\b/.test(n))s.speed+=10;
 if(/\bmais lento\b/.test(n))s.speed-=10;
 if(mobileQuality||/\b(economico|leve|celular fraco)\b/.test(n.replace(/transito (?:para )?leve/g,'')))s.quality='low';
 if(['cidade','labirinto'].includes(s.kind))s.stages=1;
 s.chapters=resizeChapters(s.chapters,s.stages);
 if(!current&&isCanvas(s)&&s.stages>=1&&s.stages<=12){
  const varied=/\b(?:temas|cenarios|ambientes|biomas) (?:variados|diferentes)|alternar cenarios/.test(n);
  const ramp=/\b(?:dificuldade (?:crescente|progressiva)|cada vez mais dificil|dificuldade aumentando)\b/.test(n);
  const themes=[...new Set([s.theme,'floresta','litoral','glacial','aurora'])];
  if(varied||ramp)for(let i=0;i<s.stages;i++){
   const pressure=ramp?s.difficulty+Math.round((9-s.difficulty)*i/Math.max(1,s.stages-1)):Math.min(10,s.difficulty+i);
   s.chapters[i+1]={theme:varied?themes[i%themes.length]:s.theme,pressure};
  }
 }
 if(!current){
  s.notes='Pedido original\n'+original.trim()+(mobileQuality?'\n\nMeta visual: preservar a aparência no modo econômico. Avaliar no aparelho alvo; a qualidade visual e o desempenho não foram medidos.':'');
  if(!isGame(s)&&!summary){
   const desc=text.match(/\b(?:para|sobre)\s+(.{3,120}?)(?=(?:[,;]|$))/i);
   if(desc&&s.kind!=='cardapio'){
    const target=desc[1].trim().split(/\s+(?:chamad[ao]|com |tema |denominad[ao])/i)[0];
    if(target&&!/^(meu|minha|um|uma)\b/i.test(target))s.summary=s.kind==='portfolio'?'Projetos selecionados de '+target+'.':'Conheça '+target+'.';
   }
   if(s.kind==='cardapio'&&/\b(pizzaria|pizzas?)\b/.test(n)){
    if(!title)s.title='Forno da Vila';
    s.summary='Pizza artesanal, com tempo para a massa crescer.';
    s.items='Margherita | Clássicas | Tomate, queijo e manjericão. | 39,90\nQuatro queijos | Clássicas | Queijos e orégano. | 46,00\nDa horta | Especiais | Abobrinha, cebola e tomate. | 42,00';
   }
  }
 }
 return validate(s);
}

// Read only known settings. Extra prose remains visible as design notes.
export function readDesign(raw,base){
 if(typeof raw!=='string'||!raw.trim()||raw.length>90000)throw Error('Use texto ou Markdown de até 90 mil caracteres.');
 const text=raw.replace(/\r\n?/g,'\n');
 const parts=text.split(/^## Anotações[ \t]*$/m);
 const known={'mapa urbano':'cityMap','cor do jogador':'skin',clima:'weather',bonus:'rewards',protagonista:'hero',premissa:'premise',desfecho:'ending',titulo:'title',nome:'title',resumo:'summary',genero:'kind',tema:'theme',fases:'stages',vidas:'lives',dificuldade:'difficulty',velocidade:'speed',semente:'seed',cristais:'goal',objetivo:'objective',duracao:'duration',dimensao:'size',qualidade:'quality'};
 for(const [key,label] of Object.entries({...urbanLabels,...missionLabels}))known[fold(label)]=key;
 const attrs={},unknown=[];
 for(const line of parts[0].split('\n')){
  const match=line.trim().replace(/^([^:]+):/,(_,k)=>k.replace(/\*\*/g,'')+':').match(/^(?:[-*] )?([^:]{1,30}):\s*(.*)$/);
  const key=match&&Object.hasOwn(known,fold(match[1]))?known[fold(match[1])]:null;
  if(key&&match[2]){
   if(Object.hasOwn(attrs,key))throw Error('Campo repetido: '+match[1]);
   attrs[key]=match[2].trim();
  }else if(line.trim())unknown.push(line);
 }
 const kind=attrs.kind?detectKind(attrs.kind):base.kind;
 if(!kind||!gamesOnly(kind))throw Error('Gênero não suportado. Use corrida, coleta, plataforma, sobrevivência ou labirinto.');
 const s=switchKind(base,kind);
 for(const [key,value] of Object.entries(attrs)){
  if(key==='kind')continue;
  if(key==='cityMap'){s.cityMap=fold(value)==='automatico'?'':value;continue;}
  if(key==='theme'){
   const theme=themeFrom(fold(value));
   if(!theme)throw Error('Tema desconhecido.');
   s.theme=theme;
  }else if(key==='quality'){
   const q=fold(value);
   if(!['automatica','economica','alta'].includes(q))throw Error('Qualidade desconhecida.');
   s.quality=({automatica:'auto',economica:'low',alta:'high'})[q];
  }else if(key==='objective'){
   if(/^\d+$/.test(value))s[['corrida','sobrevivencia'].includes(kind)?'duration':'goal']=Number(value);
   else unknown.push('Objetivo: '+value);
  }else if(key!=='minimum'&&Object.hasOwn(missionLabels,key)||Object.hasOwn(urbanLabels,key)||['title','summary','hero','premise','ending','skin','weather','rewards'].includes(key))s[key]=value;
  else{
   if(!/^\d+\s*%?$/.test(value))throw Error('Valor numérico inválido para '+key);
   s[key]=Number(value.replace('%',''));
  }
 }
 s.chapters=resizeChapters(s.chapters,s.stages);
 if(parts.length>1){
  const overrides=parts[0].match(/^Ajustes individuais: (.+)$/m);
  s.chapters=overrides?JSON.parse(overrides[1]):{};
  s.notes=parts.slice(1).join('## Anotações').trim();
  const rules=parts[0].match(/^Regras personalizadas\n([\s\S]*?)(?:\nEventos programados[^\n]*)?\n\n## 05/m);
  if(rules)s.rules=rules[1]==='Nenhuma recompensa adicional.'?'':rules[1];
 }else if(unknown.length)s.notes=unknown.join('\n');
 return {project:validate(s),recognized:Object.keys(attrs),unmapped:unknown.length};
}
const gamesOnly=kind=>isGame({kind});
